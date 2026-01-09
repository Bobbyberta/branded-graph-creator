'use client';

import { LegendPosition, LayoutConfig } from '@/types/config';

interface LegendControlsProps {
  layout: LayoutConfig;
  onLayoutChange: (layout: Partial<LayoutConfig>) => void;
}

/**
 * Legend position controls.
 */
export function LegendControls({ layout, onLayoutChange }: LegendControlsProps) {
  const positions: { value: LegendPosition; label: string }[] = [
    { value: 'top', label: 'Top' },
    { value: 'bottom', label: 'Bottom' },
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
    { value: 'none', label: 'None' },
  ];

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '16px', fontWeight: 600 }}>Legend</h3>

      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="legend-position" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Position
        </label>
        <select
          id="legend-position"
          value={layout.legendPosition}
          onChange={(e) => onLayoutChange({ legendPosition: e.target.value as LegendPosition })}
          style={{
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.375rem',
            fontSize: '14px',
          }}
        >
          {positions.map(pos => (
            <option key={pos.value} value={pos.value}>
              {pos.label}
            </option>
          ))}
        </select>
      </div>

      {layout.legendPosition !== 'none' && (
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="legend-spacing" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
            Spacing: {layout.legendSpacing}px
          </label>
          <input
            id="legend-spacing"
            type="range"
            min="0"
            max="40"
            value={layout.legendSpacing}
            onChange={(e) => onLayoutChange({ legendSpacing: parseInt(e.target.value) })}
            style={{ width: '100%' }}
          />
        </div>
      )}
    </div>
  );
}
