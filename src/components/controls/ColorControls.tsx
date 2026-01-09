'use client';

import { BrandConfig, SeriesConfig } from '@/types/config';
import { getContrastRatio, checkContrast } from '@/lib/accessibility';

interface ColorControlsProps {
  brand: BrandConfig;
  series: SeriesConfig[];
  onBrandChange: (brand: Partial<BrandConfig>) => void;
  onSeriesColorChange: (seriesId: string, color: string) => void;
}

function ContrastIndicator({ foreground, background, isLargeText = false, isNonText = false }: {
  foreground: string;
  background: string;
  isLargeText?: boolean;
  isNonText?: boolean;
}) {
  const bg = background === 'transparent' ? '#ffffff' : background;
  const ratio = getContrastRatio(foreground, bg);
  const requiredRatio = isNonText ? 3 : (isLargeText ? 3 : 4.5);
  const contrast = checkContrast(foreground, bg, isLargeText);
  const pass = isNonText ? ratio >= 3 : contrast.pass;
  
  return (
    <span style={{
      fontSize: '11px',
      padding: '0.125rem 0.375rem',
      borderRadius: '4px',
      backgroundColor: pass ? '#f0fdf4' : '#fee2e2',
      color: pass ? '#166534' : '#dc2626',
      fontWeight: 500,
      marginLeft: '0.5rem',
    }}>
      {ratio.toFixed(2)}:1 {pass ? '✓' : '✗'} {contrast.level}
    </span>
  );
}

/**
 * Color control components for brand and series colors.
 */
export function ColorControls({ brand, series, onBrandChange, onSeriesColorChange }: ColorControlsProps) {
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '16px', fontWeight: 600 }}>Colors</h3>

      {/* Series Colors */}
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Series Colors
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {series.map(seriesItem => (
            <div key={seriesItem.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="color"
                value={seriesItem.color}
                onChange={(e) => onSeriesColorChange(seriesItem.id, e.target.value)}
                style={{ width: '40px', height: '32px', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '12px', color: '#6b7280' }}>{seriesItem.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Axis Color */}
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Axis Color
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input
            type="color"
            value={brand.axisColor}
            onChange={(e) => onBrandChange({ axisColor: e.target.value })}
            style={{ width: '100px', height: '32px', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer' }}
          />
          <ContrastIndicator 
            foreground={brand.axisColor} 
            background={brand.backgroundColor}
            isNonText={true}
          />
        </div>
      </div>

      {/* Gridline Color */}
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Gridline Color
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input
            type="color"
            value={brand.gridlineColor}
            onChange={(e) => onBrandChange({ gridlineColor: e.target.value })}
            style={{ width: '100px', height: '32px', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer' }}
          />
          <ContrastIndicator 
            foreground={brand.gridlineColor} 
            background={brand.backgroundColor}
            isNonText={true}
          />
        </div>
      </div>

      {/* Text Color */}
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Text Color
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input
            type="color"
            value={brand.textColor}
            onChange={(e) => onBrandChange({ textColor: e.target.value })}
            style={{ width: '100px', height: '32px', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer' }}
          />
          <ContrastIndicator 
            foreground={brand.textColor} 
            background={brand.backgroundColor}
            isLargeText={false}
          />
          <span style={{ fontSize: '11px', color: '#6b7280' }}>
            (Normal text: 4.5:1 min)
          </span>
        </div>
      </div>
    </div>
  );
}
