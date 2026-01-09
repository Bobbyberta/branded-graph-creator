import { ChartConfig, BrandConfig } from '@/types/config';

/**
 * Preset management logic.
 * Handles saving and loading brand presets.
 */

export interface BrandPreset {
  id: string;
  name: string;
  brand: BrandConfig;
  createdAt: string;
}

const PRESET_STORAGE_KEY = 'branded-graph-presets';

/**
 * Loads all saved presets from localStorage.
 */
export function loadPresets(): BrandPreset[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(PRESET_STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to load presets:', error);
    return [];
  }
}

/**
 * Saves a preset to localStorage.
 */
export function savePreset(preset: BrandPreset): void {
  if (typeof window === 'undefined') return;
  
  try {
    const presets = loadPresets();
    const existingIndex = presets.findIndex(p => p.id === preset.id);
    
    if (existingIndex >= 0) {
      presets[existingIndex] = preset;
    } else {
      presets.push(preset);
    }
    
    localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(presets));
  } catch (error) {
    console.error('Failed to save preset:', error);
  }
}

/**
 * Deletes a preset by ID.
 */
export function deletePreset(presetId: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    const presets = loadPresets();
    const filtered = presets.filter(p => p.id !== presetId);
    localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to delete preset:', error);
  }
}

/**
 * Creates a new preset from a brand config.
 */
export function createPreset(name: string, brand: BrandConfig): BrandPreset {
  return {
    id: `preset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name,
    brand: { ...brand },
    createdAt: new Date().toISOString(),
  };
}

/**
 * Applies a preset's brand config to a chart config.
 */
export function applyPreset(config: ChartConfig, preset: BrandPreset): ChartConfig {
  return {
    ...config,
    brand: { ...preset.brand },
  };
}
