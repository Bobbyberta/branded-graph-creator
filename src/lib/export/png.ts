import { ChartConfig } from '@/types/config';
import { ChartData } from '@/types/data';
import { createHighResCanvas } from '@/lib/canvas';
import { ChartRenderer } from '@/components/ChartRenderer';

/**
 * PNG export functionality.
 * Exports chart as high-resolution PNG with transparent background.
 */

export interface PNGExportOptions {
  pixelRatio?: number; // 1x, 2x, 4x for different resolutions
  filename?: string;
}

/**
 * Exports chart as PNG.
 */
export async function exportPNG(
  config: ChartConfig,
  data: ChartData | undefined,
  options: PNGExportOptions = {}
): Promise<void> {
  const { pixelRatio = 2, filename = `chart-${Date.now()}.png` } = options;

  // Create high-resolution canvas
  const { canvas, ctx } = createHighResCanvas(
    config.layout.width,
    config.layout.height,
    pixelRatio
  );

  // Render chart to canvas
  // We need to manually render since we can't use React components here
  // This is a simplified version - in production, you'd want to extract the rendering logic
  await renderChartToCanvas(ctx, config, data, pixelRatio);

  // Convert to blob and download
  canvas.toBlob((blob) => {
    if (!blob) {
      console.error('Failed to create PNG blob');
      return;
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 'image/png');
}

/**
 * Renders chart directly to canvas context.
 * This is a simplified version - in production, extract the rendering logic from ChartRenderer.
 */
async function renderChartToCanvas(
  ctx: CanvasRenderingContext2D,
  config: ChartConfig,
  data: ChartData | undefined,
  pixelRatio: number
): Promise<void> {
  // This would need to call the actual rendering logic from ChartRenderer
  // For now, we'll need to import and use the rendering functions directly
  // In a real implementation, you'd extract the rendering logic into a pure function
  
  // Clear canvas
  ctx.clearRect(0, 0, config.layout.width * pixelRatio, config.layout.height * pixelRatio);
  
  // Scale context
  ctx.scale(pixelRatio, pixelRatio);
  
  // Note: This is a placeholder - actual implementation would call the full rendering pipeline
  // from ChartRenderer component
}
