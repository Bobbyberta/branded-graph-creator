import { ChartRenderContext } from '@/types/charts';

/**
 * Base chart interface for extensibility.
 * All chart types must implement this interface.
 */
export interface ChartRenderer {
  /**
   * Renders the chart to the provided context.
   */
  render(context: ChartRenderContext): void;

  /**
   * Returns the chart type identifier.
   */
  getType(): string;

  /**
   * Returns default configuration for this chart type.
   */
  getDefaultConfig?(): Record<string, any>;
}

/**
 * Base chart renderer class.
 * Extend this class to create new chart types.
 */
export abstract class BaseChartRenderer implements ChartRenderer {
  abstract render(context: ChartRenderContext): void;
  abstract getType(): string;

  getDefaultConfig?(): Record<string, any> {
    return {};
  }
}
