'use client';

import { useState, useRef, useMemo } from 'react';
import { ChartConfig } from '@/types/config';
import { ChartData } from '@/types/data';
import { CanvasHandle } from './Canvas';
import { exportPNG } from '@/lib/export/png';
import { exportSVG } from '@/lib/export/svg';
import { checkChartAccessibility, getAccessibilityStatus } from '@/lib/accessibility';

interface ExportControlsProps {
  config: ChartConfig;
  data: ChartData | undefined;
  canvasRef: React.RefObject<CanvasHandle>;
}

/**
 * Export controls component for PNG and SVG export.
 */
export function ExportControls({ config, data, canvasRef }: ExportControlsProps) {
  const [exporting, setExporting] = useState(false);
  const [pixelRatio, setPixelRatio] = useState(2);

  const checkAccessibilityBeforeExport = (): boolean => {
    const warnings = checkChartAccessibility({
      brand: config.brand,
      layout: config.layout,
    }, false);
    const status = getAccessibilityStatus(warnings);
    
    if (!status.compliant && status.errors.length > 0) {
      const errorCount = status.errors.length;
      const message = `This chart has ${errorCount} WCAG AA accessibility issue${errorCount !== 1 ? 's' : ''}.\n\n` +
        `The chart may not be accessible to all users. Do you want to export anyway?`;
      
      return confirm(message);
    }
    
    return true;
  };

  const handlePNGExport = async () => {
    if (!canvasRef.current) {
      alert('Chart not ready for export');
      return;
    }

    // Check accessibility before export
    if (!checkAccessibilityBeforeExport()) {
      return;
    }

    setExporting(true);
    try {
      // Get export canvas from Canvas component
      const exportCanvas = canvasRef.current.exportCanvas(pixelRatio);
      if (!exportCanvas) {
        throw new Error('Failed to create export canvas');
      }

      // Convert to blob and download
      exportCanvas.toBlob((blob) => {
        if (!blob) {
          throw new Error('Failed to create PNG blob');
        }

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chart-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setExporting(false);
      }, 'image/png');
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export PNG');
      setExporting(false);
    }
  };

  const handleSVGExport = () => {
    // Check accessibility before export
    if (!checkAccessibilityBeforeExport()) {
      return;
    }

    setExporting(true);
    try {
      exportSVG(config, data, {
        filename: `chart-${Date.now()}.svg`,
      });
      setExporting(false);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export SVG');
      setExporting(false);
    }
  };

  // Check accessibility status
  const accessibilityWarnings = useMemo(() => {
    return checkChartAccessibility({
      brand: config.brand,
      layout: config.layout,
    }, false);
  }, [config.brand, config.layout]);
  
  const accessibilityStatus = useMemo(() => {
    return getAccessibilityStatus(accessibilityWarnings);
  }, [accessibilityWarnings]);

  return (
    <div style={{ 
      padding: '1.5rem', 
      backgroundColor: '#ffffff', 
      borderRadius: '8px', 
      border: '1px solid #e5e7eb',
      color: '#111827',
    }}>
      <h2 style={{ marginBottom: '1.5rem', fontSize: '20px', fontWeight: 600, color: '#111827' }}>Export</h2>

      {/* Accessibility Status for Export */}
      {!accessibilityStatus.compliant && (
        <div style={{
          padding: '0.75rem',
          backgroundColor: '#fef3c7',
          border: '1px solid #fcd34d',
          borderRadius: '6px',
          marginBottom: '1rem',
          fontSize: '12px',
          color: '#92400e',
        }}>
          <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
            ⚠ Accessibility Notice
          </div>
          <div>
            Chart has {accessibilityStatus.errors.length} WCAG AA compliance issue{accessibilityStatus.errors.length !== 1 ? 's' : ''}. 
            You can still export, but consider fixing accessibility issues first.
          </div>
        </div>
      )}

      {/* PNG Export */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label htmlFor="pixel-ratio" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 500 }}>
          PNG Resolution: {pixelRatio}x
        </label>
        <input
          id="pixel-ratio"
          type="range"
          min="1"
          max="4"
          step="1"
          value={pixelRatio}
          onChange={(e) => setPixelRatio(parseInt(e.target.value))}
          style={{ width: '100%', marginBottom: '0.5rem' }}
        />
        <div style={{ display: 'flex', gap: '0.25rem', fontSize: '11px', color: '#6b7280', marginBottom: '0.5rem' }}>
          <span>1x</span>
          <span style={{ flex: 1 }}></span>
          <span>2x (Recommended)</span>
          <span style={{ flex: 1 }}></span>
          <span>4x (High-res)</span>
        </div>
        <button
          onClick={handlePNGExport}
          disabled={exporting}
          style={{
            width: '100%',
            padding: '0.75rem',
            backgroundColor: exporting ? '#9ca3af' : '#3b82f6',
            color: '#ffffff',
            border: 'none',
            borderRadius: '0.375rem',
            fontSize: '14px',
            cursor: exporting ? 'not-allowed' : 'pointer',
            fontWeight: 500,
          }}
        >
          {exporting ? 'Exporting...' : 'Export PNG'}
        </button>
        <p style={{ fontSize: '11px', color: '#6b7280', marginTop: '0.5rem' }}>
          Transparent background, high-resolution PNG suitable for slides.
        </p>
      </div>

      {/* SVG Export */}
      <div>
        <button
          onClick={handleSVGExport}
          disabled={exporting}
          style={{
            width: '100%',
            padding: '0.75rem',
            backgroundColor: exporting ? '#9ca3af' : '#10b981',
            color: '#ffffff',
            border: 'none',
            borderRadius: '0.375rem',
            fontSize: '14px',
            cursor: exporting ? 'not-allowed' : 'pointer',
            fontWeight: 500,
          }}
        >
          {exporting ? 'Exporting...' : 'Export SVG'}
        </button>
        <p style={{ fontSize: '11px', color: '#6b7280', marginTop: '0.5rem' }}>
          Editable SVG with text elements (no rasterization).
        </p>
      </div>
    </div>
  );
}
