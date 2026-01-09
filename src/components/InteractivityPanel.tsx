'use client';

import { SeriesControls } from './controls/SeriesControls';
import { AnnotationControls } from './controls/AnnotationControls';
import { SeriesConfig } from '@/types/config';
import { Annotation } from '@/types/annotations';

interface InteractivityPanelProps {
  series: SeriesConfig[];
  annotations: Annotation[];
  onSeriesChange: (series: SeriesConfig[]) => void;
  onAnnotationsChange: (annotations: Annotation[]) => void;
  onAddAnnotation: () => void;
}

/**
 * Interactivity control panel combining series and annotation controls.
 */
export function InteractivityPanel({
  series,
  annotations,
  onSeriesChange,
  onAnnotationsChange,
  onAddAnnotation,
}: InteractivityPanelProps) {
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
      <h2 style={{ marginBottom: '1.5rem', fontSize: '20px', fontWeight: 600, color: '#111827' }}>Interactivity</h2>
      <SeriesControls series={series} onSeriesChange={onSeriesChange} />
      <AnnotationControls
        annotations={annotations}
        series={series}
        onAnnotationsChange={onAnnotationsChange}
        onAddAnnotation={onAddAnnotation}
      />
    </div>
  );
}
