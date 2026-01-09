'use client';

import { SeriesConfig } from '@/types/config';

interface SeriesControlsProps {
  series: SeriesConfig[];
  onSeriesChange: (series: SeriesConfig[]) => void;
}

/**
 * Series controls for show/hide and reordering.
 * Preserves color mapping when reordering.
 */
export function SeriesControls({ series, onSeriesChange }: SeriesControlsProps) {
  const handleToggleVisibility = (seriesId: string) => {
    onSeriesChange(
      series.map(s => s.id === seriesId ? { ...s, visible: !s.visible } : s)
    );
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newSeries = [...series];
    [newSeries[index - 1], newSeries[index]] = [newSeries[index], newSeries[index - 1]];
    // Update order values
    newSeries.forEach((s, i) => {
      s.order = i;
    });
    onSeriesChange(newSeries);
  };

  const handleMoveDown = (index: number) => {
    if (index === series.length - 1) return;
    const newSeries = [...series];
    [newSeries[index], newSeries[index + 1]] = [newSeries[index + 1], newSeries[index]];
    // Update order values
    newSeries.forEach((s, i) => {
      s.order = i;
    });
    onSeriesChange(newSeries);
  };

  const sortedSeries = [...series].sort((a, b) => a.order - b.order);

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '16px', fontWeight: 600 }}>Series</h3>
      
      {sortedSeries.map((seriesItem, index) => (
        <div
          key={seriesItem.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem',
            marginBottom: '0.5rem',
            backgroundColor: '#f9fafb',
            borderRadius: '4px',
            border: '1px solid #e5e7eb',
          }}
        >
          {/* Color indicator */}
          <div
            style={{
              width: '20px',
              height: '20px',
              backgroundColor: seriesItem.color,
              borderRadius: '4px',
              border: '1px solid #d1d5db',
            }}
          />

          {/* Label */}
          <span style={{ flex: 1, fontSize: '14px' }}>{seriesItem.label}</span>

          {/* Visibility toggle */}
          <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={seriesItem.visible}
              onChange={() => handleToggleVisibility(seriesItem.id)}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
          </label>

          {/* Reorder buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <button
              onClick={() => handleMoveUp(index)}
              disabled={index === 0}
              style={{
                width: '20px',
                height: '16px',
                fontSize: '10px',
                padding: 0,
                border: '1px solid #d1d5db',
                borderRadius: '2px',
                backgroundColor: index === 0 ? '#f3f4f6' : '#ffffff',
                cursor: index === 0 ? 'not-allowed' : 'pointer',
                opacity: index === 0 ? 0.5 : 1,
              }}
              title="Move up"
            >
              ↑
            </button>
            <button
              onClick={() => handleMoveDown(index)}
              disabled={index === sortedSeries.length - 1}
              style={{
                width: '20px',
                height: '16px',
                fontSize: '10px',
                padding: 0,
                border: '1px solid #d1d5db',
                borderRadius: '2px',
                backgroundColor: index === sortedSeries.length - 1 ? '#f3f4f6' : '#ffffff',
                cursor: index === sortedSeries.length - 1 ? 'not-allowed' : 'pointer',
                opacity: index === sortedSeries.length - 1 ? 0.5 : 1,
              }}
              title="Move down"
            >
              ↓
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
