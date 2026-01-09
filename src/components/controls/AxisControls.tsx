'use client';

import { AxisConfig } from '@/types/config';

interface AxisControlsProps {
  axis: AxisConfig;
  onAxisChange: (axis: Partial<AxisConfig>) => void;
}

/**
 * Y-axis controls for manual min/max and auto/locked toggle.
 */
export function AxisControls({ axis, onAxisChange }: AxisControlsProps) {
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '16px', fontWeight: 600 }}>Y-Axis</h3>

      {/* Lock Toggle */}
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={axis.yLocked}
            onChange={(e) => onAxisChange({ yLocked: e.target.checked })}
            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
          />
          <span style={{ fontSize: '14px' }}>Lock Y-axis range</span>
        </label>
      </div>

      {/* Y Min */}
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="y-min" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Y Min: {axis.yMin !== null ? axis.yMin : 'Auto'}
        </label>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input
            id="y-min"
            type="number"
            value={axis.yMin !== null ? axis.yMin : ''}
            onChange={(e) => {
              const value = e.target.value === '' ? null : parseFloat(e.target.value);
              onAxisChange({ yMin: value });
            }}
            placeholder="Auto"
            style={{
              flex: 1,
              padding: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              fontSize: '14px',
            }}
          />
          <button
            onClick={() => onAxisChange({ yMin: null })}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#f3f4f6',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Auto
          </button>
        </div>
      </div>

      {/* Y Max */}
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="y-max" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Y Max: {axis.yMax !== null ? axis.yMax : 'Auto'}
        </label>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input
            id="y-max"
            type="number"
            value={axis.yMax !== null ? axis.yMax : ''}
            onChange={(e) => {
              const value = e.target.value === '' ? null : parseFloat(e.target.value);
              onAxisChange({ yMax: value });
            }}
            placeholder="Auto"
            style={{
              flex: 1,
              padding: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              fontSize: '14px',
            }}
          />
          <button
            onClick={() => onAxisChange({ yMax: null })}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#f3f4f6',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Auto
          </button>
        </div>
      </div>
    </div>
  );
}
