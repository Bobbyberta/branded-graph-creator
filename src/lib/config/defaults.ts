import { ChartConfig, BrandConfig, LayoutConfig, AxisConfig } from '@/types/config';

/**
 * Default configuration values.
 * These can be overridden via UI controls or imported config.
 */

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  seriesColors: [
    '#3B82F6', // Blue
    '#10B981', // Green
    '#F59E0B', // Orange
    '#EF4444', // Red
    '#8B5CF6', // Purple
    '#06B6D4', // Cyan
  ],
  axisColor: '#6B7280',
  gridlineColor: '#E5E7EB',
  textColor: '#111827',
  backgroundColor: 'transparent',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontWeight: 400,
  titleSize: 32,
  axisLabelSize: 14,
  legendSize: 14,
};

export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  width: 1920,
  height: 1080,
  aspectRatio: 16 / 9,
  marginTop: 100,
  marginRight: 80,
  marginBottom: 120,
  marginLeft: 120,
  legendPosition: 'top',
  legendSpacing: 20,
  title: '',
  subtitle: '',
  footnote: '',
};

export const DEFAULT_AXIS_CONFIG: AxisConfig = {
  yMin: null,
  yMax: null,
  yLocked: false,
  xLabels: [],
};

export function createDefaultChartConfig(): ChartConfig {
  return {
    type: 'line',
    brand: { ...DEFAULT_BRAND_CONFIG },
    layout: { ...DEFAULT_LAYOUT_CONFIG },
    axis: { ...DEFAULT_AXIS_CONFIG },
    series: [],
    showMarkers: false,
    smoothLines: false,
    barGrouped: true,
  };
}
