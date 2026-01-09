'use client';

import { Annotation } from '@/types/annotations';
import { SeriesConfig } from '@/types/config';

interface AnnotationControlsProps {
  annotations: Annotation[];
  series: SeriesConfig[];
  onAnnotationsChange: (annotations: Annotation[]) => void;
  onAddAnnotation: () => void;
}

/**
 * Annotation management controls.
 */
export function AnnotationControls({
  annotations,
  series,
  onAnnotationsChange,
  onAddAnnotation,
}: AnnotationControlsProps) {
  const handleToggleVisibility = (annotationId: string) => {
    onAnnotationsChange(
      annotations.map(a => a.id === annotationId ? { ...a, visible: !a.visible } : a)
    );
  };

  const handleDelete = (annotationId: string) => {
    onAnnotationsChange(annotations.filter(a => a.id !== annotationId));
  };

  const handleTextChange = (annotationId: string, text: string) => {
    onAnnotationsChange(
      annotations.map(a => a.id === annotationId ? { ...a, text } : a)
    );
  };

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Annotations</h3>
        <button
          onClick={onAddAnnotation}
          style={{
            padding: '0.375rem 0.75rem',
            backgroundColor: '#3b82f6',
            color: '#ffffff',
            border: 'none',
            borderRadius: '0.375rem',
            fontSize: '12px',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          + Add
        </button>
      </div>

      {annotations.length === 0 ? (
        <p style={{ fontSize: '12px', color: '#6b7280', fontStyle: 'italic' }}>
          No annotations yet. Click "Add" to create one.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {annotations.map(annotation => (
            <div
              key={annotation.id}
              style={{
                padding: '0.75rem',
                backgroundColor: '#f9fafb',
                borderRadius: '4px',
                border: '1px solid #e5e7eb',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', flex: 1 }}>
                  <input
                    type="checkbox"
                    checked={annotation.visible}
                    onChange={() => handleToggleVisibility(annotation.id)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer', marginRight: '0.5rem' }}
                  />
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>Visible</span>
                </label>
                <button
                  onClick={() => handleDelete(annotation.id)}
                  style={{
                    padding: '0.25rem 0.5rem',
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '0.25rem',
                    fontSize: '11px',
                    cursor: 'pointer',
                  }}
                >
                  Delete
                </button>
              </div>
              <input
                type="text"
                value={annotation.text}
                onChange={(e) => handleTextChange(annotation.id, e.target.value)}
                placeholder="Annotation text"
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  fontSize: '12px',
                }}
              />
              <div style={{ marginTop: '0.5rem', fontSize: '11px', color: '#6b7280' }}>
                X: {annotation.x}, Y: {annotation.y}
                {annotation.seriesId && ` • Series: ${series.find(s => s.id === annotation.seriesId)?.label || annotation.seriesId}`}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
