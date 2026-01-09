/**
 * Core configuration types for the chart system.
 * All visual, data, and layout decisions are driven by this config structure.
 */

export type ChartType = 'line' | 'bar' | 'bar-stacked';

export type LegendPosition = 'top' | 'bottom' | 'left' | 'right' | 'none';

export interface SeriesConfig {
  id: string;
  label: string;
  color: string;
  visible: boolean;
  order: number;
}

export interface BrandConfig {
  // Colors
  seriesColors: string[];
  axisColor: string;
  gridlineColor: string;
  textColor: string;
  backgroundColor: string; // For transparency, use 'transparent' or rgba
  
  // Fonts
  fontFamily: string;
  fontWeight: string | number;
  titleSize: number;
  axisLabelSize: number;
  legendSize: number;
}

export interface LayoutConfig {
  // Canvas
  width: number;
  height: number;
  aspectRatio: number; // Should be 16/9 for slide-ready format
  
  // Margins
  marginTop: number;
  marginRight: number;
  marginBottom: number;
  marginLeft: number;
  
  // Legend
  legendPosition: LegendPosition;
  legendSpacing: number;
  
  // Text
  title: string;
  subtitle: string;
  footnote: string;
}

export interface AxisConfig {
  // Y-axis
  yMin: number | null; // null = auto
  yMax: number | null; // null = auto
  yLocked: boolean;
  
  // X-axis (for quarterly data)
  xLabels: string[];
}

export interface ChartConfig {
  type: ChartType;
  brand: BrandConfig;
  layout: LayoutConfig;
  axis: AxisConfig;
  series: SeriesConfig[];
  annotations?: import('./annotations').Annotation[];
  
  // Chart-specific options
  showMarkers?: boolean;
  smoothLines?: boolean;
  barGrouped?: boolean; // For bar charts
}

export interface ChartData {
  headers: string[];
  rows: (string | number)[][];
  numericColumns: number[];
  labelColumns: number[];
}
