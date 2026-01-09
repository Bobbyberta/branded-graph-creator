import { ChartConfig, ChartData } from '@/types/config';

/**
 * Chart-specific type definitions and interfaces.
 */

export interface ChartRenderContext {
  ctx: CanvasRenderingContext2D;
  config: ChartConfig;
  data: ChartData;
  chartArea: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface Point {
  x: number;
  y: number;
}

export interface SeriesData {
  id: string;
  label: string;
  color: string;
  points: Point[];
  visible: boolean;
}

export interface ChartRenderer {
  render(context: ChartRenderContext): void;
}
