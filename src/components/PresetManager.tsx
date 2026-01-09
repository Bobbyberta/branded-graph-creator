'use client';

import { useState, useEffect } from 'react';
import { BrandConfig } from '@/types/config';
import { BrandPreset, loadPresets, savePreset, deletePreset, createPreset } from '@/lib/presets';

interface PresetManagerProps {
  currentBrand: BrandConfig;
  onApplyPreset: (preset: BrandPreset) => void;
}

/**
 * Preset manager component for saving and loading brand presets.
 */
export function PresetManager({ currentBrand, onApplyPreset }: PresetManagerProps) {
  const [presets, setPresets] = useState<BrandPreset[]>([]);
  const [presetName, setPresetName] = useState('');
  const [showSaveForm, setShowSaveForm] = useState(false);

  useEffect(() => {
    setPresets(loadPresets());
  }, []);

  const handleSavePreset = () => {
    if (!presetName.trim()) {
      alert('Please enter a preset name');
      return;
    }

    const preset = createPreset(presetName.trim(), currentBrand);
    savePreset(preset);
    setPresets(loadPresets());
    setPresetName('');
    setShowSaveForm(false);
  };

  const handleDeletePreset = (presetId: string) => {
    if (confirm('Are you sure you want to delete this preset?')) {
      deletePreset(presetId);
      setPresets(loadPresets());
    }
  };

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Brand Presets</h3>
        <button
          onClick={() => setShowSaveForm(!showSaveForm)}
          style={{
            padding: '0.375rem 0.75rem',
            backgroundColor: showSaveForm ? '#6b7280' : '#3b82f6',
            color: '#ffffff',
            border: 'none',
            borderRadius: '0.375rem',
            fontSize: '12px',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          {showSaveForm ? 'Cancel' : '+ Save Preset'}
        </button>
      </div>

      {showSaveForm && (
        <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '4px', border: '1px solid #e5e7eb' }}>
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Preset name"
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              fontSize: '14px',
              marginBottom: '0.5rem',
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSavePreset();
              }
            }}
          />
          <button
            onClick={handleSavePreset}
            style={{
              width: '100%',
              padding: '0.5rem',
              backgroundColor: '#10b981',
              color: '#ffffff',
              border: 'none',
              borderRadius: '0.375rem',
              fontSize: '14px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Save
          </button>
        </div>
      )}

      {presets.length === 0 ? (
        <p style={{ fontSize: '12px', color: '#6b7280', fontStyle: 'italic' }}>
          No saved presets. Save your current brand settings as a preset to reuse them.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {presets.map(preset => (
            <div
              key={preset.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                backgroundColor: '#f9fafb',
                borderRadius: '4px',
                border: '1px solid #e5e7eb',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '0.25rem' }}>
                  {preset.name}
                </div>
                <div style={{ fontSize: '11px', color: '#6b7280' }}>
                  {new Date(preset.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => onApplyPreset(preset)}
                  style={{
                    padding: '0.375rem 0.75rem',
                    backgroundColor: '#3b82f6',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '0.375rem',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Apply
                </button>
                <button
                  onClick={() => handleDeletePreset(preset.id)}
                  style={{
                    padding: '0.375rem 0.75rem',
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '0.375rem',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
