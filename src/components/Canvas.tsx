'use client';

import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { createHighResCanvas, clearCanvas, getPixelRatio } from '@/lib/canvas';
import { ChartConfig } from '@/types/config';

export interface CanvasHandle {
  getCanvas: () => HTMLCanvasElement | null;
  exportCanvas: (pixelRatio?: number) => HTMLCanvasElement | null;
}

interface CanvasProps {
  config: ChartConfig;
  onRender?: (ctx: CanvasRenderingContext2D) => void;
  className?: string;
}

/**
 * 16:9 aspect ratio canvas component with high-resolution rendering support.
 * Maintains transparent background and ensures preview matches export.
 */
export const Canvas = forwardRef<CanvasHandle, CanvasProps>(
  ({ config, onRender, className }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

    useImperativeHandle(ref, () => ({
      getCanvas: () => canvasRef.current,
      exportCanvas: (pixelRatio: number = 2) => {
        if (!canvasRef.current || !ctxRef.current) return null;
        
        const { canvas: exportCanvas, ctx: exportCtx } = createHighResCanvas(
          config.layout.width,
          config.layout.height,
          pixelRatio
        );
        
        // Re-render at export resolution
        if (onRender) {
          onRender(exportCtx);
        }
        
        return exportCanvas;
      },
    }));

    useEffect(() => {
      if (!containerRef.current) return;

      const renderCanvas = () => {
        if (!containerRef.current) return;
        
        // Calculate display size based on container while maintaining 16:9 aspect ratio
        const container = containerRef.current;
        // Wait for container to have dimensions, or use fallback
        const containerWidth = container.clientWidth || container.offsetWidth || 800;
        const containerHeight = container.clientHeight || container.offsetHeight || 450;
        const maxWidth = Math.max(containerWidth, 400); // Fallback to 400px if 0
        const maxHeight = Math.max(containerHeight, 400); // Fallback to 400px if 0
      
        let displayWidth = maxWidth;
        let displayHeight = maxWidth / config.layout.aspectRatio;
        
        if (displayHeight > maxHeight) {
          displayHeight = maxHeight;
          displayWidth = maxHeight * config.layout.aspectRatio;
        }
        
        // Ensure minimum size for visibility
        const minWidth = 400;
        const minHeight = 225; // 400 / (16/9) = 225
        if (displayWidth < minWidth) {
          displayWidth = minWidth;
          displayHeight = minWidth / config.layout.aspectRatio;
        }
        if (displayHeight < minHeight) {
          displayHeight = minHeight;
          displayWidth = minHeight * config.layout.aspectRatio;
        }

        // Create high-res canvas
        const pixelRatio = getPixelRatio(false);
        const { canvas, ctx } = createHighResCanvas(displayWidth, displayHeight, pixelRatio);
        
        canvas.style.width = `${displayWidth}px`;
        canvas.style.height = `${displayHeight}px`;
        canvas.style.display = 'block';
        canvas.style.maxWidth = '100%';
        canvas.style.maxHeight = '100%';
        
        canvasRef.current = canvas;
        ctxRef.current = ctx;

        // Clear with transparent background (use display dimensions since context is already scaled)
        clearCanvas(ctx, displayWidth, displayHeight);

        // Render chart with proper scaling from config dimensions to display dimensions
        if (onRender) {
          // Calculate scale factor to convert from config dimensions (1920x1080) to display dimensions
          // The context is already scaled by pixelRatio, so we only need to scale by display/config ratio
          const scaleX = displayWidth / config.layout.width;
          const scaleY = displayHeight / config.layout.height;
          
          ctx.save();
          ctx.scale(scaleX, scaleY);
          onRender(ctx);
          ctx.restore();
        }

        // Append canvas to container
        container.innerHTML = '';
        container.appendChild(canvas);
      };

      // Initial render - use setTimeout to ensure container has dimensions
      const timeoutId = setTimeout(() => {
        renderCanvas();
      }, 0);

      // Set up ResizeObserver to handle container size changes
      const resizeObserver = new ResizeObserver(() => {
        renderCanvas();
      });

      if (containerRef.current) {
        resizeObserver.observe(containerRef.current);
      }

      return () => {
        clearTimeout(timeoutId);
        resizeObserver.disconnect();
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
        }
      };
    }, [config, onRender]);

    return (
      <div
        ref={containerRef}
        className={className}
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      />
    );
  }
);

Canvas.displayName = 'Canvas';
