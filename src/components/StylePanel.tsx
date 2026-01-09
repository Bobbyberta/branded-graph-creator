'use client';

import { ColorControls } from './controls/ColorControls';
import { FontControls } from './controls/FontControls';
import { PresetManager } from './PresetManager';
import { BrandConfig, SeriesConfig } from '@/types/config';
import { BrandPreset } from '@/lib/presets';

interface StylePanelProps {
  brand: BrandConfig;
  series: SeriesConfig[];
  onBrandChange: (brand: Partial<BrandConfig>) => void;
  onSeriesColorChange: (seriesId: string, color: string) => void;
  onApplyPreset?: (preset: BrandPreset) => void;
}

/**
 * Main style control panel combining color and font controls.
 */
export function StylePanel({ brand, series, onBrandChange, onSeriesColorChange, onApplyPreset }: StylePanelProps) {
  return (
    <div style={{ 
      padding: '1.5rem', 
      backgroundColor: '#ffffff', 
      borderRadius: '8px', 
      border: '1px solid #e5e7eb',
      maxHeight: '80vh',
      overflowY: 'auto',
      color: '#111827',
    }}>
      <h2 style={{ marginBottom: '1.5rem', fontSize: '20px', fontWeight: 600, color: '#111827' }}>Brand & Style</h2>
      <ColorControls 
        brand={brand} 
        series={series} 
        onBrandChange={onBrandChange}
        onSeriesColorChange={onSeriesColorChange}
      />
      <FontControls brand={brand} onBrandChange={onBrandChange} />
      {onApplyPreset && (
        <PresetManager currentBrand={brand} onApplyPreset={onApplyPreset} />
      )}
    </div>
  );
}
