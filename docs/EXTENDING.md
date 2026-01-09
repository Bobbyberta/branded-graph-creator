# Extending the Chart System

This document describes how to extend the branded graph creator with new chart types and features.

## Adding a New Chart Type

To add a new chart type without modifying core systems:

### Step 1: Create the Chart Renderer

Create a new file in `src/lib/charts/` (e.g., `pieChart.ts`):

```typescript
import { ChartRenderContext } from '@/types/charts';

export function renderPieChart(context: ChartRenderContext): void {
  const { ctx, config, data, chartArea } = context;
  // Your rendering logic here
}
```

### Step 2: Register the Chart Type

In `src/lib/charts/registry.ts`, add your chart type:

```typescript
import { renderPieChart } from './pieChart';

// Add to ChartType union in types/config.ts first
chartRegistry.register('pie', renderPieChart);
```

### Step 3: Update Type Definitions

Add your chart type to the `ChartType` union in `src/types/config.ts`:

```typescript
export type ChartType = 'line' | 'bar' | 'bar-stacked' | 'pie';
```

### Step 4: Add UI Control (Optional)

If you want users to select your chart type, add it to `ChartTypeSelector` component.

## Extension Points

### Chart Registry

The chart registry (`src/lib/charts/registry.ts`) is the main extension point. All chart rendering goes through the registry, allowing new chart types to be added without modifying `ChartRenderer.tsx`.

### Configuration System

All visual properties are driven by the `ChartConfig` type. To add new configuration options:

1. Extend the relevant config interface in `src/types/config.ts`
2. Update default values in `src/lib/config/defaults.ts`
3. Add UI controls in appropriate component

### Data Processing

Data parsing and validation are separated into:
- `src/lib/csvParser.ts` - CSV parsing
- `src/lib/dataValidator.ts` - Validation logic

These can be extended to support new data formats or validation rules.

## Example: Adding a Pie Chart

See `src/lib/charts/exampleChart.ts` for a complete example of a new chart type implementation.

## Best Practices

1. **Config-First**: All visual decisions should come from config, never hard-code values
2. **Separation of Concerns**: Keep rendering logic separate from data processing
3. **Type Safety**: Use TypeScript types for all new features
4. **Accessibility**: Consider color contrast and color-blind users
5. **Export Compatibility**: Ensure new chart types work with PNG and SVG export

## Architecture Overview

```
ChartRenderer (Component)
  ↓
Chart Registry (Extension Point)
  ↓
Chart Renderers (lineChart, barChart, etc.)
  ↓
Canvas API (Rendering)
```

This architecture ensures that:
- Core systems remain untouched when adding chart types
- Chart types are isolated and testable
- The system remains maintainable as it grows
