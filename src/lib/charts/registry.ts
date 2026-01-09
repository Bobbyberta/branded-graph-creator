import { ChartType } from '@/types/config';
import { ChartRenderContext } from '@/types/charts';

/**
 * Chart type registry for extensibility.
 * Allows adding new chart types without modifying core systems.
 */

type ChartRendererFactory = (context: ChartRenderContext) => void;

class ChartRegistry {
  private renderers: Map<ChartType, ChartRendererFactory> = new Map();

  /**
   * Registers a new chart type renderer.
   */
  register(type: ChartType, renderer: ChartRendererFactory): void {
    this.renderers.set(type, renderer);
  }

  /**
   * Gets a renderer for a chart type.
   */
  get(type: ChartType): ChartRendererFactory | undefined {
    return this.renderers.get(type);
  }

  /**
   * Checks if a chart type is registered.
   */
  has(type: ChartType): boolean {
    return this.renderers.has(type);
  }

  /**
   * Gets all registered chart types.
   */
  getRegisteredTypes(): ChartType[] {
    return Array.from(this.renderers.keys());
  }
}

// Create singleton instance
export const chartRegistry = new ChartRegistry();

// Register built-in chart types
import { renderLineChart } from './lineChart';
import { renderBarChart } from './barChart';

chartRegistry.register('line', renderLineChart);
chartRegistry.register('bar', (context) => {
  const chartConfig = {
    ...context.config,
    barGrouped: true,
  };
  renderBarChart({ ...context, config: chartConfig });
});
chartRegistry.register('bar-stacked', (context) => {
  const chartConfig = {
    ...context.config,
    barGrouped: false,
  };
  renderBarChart({ ...context, config: chartConfig });
});
