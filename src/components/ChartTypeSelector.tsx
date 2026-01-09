'use client';

import { ChartType } from '@/types/config';

interface ChartTypeSelectorProps {
  value: ChartType;
  onChange: (type: ChartType) => void;
}

/**
 * Chart type selector component.
 * Allows switching between line, bar, and stacked bar charts.
 */
export function ChartTypeSelector({ value, onChange }: ChartTypeSelectorProps) {
  const options: { value: ChartType; label: string }[] = [
    { value: 'line', label: 'Line Chart' },
    { value: 'bar', label: 'Bar Chart (Grouped)' },
    { value: 'bar-stacked', label: 'Bar Chart (Stacked)' },
  ];

  return (
    <div style={{ marginBottom: '1rem', color: '#111827' }}>
      <label htmlFor="chart-type" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#111827' }}>
        Chart Type
      </label>
      <select
        id="chart-type"
        value={value}
        onChange={(e) => onChange(e.target.value as ChartType)}
        style={{
          padding: '0.5rem',
          border: '1px solid #d1d5db',
          borderRadius: '0.375rem',
          fontSize: '14px',
          minWidth: '200px',
        }}
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
