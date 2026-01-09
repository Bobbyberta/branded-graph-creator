import { ChartRenderContext } from '@/types/charts';

/**
 * Example chart renderer demonstrating how to add a new chart type.
 * This is a simple scatter plot example.
 * 
 * To use this chart:
 * 1. Add 'scatter' to ChartType union in types/config.ts
 * 2. Register it in registry.ts: chartRegistry.register('scatter', renderScatterChart);
 * 3. Add UI option in ChartTypeSelector if desired
 */

export function renderScatterChart(context: ChartRenderContext): void {
  const { ctx, config, data, chartArea } = context;
  const { brand, series } = config;

  if (!data || data.rows.length === 0 || series.length === 0) {
    return;
  }

  // Get first two numeric columns for X and Y
  const numericColumns = data.numericColumns;
  if (numericColumns.length < 2) {
    return; // Need at least 2 numeric columns for scatter plot
  }

  const xColumnIndex = numericColumns[0];
  const yColumnIndex = numericColumns[1];

  // Calculate data ranges
  let xMin = Infinity, xMax = -Infinity;
  let yMin = Infinity, yMax = -Infinity;

  data.rows.forEach(row => {
    const x = typeof row[xColumnIndex] === 'number' ? row[xColumnIndex] as number : 0;
    const y = typeof row[yColumnIndex] === 'number' ? row[yColumnIndex] as number : 0;
    xMin = Math.min(xMin, x);
    xMax = Math.max(xMax, x);
    yMin = Math.min(yMin, y);
    yMax = Math.max(yMax, y);
  });

  const xRange = xMax - xMin || 1;
  const yRange = yMax - yMin || 1;

  // Render points
  ctx.save();
  const visibleSeries = series.filter(s => s.visible).sort((a, b) => a.order - b.order);

  visibleSeries.forEach((seriesItem, seriesIndex) => {
    ctx.fillStyle = seriesItem.color;
    ctx.strokeStyle = brand.axisColor;
    ctx.lineWidth = 1;

    // For scatter plot, we'll use the first series' data
    // In a real implementation, you might want to support multiple series differently
    if (seriesIndex === 0) {
      data.rows.forEach(row => {
        const xValue = typeof row[xColumnIndex] === 'number' ? row[xColumnIndex] as number : 0;
        const yValue = typeof row[yColumnIndex] === 'number' ? row[yColumnIndex] as number : 0;

        // Normalize to chart area
        const normalizedX = (xValue - xMin) / xRange;
        const normalizedY = (yValue - yMin) / yRange;

        const x = chartArea.x + normalizedX * chartArea.width;
        const y = chartArea.y + chartArea.height - (normalizedY * chartArea.height);

        // Draw point
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
  });

  ctx.restore();
}
