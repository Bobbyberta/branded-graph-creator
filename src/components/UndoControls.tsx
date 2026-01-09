'use client';

import { UndoManager } from '@/lib/undo';
import { ChartConfig } from '@/types/config';
import { createDefaultChartConfig } from '@/lib/config/defaults';

interface UndoControlsProps {
  undoManager: UndoManager;
  onConfigChange: (config: ChartConfig) => void;
}

/**
 * Undo/redo controls component.
 */
export function UndoControls({ undoManager, onConfigChange }: UndoControlsProps) {
  const handleUndo = () => {
    const prevConfig = undoManager.undo();
    if (prevConfig) {
      onConfigChange(prevConfig);
    }
  };

  const handleRedo = () => {
    const nextConfig = undoManager.redo();
    if (nextConfig) {
      onConfigChange(nextConfig);
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset to default state? This cannot be undone.')) {
      const defaultConfig = createDefaultChartConfig();
      onConfigChange(defaultConfig);
    }
  };

  return (
    <div style={{ marginBottom: '1.5rem', color: '#111827' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '16px', fontWeight: 600, color: '#111827' }}>History</h3>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <button
          onClick={handleUndo}
          disabled={!undoManager.canUndo()}
          style={{
            flex: 1,
            padding: '0.5rem',
            backgroundColor: undoManager.canUndo() ? '#6b7280' : '#f3f4f6',
            color: undoManager.canUndo() ? '#ffffff' : '#9ca3af',
            border: 'none',
            borderRadius: '0.375rem',
            fontSize: '14px',
            cursor: undoManager.canUndo() ? 'pointer' : 'not-allowed',
            fontWeight: 500,
          }}
        >
          Undo
        </button>
        <button
          onClick={handleRedo}
          disabled={!undoManager.canRedo()}
          style={{
            flex: 1,
            padding: '0.5rem',
            backgroundColor: undoManager.canRedo() ? '#6b7280' : '#f3f4f6',
            color: undoManager.canRedo() ? '#ffffff' : '#9ca3af',
            border: 'none',
            borderRadius: '0.375rem',
            fontSize: '14px',
            cursor: undoManager.canRedo() ? 'pointer' : 'not-allowed',
            fontWeight: 500,
          }}
        >
          Redo
        </button>
      </div>
      <button
        onClick={handleReset}
        style={{
          width: '100%',
          padding: '0.5rem',
          backgroundColor: '#ef4444',
          color: '#ffffff',
          border: 'none',
          borderRadius: '0.375rem',
          fontSize: '14px',
          cursor: 'pointer',
          fontWeight: 500,
        }}
      >
        Reset to Default
      </button>
    </div>
  );
}
