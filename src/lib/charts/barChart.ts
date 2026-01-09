import { ChartRenderContext, SeriesData, Point } from '@/types/charts';
import { ChartConfig, ChartData } from '@/types/config';

/**
 * Bar chart renderer.
 * Supports grouped and stacked bar modes, shared data model with line charts.
 */

export function prepareBarSeriesData(
  config: ChartConfig,
  data: ChartData,
  chartArea: { x: number; y: number; width: number; height: number }
): SeriesData[] {
  const { series, axis, barGrouped = true } = config;
  const { numericColumns, labelColumns, rows } = data;

  // Determine X-axis labels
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
  const visibleSeries = series.filter(s => s.visible).sort((a, b) => a.order - b.order);
  const seriesData: SeriesData[] = visibleSeries.map((seriesConfig, seriesIndex) => {
    const columnIndex = numericColumns[seriesIndex % numericColumns.length];
    
    const points: Point[] = rows.map((row, rowIndex) => {
      const value = row[columnIndex];
      const numValue = typeof value === 'number' ? value : parseFloat(String(value)) || 0;
      
      // Normalize to 0-1 range
      const normalizedY = yRange > 0 ? (numValue - yMin) / yRange : 0;
      
      // Calculate X position based on grouped vs stacked
      const barWidth = barGrouped 
        ? chartArea.width / (xLabels.length * visibleSeries.length + 1)
        : chartArea.width / (xLabels.length + 1);
      
      const x = barGrouped
        ? chartArea.x + (chartArea.width / xLabels.length) * rowIndex + (barWidth * seriesIndex)
        : chartArea.x + (chartArea.width / xLabels.length) * rowIndex;
      
      // Y position: bottom of chart area
      const y = chartArea.y + chartArea.height;
      
      // Bar height
      const barHeight = normalizedY * chartArea.height;
      
      return { 
        x, 
        y,
        // Store additional bar dimensions
        barWidth: barWidth * 0.8, // 80% width for spacing
        barHeight,
        normalizedY,
      } as Point & { barWidth: number; barHeight: number; normalizedY: number };
    });

    return {
      id: seriesConfig.id,
      label: seriesConfig.label,
      color: seriesConfig.color,
      points: points as any, // Store extended point data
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
  return min === Infinity ? 0 : Math.min(0, min); // Allow negative values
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

export function renderBarChart(context: ChartRenderContext): void {
  const { ctx, config, data, chartArea } = context;
  const { brand, barGrouped = true } = config;

  const seriesData = prepareBarSeriesData(config, data, chartArea);
  const visibleSeries = seriesData.filter(s => s.visible);

  // Render bars
  visibleSeries.forEach((series, seriesIndex) => {
    if (!series.visible || series.points.length === 0) return;

    ctx.save();
    ctx.fillStyle = series.color;
    ctx.strokeStyle = brand.axisColor;
    ctx.lineWidth = 1;

    series.points.forEach((point: any) => {
      const { x, y, barWidth, barHeight, normalizedY } = point;
      
      if (barGrouped) {
        // Grouped bars: draw each bar independently
        const barY = normalizedY >= 0 
          ? y - barHeight  // Positive: draw upward from bottom
          : y;              // Negative: draw downward from baseline
        
        const actualHeight = Math.abs(barHeight);
        
        ctx.fillRect(x, barY, barWidth, actualHeight);
        ctx.strokeRect(x, barY, barWidth, actualHeight);
      } else {
        // Stacked bars: accumulate height from previous series at same X position
        let stackY = y;
        const pointIndex = series.points.indexOf(point);
        
        // Sum all previous series values at this X position
        for (let i = 0; i < seriesIndex; i++) {
          const prevSeries = visibleSeries[i];
          if (prevSeries.points[pointIndex]) {
            const prevPoint = prevSeries.points[pointIndex] as any;
            if (prevPoint.barHeight !== undefined) {
              // Accumulate positive values upward, negative downward
              if (prevPoint.normalizedY >= 0) {
                stackY -= prevPoint.barHeight;
              } else {
                stackY += Math.abs(prevPoint.barHeight);
              }
            }
          }
        }
        
        const barY = normalizedY >= 0 
          ? stackY - barHeight  // Positive: draw upward
          : stackY;              // Negative: draw downward
        
        const actualHeight = Math.abs(barHeight);
        
        ctx.fillRect(x, barY, barWidth, actualHeight);
        ctx.strokeRect(x, barY, barWidth, actualHeight);
      }
    });

    ctx.restore();
  });
}
