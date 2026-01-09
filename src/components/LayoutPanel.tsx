'use client';

import { AxisControls } from './controls/AxisControls';
import { LegendControls } from './controls/LegendControls';
import { TextControls } from './controls/TextControls';
import { LayoutConfig, AxisConfig } from '@/types/config';

interface LayoutPanelProps {
  layout: LayoutConfig;
  axis: AxisConfig;
  onLayoutChange: (layout: Partial<LayoutConfig>) => void;
  onAxisChange: (axis: Partial<AxisConfig>) => void;
}

/**
 * Layout control panel combining axis, legend, and text controls.
 */
export function LayoutPanel({ layout, axis, onLayoutChange, onAxisChange }: LayoutPanelProps) {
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
      <h2 style={{ marginBottom: '1.5rem', fontSize: '20px', fontWeight: 600, color: '#111827' }}>Layout & Readability</h2>
      <AxisControls axis={axis} onAxisChange={onAxisChange} />
      <LegendControls layout={layout} onLayoutChange={onLayoutChange} />
      <TextControls layout={layout} onLayoutChange={onLayoutChange} />
    </div>
  );
}
