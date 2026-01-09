import { Annotation } from '@/types/annotations';
import { ChartConfig, ChartData } from '@/types/config';
import { drawText } from '@/lib/canvas';

/**
 * Annotation rendering logic.
 * Renders annotations on the chart canvas.
 */

export function renderAnnotations(
  ctx: CanvasRenderingContext2D,
  annotations: Annotation[],
  config: ChartConfig,
  data: ChartData,
  chartArea: { x: number; y: number; width: number; height: number }
): void {
  const visibleAnnotations = annotations.filter(a => a.visible);
  if (visibleAnnotations.length === 0) return;

  const { brand } = config;
  const annotationFont = `${brand.fontWeight} ${brand.axisLabelSize}px ${brand.fontFamily}`;

  visibleAnnotations.forEach(annotation => {
    // Calculate position based on data coordinates
    let x = chartArea.x;
    let y = chartArea.y;

    // If annotation is attached to a data point
    if (typeof annotation.x === 'number' && data.rows.length > 0) {
      const xIndex = Math.floor(annotation.x);
      if (xIndex >= 0 && xIndex < data.rows.length) {
        const xStep = chartArea.width / data.rows.length;
        x = chartArea.x + xStep * (xIndex + 0.5);
      }
    }

    // Calculate Y position based on value
    if (typeof annotation.y === 'number') {
      const yMin = config.axis.yMin !== null ? config.axis.yMin : 0;
      const yMax = config.axis.yMax !== null ? config.axis.yMax : 100;
      const yRange = yMax - yMin;
      const normalizedY = yRange > 0 ? (annotation.y - yMin) / yRange : 0.5;
      y = chartArea.y + chartArea.height - (normalizedY * chartArea.height);
    }

    // Draw annotation
    ctx.save();
    
    // Background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = brand.axisColor;
    ctx.lineWidth = 1;
    
    const textMetrics = ctx.measureText(annotation.text);
    const textWidth = textMetrics.width;
    const textHeight = brand.axisLabelSize;
    const padding = 8;
    
    const bgX = x - textWidth / 2 - padding;
    const bgY = y - textHeight / 2 - padding;
    const bgWidth = textWidth + padding * 2;
    const bgHeight = textHeight + padding * 2;
    
    ctx.fillRect(bgX, bgY, bgWidth, bgHeight);
    ctx.strokeRect(bgX, bgY, bgWidth, bgHeight);
    
    // Text
    drawText(ctx, annotation.text, x, y, {
      font: annotationFont,
      fillStyle: brand.textColor,
      textAlign: 'center',
      textBaseline: 'middle',
    });
    
    // Connector line (if positioned away from point)
    if (annotation.position) {
      const lineLength = 20;
      let lineX = x;
      let lineY = y;
      
      switch (annotation.position) {
        case 'top':
          lineY = y - textHeight / 2 - padding - lineLength;
          break;
        case 'bottom':
          lineY = y + textHeight / 2 + padding + lineLength;
          break;
        case 'left':
          lineX = x - textWidth / 2 - padding - lineLength;
          break;
        case 'right':
          lineX = x + textWidth / 2 + padding + lineLength;
          break;
      }
      
      ctx.strokeStyle = brand.axisColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(lineX, lineY);
      ctx.stroke();
    }
    
    ctx.restore();
  });
}
