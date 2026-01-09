'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { ChartRenderer } from '@/components/ChartRenderer';
import { DataInput } from '@/components/DataInput';
import { ChartTypeSelector } from '@/components/ChartTypeSelector';
import { StylePanel } from '@/components/StylePanel';
import { LayoutPanel } from '@/components/LayoutPanel';
import { InteractivityPanel } from '@/components/InteractivityPanel';
import { ConfigManager } from '@/components/ConfigManager';
import { ExportControls } from '@/components/ExportControls';
import { AccessibilityWarnings } from '@/components/AccessibilityWarnings';
import { UndoControls } from '@/components/UndoControls';
import { createDefaultChartConfig } from '@/lib/config/defaults';
import { ChartConfig, ChartType, BrandConfig, LayoutConfig, AxisConfig, SeriesConfig } from '@/types/config';
import { ChartData, ValidationResult } from '@/types/data';
import { Annotation } from '@/types/annotations';
import { BrandPreset, applyPreset } from '@/lib/presets';
import { CanvasHandle } from '@/components/Canvas';
import { UndoManager } from '@/lib/undo';
import { checkChartAccessibility, getAccessibilityStatus } from '@/lib/accessibility';
import { useMemo } from 'react';

export default function Home() {
  const canvasRef = useRef<CanvasHandle>(null);
  const undoManagerRef = useRef<UndoManager>(new UndoManager());
  const [config, setConfig] = useState<ChartConfig>(() => {
    const defaultConfig = createDefaultChartConfig();
    defaultConfig.layout.title = 'Branded Graph Creator';
    defaultConfig.layout.subtitle = 'Paste your data below to get started';
    defaultConfig.axis.yMin = 0;
    defaultConfig.axis.yMax = 100;
    defaultConfig.axis.xLabels = ['Q1', 'Q2', 'Q3', 'Q4']; // Show example labels
    defaultConfig.annotations = [];
    // Initialize undo manager with default config
    undoManagerRef.current.push(defaultConfig);
    return defaultConfig;
  });
  
  // Initialize with sample data so chart is visible
  const [chartData, setChartData] = useState<ChartData | null>(() => {
    // Sample data for demonstration
    return {
      headers: ['Quarter', 'Series 1', 'Series 2'],
      rows: [
        ['Q1', 10, 20],
        ['Q2', 15, 25],
        ['Q3', 20, 30],
        ['Q4', 25, 35],
      ],
      numericColumns: [1, 2],
      labelColumns: [0],
    };
  });

  // Check accessibility
  const accessibilityWarnings = useMemo(() => {
    return checkChartAccessibility({
      brand: config.brand,
      layout: config.layout,
    }, false); // Don't enforce - just warn, keep chart visible
  }, [config]);

  const accessibilityStatus = useMemo(() => {
    return getAccessibilityStatus(accessibilityWarnings);
  }, [accessibilityWarnings]);

  // Wrapper for setConfig that also updates undo manager
  const updateConfig = useCallback((newConfig: ChartConfig | ((prev: ChartConfig) => ChartConfig)) => {
    setConfig(prev => {
      const updated = typeof newConfig === 'function' ? newConfig(prev) : newConfig;
      undoManagerRef.current.push(updated);
      return updated;
    });
  }, []);

  // Update config when data changes
  useEffect(() => {
    if (chartData && chartData.numericColumns.length > 0) {
      updateConfig(prev => {
        const newConfig = { ...prev };
        
        // Auto-generate series from numeric columns
        newConfig.series = chartData.numericColumns.map((colIndex, index) => ({
          id: `series-${colIndex}`,
          label: chartData.headers[colIndex] || `Series ${index + 1}`,
          color: newConfig.brand.seriesColors[index % newConfig.brand.seriesColors.length],
          visible: true,
          order: index,
        }));

        // Auto-set X-axis labels from first label column
        if (chartData.labelColumns.length > 0) {
          newConfig.axis.xLabels = chartData.rows.map(row => 
            String(row[chartData.labelColumns[0]] || '')
          );
        }

        // Auto-calculate Y-axis range if not locked
        if (!newConfig.axis.yLocked) {
          let min = Infinity;
          let max = -Infinity;
          chartData.rows.forEach(row => {
            chartData.numericColumns.forEach(colIndex => {
              const value = row[colIndex];
              if (typeof value === 'number') {
                min = Math.min(min, value);
                max = Math.max(max, value);
              }
            });
          });
          if (min !== Infinity && max !== -Infinity) {
            // Add padding
            const padding = (max - min) * 0.1;
            newConfig.axis.yMin = Math.max(0, min - padding);
            newConfig.axis.yMax = max + padding;
          }
        }

        return newConfig;
      });
    } else if (chartData === null) {
      // Clear series when data is cleared
      updateConfig(prev => ({
        ...prev,
        series: [],
      }));
    }
  }, [chartData, updateConfig]);

  const handleDataChange = (data: ChartData | null, validation: ValidationResult) => {
    setChartData(data);
  };

  const handleChartTypeChange = (type: ChartType) => {
    updateConfig(prev => ({
      ...prev,
      type,
      barGrouped: type === 'bar',
    }));
  };

  const handleBrandChange = (brandChanges: Partial<BrandConfig>) => {
    updateConfig(prev => ({
      ...prev,
      brand: { ...prev.brand, ...brandChanges },
    }));
  };

  const handleSeriesColorChange = (seriesId: string, color: string) => {
    updateConfig(prev => ({
      ...prev,
      series: prev.series.map(s => s.id === seriesId ? { ...s, color } : s),
    }));
  };

  const handleLayoutChange = (layoutChanges: Partial<LayoutConfig>) => {
    updateConfig(prev => ({
      ...prev,
      layout: { ...prev.layout, ...layoutChanges },
    }));
  };

  const handleAxisChange = (axisChanges: Partial<AxisConfig>) => {
    updateConfig(prev => ({
      ...prev,
      axis: { ...prev.axis, ...axisChanges },
    }));
  };

  const handleSeriesChange = (series: SeriesConfig[]) => {
    updateConfig(prev => ({
      ...prev,
      series,
    }));
  };

  const handleAnnotationsChange = (annotations: Annotation[]) => {
    updateConfig(prev => ({
      ...prev,
      annotations,
    }));
  };

  const handleAddAnnotation = () => {
    const newAnnotation: Annotation = {
      id: `annotation-${Date.now()}`,
      text: 'New annotation',
      x: chartData && chartData.rows.length > 0 ? Math.floor(chartData.rows.length / 2) : 0,
      y: config.axis.yMax !== null ? config.axis.yMax : 50,
      visible: true,
    };
    updateConfig(prev => ({
      ...prev,
      annotations: [...(prev.annotations || []), newAnnotation],
    }));
  };

  const handleApplyPreset = (preset: BrandPreset) => {
    updateConfig(prev => applyPreset(prev, preset));
  };

  const handleConfigImport = (importedConfig: ChartConfig) => {
    updateConfig(importedConfig);
    // Optionally show success message
    alert('Config imported successfully!');
  };

  const handleUndoRedoChange = (newConfig: ChartConfig) => {
    setConfig(newConfig);
  };

  return (
    <main style={{ padding: '2rem', minHeight: '100vh', display: 'flex', flexDirection: 'column', maxWidth: '2000px', margin: '0 auto', color: '#111827', backgroundColor: '#ffffff' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: '#111827', marginBottom: '0.5rem' }}>Branded Graph Creator</h1>
        <p style={{ color: '#6b7280' }}>Branded Graph Creator - All Phases Complete</p>
      </div>

      {/* Chart Preview - On Top */}
      <div style={{ 
        width: '100%',
        marginBottom: '2rem',
        border: '1px solid #e5e7eb', 
        borderRadius: '8px', 
        padding: '1.5rem', 
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      }}>
        {/* Preview Header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '1rem',
          paddingBottom: '0.75rem',
          borderBottom: '1px solid #e5e7eb',
        }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#111827', marginBottom: '0.25rem' }}>
              Chart Preview
            </h2>
            <p style={{ fontSize: '12px', color: '#6b7280' }}>
              This preview matches what will be exported (16:9 aspect ratio)
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Accessibility Status */}
            <div style={{
              padding: '0.5rem 0.75rem',
              backgroundColor: accessibilityStatus.compliant ? '#f0fdf4' : '#fee2e2',
              border: `1px solid ${accessibilityStatus.compliant ? '#86efac' : '#fca5a5'}`,
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}>
              <span style={{ fontSize: '14px' }}>
                {accessibilityStatus.compliant ? '✓' : '⚠'}
              </span>
              <span style={{ 
                fontSize: '12px', 
                fontWeight: 500,
                color: accessibilityStatus.compliant ? '#166534' : '#dc2626',
              }}>
                {accessibilityStatus.compliant ? 'WCAG AA Compliant' : `${accessibilityStatus.errors.length} Issue${accessibilityStatus.errors.length !== 1 ? 's' : ''}`}
              </span>
            </div>
            <div style={{ 
              fontSize: '11px', 
              padding: '0.25rem 0.75rem', 
              backgroundColor: '#f3f4f6', 
              borderRadius: '12px',
              color: '#6b7280',
              fontWeight: 500,
            }}>
              {config.layout.width} × {config.layout.height}
            </div>
          </div>
        </div>

        {/* Chart Canvas Container */}
        <div style={{ 
          width: '100%', 
          minHeight: '600px',
          height: '600px',
          backgroundColor: '#f9fafb',
          borderRadius: '4px',
          border: '1px solid #e5e7eb',
          padding: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}>
          <ChartRenderer config={config} data={chartData || undefined} canvasRef={canvasRef} />
          
          {/* Helpful message if no data */}
          {!chartData && (
            <div style={{ 
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              color: '#6b7280',
              pointerEvents: 'none',
              zIndex: 1,
            }}>
              <p style={{ fontSize: '14px', fontWeight: 500, marginBottom: '0.5rem', color: '#111827' }}>
                No data yet
              </p>
              <p style={{ fontSize: '12px' }}>
                Paste your CSV data in the input field below to see your chart
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Controls - Below Preview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
            <DataInput onDataChange={handleDataChange} />
            <ChartTypeSelector value={config.type} onChange={handleChartTypeChange} />
          </div>
          <StylePanel 
            brand={config.brand} 
            series={config.series}
            onBrandChange={handleBrandChange}
            onSeriesColorChange={handleSeriesColorChange}
            onApplyPreset={handleApplyPreset}
          />
          <ConfigManager config={config} onConfigImport={handleConfigImport} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <LayoutPanel 
            layout={config.layout}
            axis={config.axis}
            onLayoutChange={handleLayoutChange}
            onAxisChange={handleAxisChange}
          />
          <AccessibilityWarnings warnings={accessibilityWarnings} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <InteractivityPanel
            series={config.series}
            annotations={config.annotations || []}
            onSeriesChange={handleSeriesChange}
            onAnnotationsChange={handleAnnotationsChange}
            onAddAnnotation={handleAddAnnotation}
          />
          <ExportControls config={config} data={chartData || undefined} canvasRef={canvasRef} />
          <UndoControls undoManager={undoManagerRef.current} onConfigChange={handleUndoRedoChange} />
        </div>
      </div>
    </main>
  );
}
