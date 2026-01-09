/**
 * Canvas rendering utilities for high-resolution chart rendering.
 */

export interface CanvasContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  pixelRatio: number;
}

/**
 * Creates a high-resolution canvas with the specified dimensions.
 * Supports pixel ratio scaling for high-DPI displays and exports.
 */
export function createHighResCanvas(
  width: number,
  height: number,
  pixelRatio: number = 1
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  
  if (!ctx) {
    throw new Error('Failed to get 2D context from canvas');
  }

  // Set display size (CSS pixels)
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  // Set actual size in memory (scaled for pixel ratio)
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;

  // Scale the drawing context to match pixel ratio
  ctx.scale(pixelRatio, pixelRatio);

  return { canvas, ctx };
}

/**
 * Gets the pixel ratio for high-resolution rendering.
 * Defaults to 2 for exports, 1 for preview (can be adjusted based on device).
 */
export function getPixelRatio(forExport: boolean = false): number {
  if (forExport) {
    return 2; // 2x for high-res exports
  }
  return window.devicePixelRatio || 1;
}

/**
 * Clears the canvas with a transparent background.
 */
export function clearCanvas(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.clearRect(0, 0, width, height);
}

/**
 * Draws a rectangle with optional fill and stroke.
 */
export function drawRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  fill?: string,
  stroke?: string,
  lineWidth?: number
): void {
  ctx.save();
  
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, width, height);
  }
  
  if (stroke) {
    ctx.strokeStyle = stroke;
    if (lineWidth !== undefined) {
      ctx.lineWidth = lineWidth;
    }
    ctx.strokeRect(x, y, width, height);
  }
  
  ctx.restore();
}

/**
 * Draws text with specified styling.
 */
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    font?: string;
    fillStyle?: string;
    textAlign?: CanvasTextAlign;
    textBaseline?: CanvasTextBaseline;
  } = {}
): void {
  ctx.save();
  
  if (options.font) {
    ctx.font = options.font;
  }
  if (options.fillStyle) {
    ctx.fillStyle = options.fillStyle;
  }
  if (options.textAlign) {
    ctx.textAlign = options.textAlign;
  }
  if (options.textBaseline) {
    ctx.textBaseline = options.textBaseline;
  }
  
  ctx.fillText(text, x, y);
  ctx.restore();
}

/**
 * Measures text width with specified font.
 */
export function measureText(ctx: CanvasRenderingContext2D, text: string, font?: string): number {
  if (font) {
    ctx.save();
    ctx.font = font;
    const width = ctx.measureText(text).width;
    ctx.restore();
    return width;
  }
  return ctx.measureText(text).width;
}
