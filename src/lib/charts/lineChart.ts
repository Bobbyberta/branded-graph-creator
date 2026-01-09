import { ChartRenderContext, SeriesData, Point } from '@/types/charts';
import { ChartConfig, ChartData } from '@/types/config';
import { drawText } from '@/lib/canvas';

/**
 * Line chart renderer.
 * Supports quarterly X-axis, multiple series, legend, optional markers and smoothing.
 */

export function prepareSeriesData(
  config: ChartConfig,
  data: ChartData,
  chartArea: { x: number; y: number; width: number; height: number }
): SeriesData[] {
  const { series, axis } = config;
  const { numericColumns, labelColumns, rows } = data;

  // Determine X-axis labels (use first label column or generate from index)
  const xLabels = axis.xLabels.length > 0 
    ? axis.xLabels 
    : (labelColumns.length > 0 
        ? rows.map(row => String(row[labelColumns[0]] || ''))
        : rows.map((_, i) => `Point ${i + 1}`));

  // Calculate Y-axis range
  const yMin = axis.yMin !== null ? axis.yMin : calculateYMin(data, numericColumns);
  const yMax = axis.yMax !== null ? axis.yMax : calculateYMax(data, numericColumns);
  const yRange = yMax - yMin;

  // Prepare series data
  const seriesData: SeriesData[] = series
    .filter(s => s.visible)
    .sort((a, b) => a.order - b.order)
    .map((seriesConfig, seriesIndex) => {
      // Map series to numeric column (assume series index maps to column index)
      const columnIndex = numericColumns[seriesIndex % numericColumns.length];
      
      const points: Point[] = rows.map((row, rowIndex) => {
        const value = row[columnIndex];
        const numValue = typeof value === 'number' ? value : parseFloat(String(value)) || 0;
        
        // Normalize to 0-1 range
        const normalizedY = yRange > 0 ? (numValue - yMin) / yRange : 0.5;
        
        // Convert to chart coordinates
        const x = chartArea.x + (chartArea.width / (xLabels.length - 1 || 1)) * rowIndex;
        const y = chartArea.y + chartArea.height - (normalizedY * chartArea.height);
        
        return { x, y };
      });

      return {
        id: seriesConfig.id,
        label: seriesConfig.label,
        color: seriesConfig.color,
        points,
        visible: seriesConfig.visible,
      };
    });

  return seriesData;
}

function calculateYMin(data: ChartData, numericColumns: number[]): number {
  let min = Infinity;
  data.rows.forEach(row => {
    numericColumns.forEach(colIndex => {
      const value = row[colIndex];
      if (typeof value === 'number' && value < min) {
        min = value;
      }
    });
  });
  return min === Infinity ? 0 : min;
}

function calculateYMax(data: ChartData, numericColumns: number[]): number {
  let max = -Infinity;
  data.rows.forEach(row => {
    numericColumns.forEach(colIndex => {
      const value = row[colIndex];
      if (typeof value === 'number' && value > max) {
        max = value;
      }
    });
  });
  return max === -Infinity ? 100 : max;
}

export function renderLineChart(context: ChartRenderContext): void {
  const { ctx, config, data, chartArea } = context;
  const { brand, showMarkers = false, smoothLines = false } = config;

  const seriesData = prepareSeriesData(config, data, chartArea);

  // Render each series
  seriesData.forEach(series => {
    if (!series.visible || series.points.length === 0) return;

    ctx.save();
    ctx.strokeStyle = series.color;
    ctx.fillStyle = series.color;
    ctx.lineWidth = 2;

    // Draw line
    if (series.points.length > 1) {
      ctx.beginPath();
      
      if (smoothLines && series.points.length > 2) {
        // Draw smooth curve using quadratic curves
        ctx.moveTo(series.points[0].x, series.points[0].y);
        
        for (let i = 1; i < series.points.length; i++) {
          const prev = series.points[i - 1];
          const curr = series.points[i];
          const next = series.points[i + 1];
          
          if (next) {
            // Use control point between current and next
            const cpX = (curr.x + next.x) / 2;
            const cpY = (curr.y + next.y) / 2;
            ctx.quadraticCurveTo(curr.x, curr.y, cpX, cpY);
          } else {
            ctx.lineTo(curr.x, curr.y);
          }
        }
      } else {
        // Draw straight lines
        ctx.moveTo(series.points[0].x, series.points[0].y);
        for (let i = 1; i < series.points.length; i++) {
          ctx.lineTo(series.points[i].x, series.points[i].y);
        }
      }
      
      ctx.stroke();
    }

    // Draw markers if enabled
    if (showMarkers) {
      series.points.forEach(point => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  });
}
