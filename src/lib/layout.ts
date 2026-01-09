import { LayoutConfig, LegendPosition } from '@/types/config';

/**
 * Layout calculation utilities.
 * Ensures legend doesn't overlap with chart area and maintains readability.
 */

export interface CalculatedLayout {
  chartArea: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  legendArea: {
    x: number;
    y: number;
    width: number;
    height: number;
  } | null;
}

/**
 * Calculates chart and legend areas based on layout config.
 * Adjusts chart area to prevent legend overlap.
 */
export function calculateLayout(layout: LayoutConfig, seriesCount: number): CalculatedLayout {
  const { width, height, marginTop, marginRight, marginBottom, marginLeft, legendPosition, legendSpacing } = layout;

  let chartX = marginLeft;
  let chartY = marginTop;
  let chartWidth = width - marginLeft - marginRight;
  let chartHeight = height - marginTop - marginBottom;

  let legendArea: { x: number; y: number; width: number; height: number } | null = null;

  if (legendPosition !== 'none' && seriesCount > 0) {
    // Estimate legend dimensions (will be refined during rendering)
    const estimatedLegendItemWidth = 120;
    const estimatedLegendItemHeight = 20;
    const estimatedLegendWidth = legendPosition === 'top' || legendPosition === 'bottom'
      ? estimatedLegendItemWidth * seriesCount + legendSpacing * (seriesCount - 1)
      : estimatedLegendItemWidth;
    const estimatedLegendHeight = legendPosition === 'left' || legendPosition === 'right'
      ? estimatedLegendItemHeight * seriesCount + legendSpacing * (seriesCount - 1)
      : estimatedLegendItemHeight;

    switch (legendPosition) {
      case 'top':
        chartY += estimatedLegendHeight + legendSpacing;
        chartHeight -= estimatedLegendHeight + legendSpacing;
        legendArea = {
          x: (width - estimatedLegendWidth) / 2,
          y: marginTop,
          width: estimatedLegendWidth,
          height: estimatedLegendHeight,
        };
        break;
      case 'bottom':
        chartHeight -= estimatedLegendHeight + legendSpacing;
        legendArea = {
          x: (width - estimatedLegendWidth) / 2,
          y: height - marginBottom - estimatedLegendHeight,
          width: estimatedLegendWidth,
          height: estimatedLegendHeight,
        };
        break;
      case 'left':
        chartX += estimatedLegendWidth + legendSpacing;
        chartWidth -= estimatedLegendWidth + legendSpacing;
        legendArea = {
          x: marginLeft,
          y: (height - estimatedLegendHeight) / 2,
          width: estimatedLegendWidth,
          height: estimatedLegendHeight,
        };
        break;
      case 'right':
        chartWidth -= estimatedLegendWidth + legendSpacing;
        legendArea = {
          x: width - marginRight - estimatedLegendWidth,
          y: (height - estimatedLegendHeight) / 2,
          width: estimatedLegendWidth,
          height: estimatedLegendHeight,
        };
        break;
    }
  }

  return {
    chartArea: {
      x: chartX,
      y: chartY,
      width: chartWidth,
      height: chartHeight,
    },
    legendArea,
  };
}
