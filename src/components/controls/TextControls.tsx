'use client';

import { LayoutConfig } from '@/types/config';

interface TextControlsProps {
  layout: LayoutConfig;
  onLayoutChange: (layout: Partial<LayoutConfig>) => void;
}

/**
 * Text controls for title, subtitle, and footnote.
 */
export function TextControls({ layout, onLayoutChange }: TextControlsProps) {
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '16px', fontWeight: 600 }}>Text</h3>

      {/* Title */}
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="title" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Title
        </label>
        <input
          id="title"
          type="text"
          value={layout.title}
          onChange={(e) => onLayoutChange({ title: e.target.value })}
          placeholder="Chart title"
          style={{
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.375rem',
            fontSize: '14px',
          }}
        />
      </div>

      {/* Subtitle */}
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="subtitle" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Subtitle
        </label>
        <input
          id="subtitle"
          type="text"
          value={layout.subtitle}
          onChange={(e) => onLayoutChange({ subtitle: e.target.value })}
          placeholder="Chart subtitle"
          style={{
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.375rem',
            fontSize: '14px',
          }}
        />
      </div>

      {/* Footnote */}
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="footnote" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          Footnote
        </label>
        <textarea
          id="footnote"
          value={layout.footnote}
          onChange={(e) => onLayoutChange({ footnote: e.target.value })}
          placeholder="Chart footnote or source"
          rows={2}
          style={{
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.375rem',
            fontSize: '14px',
            resize: 'vertical',
          }}
        />
      </div>
    </div>
  );
}
