'use client';

import { BrandConfig } from '@/types/config';

interface FontControlsProps {
  brand: BrandConfig;
  onBrandChange: (brand: Partial<BrandConfig>) => void;
}

const FONT_FAMILIES = [
  { value: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', label: 'System Default' },
  { value: 'Arial, sans-serif', label: 'Arial' },
  { value: 'Helvetica, sans-serif', label: 'Helvetica' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: 'Times New Roman, serif', label: 'Times New Roman' },
  { value: 'Courier New, monospace', label: 'Courier New' },
  { value: 'Verdana, sans-serif', label: 'Verdana' },
  { value: 'Trebuchet MS, sans-serif', label: 'Trebuchet MS' },
];

const FONT_WEIGHTS = [
  { value: '300', label: 'Light (300)' },
  { value: '400', label: 'Normal (400)' },
  { value: '500', label: 'Medium (500)' },
  { value: '600', label: 'Semi-bold (600)' },
  { value: '700', label: 'Bold (700)' },
];

/**
 * Font control components for brand typography.
 */
export function FontControls({ brand, onBrandChange }: FontControlsProps) {
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '16px', fontWeight: 600 }}>Fonts</h3>

      {/* Font Family */}
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="font-family" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Font Family
        </label>
        <select
          id="font-family"
          value={brand.fontFamily}
          onChange={(e) => onBrandChange({ fontFamily: e.target.value })}
          style={{
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.375rem',
            fontSize: '14px',
          }}
        >
          {FONT_FAMILIES.map(font => (
            <option key={font.value} value={font.value}>
              {font.label}
            </option>
          ))}
        </select>
      </div>

      {/* Font Weight */}
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="font-weight" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Font Weight
        </label>
        <select
          id="font-weight"
          value={String(brand.fontWeight)}
          onChange={(e) => onBrandChange({ fontWeight: parseInt(e.target.value) })}
          style={{
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.375rem',
            fontSize: '14px',
          }}
        >
          {FONT_WEIGHTS.map(weight => (
            <option key={weight.value} value={weight.value}>
              {weight.label}
            </option>
          ))}
        </select>
      </div>

      {/* Title Size */}
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="title-size" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Title Size: {brand.titleSize}px
        </label>
        <input
          id="title-size"
          type="range"
          min="16"
          max="64"
          value={brand.titleSize}
          onChange={(e) => onBrandChange({ titleSize: parseInt(e.target.value) })}
          style={{ width: '100%' }}
        />
      </div>

      {/* Axis Label Size */}
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="axis-label-size" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Axis Label Size: {brand.axisLabelSize}px
        </label>
        <input
          id="axis-label-size"
          type="range"
          min="10"
          max="24"
          value={brand.axisLabelSize}
          onChange={(e) => onBrandChange({ axisLabelSize: parseInt(e.target.value) })}
          style={{ width: '100%' }}
        />
      </div>

      {/* Legend Size */}
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="legend-size" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Legend Size: {brand.legendSize}px
        </label>
        <input
          id="legend-size"
          type="range"
          min="10"
          max="24"
          value={brand.legendSize}
          onChange={(e) => onBrandChange({ legendSize: parseInt(e.target.value) })}
          style={{ width: '100%' }}
        />
      </div>
    </div>
  );
}
