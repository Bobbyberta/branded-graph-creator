'use client';

import { useState } from 'react';
import { ChartConfig } from '@/types/config';
import { BrandPreset } from '@/lib/presets';

interface ConfigManagerProps {
  config: ChartConfig;
  onConfigImport: (config: ChartConfig) => void;
}

/**
 * Config manager component for importing and exporting chart configurations.
 */
export function ConfigManager({ config, onConfigImport }: ConfigManagerProps) {
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const handleExport = () => {
    const configJson = JSON.stringify(config, null, 2);
    const blob = new Blob([configJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chart-config-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    try {
      setImportError(null);
      const parsed = JSON.parse(importText);
      
      // Basic validation
      if (!parsed.type || !parsed.brand || !parsed.layout || !parsed.axis || !parsed.series) {
        throw new Error('Invalid config format. Missing required fields.');
      }
      
      onConfigImport(parsed as ChartConfig);
      setImportText('');
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Failed to import config');
    }
  };

  const handleCopyToClipboard = () => {
    const configJson = JSON.stringify(config, null, 2);
    navigator.clipboard.writeText(configJson).then(() => {
      alert('Config copied to clipboard!');
    }).catch(() => {
      alert('Failed to copy to clipboard');
    });
  };

  return (
    <div style={{ marginBottom: '1.5rem', color: '#111827' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '16px', fontWeight: 600, color: '#111827' }}>Config Management</h3>

      {/* Export */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <button
            onClick={handleExport}
            style={{
              flex: 1,
              padding: '0.5rem',
              backgroundColor: '#3b82f6',
              color: '#ffffff',
              border: 'none',
              borderRadius: '0.375rem',
              fontSize: '14px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Export Config
          </button>
          <button
            onClick={handleCopyToClipboard}
            style={{
              flex: 1,
              padding: '0.5rem',
              backgroundColor: '#6b7280',
              color: '#ffffff',
              border: 'none',
              borderRadius: '0.375rem',
              fontSize: '14px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Copy JSON
          </button>
        </div>
        <p style={{ fontSize: '11px', color: '#6b7280' }}>
          Export your chart configuration as JSON to save or share it.
        </p>
      </div>

      {/* Import */}
      <div>
        <label htmlFor="import-config" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Import Config
        </label>
        <textarea
          id="import-config"
          value={importText}
          onChange={(e) => {
            setImportText(e.target.value);
            setImportError(null);
          }}
          placeholder="Paste JSON config here..."
          rows={6}
          style={{
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.375rem',
            fontSize: '12px',
            fontFamily: 'monospace',
            resize: 'vertical',
            marginBottom: '0.5rem',
          }}
        />
        {importError && (
          <div style={{ marginBottom: '0.5rem', padding: '0.5rem', backgroundColor: '#fee2e2', color: '#dc2626', borderRadius: '4px', fontSize: '12px' }}>
            {importError}
          </div>
        )}
        <button
          onClick={handleImport}
          disabled={!importText.trim()}
          style={{
            width: '100%',
            padding: '0.5rem',
            backgroundColor: importText.trim() ? '#10b981' : '#9ca3af',
            color: '#ffffff',
            border: 'none',
            borderRadius: '0.375rem',
            fontSize: '14px',
            cursor: importText.trim() ? 'pointer' : 'not-allowed',
            fontWeight: 500,
          }}
        >
          Import Config
        </button>
      </div>
    </div>
  );
}
