'use client';

import { useMemo } from 'react';
import { Canvas, CanvasHandle } from './Canvas';
import { ChartConfig, ChartData } from '@/types/config';
import { drawText, measureText } from '@/lib/canvas';
import { ChartRenderContext } from '@/types/charts';
import { calculateLayout } from '@/lib/layout';
import { renderAnnotations } from '@/lib/annotations';
import { chartRegistry } from '@/lib/charts/registry';

interface ChartRendererProps {
  config: ChartConfig;
  data?: ChartData;
  canvasRef?: React.RefObject<CanvasHandle>;
  className?: string;
}

/**
 * Base chart renderer component.
 * Renders chart based on config object only - no hard-coded values.
 */
export function ChartRenderer({ config, data, canvasRef, className }: ChartRendererProps) {
  const renderChart = useMemo(() => {
    return (ctx: CanvasRenderingContext2D) => {
      const { layout, brand, axis, series } = config;
      
      // Calculate chart area using layout utility (prevents legend overlap)
      const calculatedLayout = calculateLayout(layout, series.filter(s => s.visible).length);
      const chartArea = calculatedLayout.chartArea;

      // Note: Canvas component handles clearing, but we ensure clean state
      // The context is already scaled, so we work in config dimensions (layout.width, layout.height)

      // Draw title if present
      if (layout.title) {
        const titleFont = `${brand.fontWeight} ${brand.titleSize}px ${brand.fontFamily}`;
        drawText(ctx, layout.title, layout.width / 2, 40, {
          font: titleFont,
          fillStyle: brand.textColor,
          textAlign: 'center',
          textBaseline: 'top',
        });
      }

      // Draw subtitle if present
      if (layout.subtitle) {
        const subtitleFont = `${brand.fontWeight} ${brand.axisLabelSize}px ${brand.fontFamily}`;
        const titleHeight = layout.title ? brand.titleSize + 10 : 0;
        drawText(ctx, layout.subtitle, layout.width / 2, 40 + titleHeight, {
          font: subtitleFont,
          fillStyle: brand.textColor,
          textAlign: 'center',
          textBaseline: 'top',
        });
      }

      // Draw gridlines (placeholder - will be implemented in Phase 2)
      ctx.strokeStyle = brand.gridlineColor;
      ctx.lineWidth = 1;
      
      // Horizontal gridlines
      const gridLineCount = 5;
      for (let i = 0; i <= gridLineCount; i++) {
        const y = chartArea.y + (chartArea.height / gridLineCount) * i;
        ctx.beginPath();
        ctx.moveTo(chartArea.x, y);
        ctx.lineTo(chartArea.x + chartArea.width, y);
        ctx.stroke();
      }

      // Vertical gridlines (placeholder)
      if (axis.xLabels.length > 0) {
        const xStep = chartArea.width / axis.xLabels.length;
        for (let i = 0; i <= axis.xLabels.length; i++) {
          const x = chartArea.x + xStep * i;
          ctx.beginPath();
          ctx.moveTo(x, chartArea.y);
          ctx.lineTo(x, chartArea.y + chartArea.height);
          ctx.stroke();
        }
      }

      // Draw axes
      ctx.strokeStyle = brand.axisColor;
      ctx.lineWidth = 2;
      
      // X-axis
      ctx.beginPath();
      ctx.moveTo(chartArea.x, chartArea.y + chartArea.height);
      ctx.lineTo(chartArea.x + chartArea.width, chartArea.y + chartArea.height);
      ctx.stroke();

      // Y-axis
      ctx.beginPath();
      ctx.moveTo(chartArea.x, chartArea.y);
      ctx.lineTo(chartArea.x, chartArea.y + chartArea.height);
      ctx.stroke();

      // Draw axis labels (placeholder - will be enhanced in Phase 2)
      const axisLabelFont = `${brand.fontWeight} ${brand.axisLabelSize}px ${brand.fontFamily}`;
      
      // Y-axis labels (use defaults if not set)
      const yMin = axis.yMin !== null ? axis.yMin : 0;
      const yMax = axis.yMax !== null ? axis.yMax : 100;
      const yRange = yMax - yMin;
      for (let i = 0; i <= gridLineCount; i++) {
        const value = yMax - (yRange / gridLineCount) * i;
        const y = chartArea.y + (chartArea.height / gridLineCount) * i;
        drawText(ctx, value.toFixed(0), chartArea.x - 10, y, {
          font: axisLabelFont,
          fillStyle: brand.textColor,
          textAlign: 'right',
          textBaseline: 'middle',
        });
      }

      // X-axis labels
      if (axis.xLabels.length > 0) {
        const xStep = chartArea.width / axis.xLabels.length;
        for (let i = 0; i < axis.xLabels.length; i++) {
          const x = chartArea.x + xStep * (i + 0.5);
          drawText(ctx, axis.xLabels[i], x, chartArea.y + chartArea.height + 20, {
            font: axisLabelFont,
            fillStyle: brand.textColor,
            textAlign: 'center',
            textBaseline: 'top',
          });
        }
      } else if (data && data.labelColumns.length > 0) {
        // Use data labels if xLabels not set
        const xStep = chartArea.width / data.rows.length;
        for (let i = 0; i < data.rows.length; i++) {
          const label = String(data.rows[i][data.labelColumns[0]] || `Point ${i + 1}`);
          const x = chartArea.x + xStep * (i + 0.5);
          drawText(ctx, label, x, chartArea.y + chartArea.height + 20, {
            font: axisLabelFont,
            fillStyle: brand.textColor,
            textAlign: 'center',
            textBaseline: 'top',
          });
        }
      }

      // Draw legend (placeholder - will be enhanced in Phase 2)
      if (layout.legendPosition !== 'none' && series.length > 0) {
        const legendFont = `${brand.fontWeight} ${brand.legendSize}px ${brand.fontFamily}`;
        const legendItemHeight = brand.legendSize + 4;
        const legendItems = series.filter(s => s.visible).sort((a, b) => a.order - b.order);
        
        // Calculate legend dimensions
        let legendWidth = 0;
        legendItems.forEach(item => {
          const textWidth = measureText(ctx, item.label, legendFont);
          legendWidth = Math.max(legendWidth, textWidth + 30); // 30px for color indicator
        });

        let legendX = 0;
        let legendY = 0;

        switch (layout.legendPosition) {
          case 'top':
            legendX = (layout.width - legendWidth * legendItems.length) / 2;
            legendY = layout.marginTop - 40;
            break;
          case 'bottom':
            legendX = (layout.width - legendWidth * legendItems.length) / 2;
            legendY = layout.height - layout.marginBottom + 20;
            break;
          case 'left':
            legendX = 20;
            legendY = layout.height / 2;
            break;
          case 'right':
            legendX = layout.width - layout.marginRight - legendWidth;
            legendY = layout.height / 2;
            break;
        }

        legendItems.forEach((item, index) => {
          const itemX = layout.legendPosition === 'top' || layout.legendPosition === 'bottom'
            ? legendX + index * legendWidth
            : legendX;
          const itemY = layout.legendPosition === 'top' || layout.legendPosition === 'bottom'
            ? legendY
            : legendY + index * legendItemHeight;

          // Color indicator
          ctx.fillStyle = item.color;
          ctx.fillRect(itemX, itemY, 16, 16);

          // Label
          drawText(ctx, item.label, itemX + 20, itemY + 8, {
            font: legendFont,
            fillStyle: brand.textColor,
            textAlign: 'left',
            textBaseline: 'middle',
          });
        });
      }

      // Draw footnote if present
      if (layout.footnote) {
        const footnoteFont = `${brand.fontWeight} ${brand.axisLabelSize * 0.9}px ${brand.fontFamily}`;
        drawText(ctx, layout.footnote, layout.width / 2, layout.height - 20, {
          font: footnoteFont,
          fillStyle: brand.textColor,
          textAlign: 'center',
          textBaseline: 'bottom',
        });
      }

      // Chart-specific rendering using registry
      // Render chart data if available and series are configured
      if (data && data.rows.length > 0 && config.series.length > 0) {
        const renderContext: ChartRenderContext = {
          ctx,
          config,
          data,
          chartArea,
        };

        // Get renderer from registry
        const renderer = chartRegistry.get(config.type);
        if (renderer) {
          renderer(renderContext);
        } else {
          // Fallback: log warning if chart type not found
          console.warn(`Chart type "${config.type}" not found in registry`);
        }

        // Render annotations
        if (config.annotations && config.annotations.length > 0) {
          renderAnnotations(ctx, config.annotations, config, data, chartArea);
        }
      } else if (data && data.rows.length > 0 && config.series.length === 0) {
        // Data exists but no series configured - show a message on canvas
        const messageFont = `${brand.fontWeight} ${brand.axisLabelSize}px ${brand.fontFamily}`;
        drawText(ctx, 'Processing data...', layout.width / 2, chartArea.y + chartArea.height / 2, {
          font: messageFont,
          fillStyle: brand.textColor,
          textAlign: 'center',
          textBaseline: 'middle',
        });
      }
    };
  }, [config, data]);

  return (
    <Canvas
      ref={canvasRef}
      config={config}
      onRender={renderChart}
      className={className}
    />
  );
}
