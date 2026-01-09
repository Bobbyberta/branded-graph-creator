'use client';

import { AccessibilityWarning, getAccessibilityStatus } from '@/lib/accessibility';

interface AccessibilityWarningsProps {
  warnings: AccessibilityWarning[];
}

/**
 * Component for displaying accessibility warnings with per-element breakdown.
 */
export function AccessibilityWarnings({ warnings }: AccessibilityWarningsProps) {
  const status = getAccessibilityStatus(warnings);
  const errors = status.errors;
  const warningMessages = status.warnings;

  // Group warnings by element type
  const groupedByElement: Record<string, AccessibilityWarning[]> = {};
  warnings.forEach(warning => {
    const element = warning.element || 'other';
    if (!groupedByElement[element]) {
      groupedByElement[element] = [];
    }
    groupedByElement[element].push(warning);
  });

  const elementLabels: Record<string, string> = {
    'title': 'Title',
    'subtitle': 'Subtitle',
    'axis-labels': 'Axis Labels',
    'legend': 'Legend',
    'footnote': 'Footnote',
    'axis': 'Axis Lines',
    'gridlines': 'Gridlines',
    'text': 'Text',
  };

  if (warnings.length === 0) {
    return (
      <div style={{ 
        padding: '1rem', 
        backgroundColor: '#f0fdf4', 
        borderRadius: '8px', 
        border: '1px solid #86efac',
        fontSize: '14px',
        color: '#166534',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '18px' }}>✓</span>
          <div>
            <div style={{ fontWeight: 600 }}>WCAG AA Compliant</div>
            <div style={{ fontSize: '12px', marginTop: '0.25rem' }}>All text and visual elements meet accessibility standards</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Accessibility</h3>
        <div style={{ 
          padding: '0.25rem 0.75rem', 
          backgroundColor: status.compliant ? '#f0fdf4' : '#fee2e2',
          color: status.compliant ? '#166534' : '#dc2626',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: 600,
        }}>
          {status.compliant ? 'Compliant' : `${errors.length} Issue${errors.length !== 1 ? 's' : ''}`}
        </div>
      </div>

      {errors.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#fee2e2', 
            borderRadius: '8px', 
            border: '1px solid #fca5a5',
          }}>
            <div style={{ fontWeight: 600, color: '#dc2626', marginBottom: '0.75rem', fontSize: '14px' }}>
              WCAG AA Failures ({errors.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {Object.entries(groupedByElement).filter(([_, ws]) => ws.some(w => w.severity === 'error')).map(([element, elementWarnings]) => {
                const elementErrors = elementWarnings.filter(w => w.severity === 'error');
                if (elementErrors.length === 0) return null;
                
                return (
                  <div key={element} style={{ paddingLeft: '0.5rem', borderLeft: '3px solid #dc2626' }}>
                    <div style={{ fontWeight: 500, color: '#991b1b', marginBottom: '0.25rem', fontSize: '13px' }}>
                      {elementLabels[element] || element}
                    </div>
                    {elementErrors.map((error, index) => (
                      <div key={index} style={{ fontSize: '12px', color: '#991b1b', marginBottom: '0.25rem', marginLeft: '0.5rem' }}>
                        • {error.message}
                        {error.contrastRatio && error.requiredRatio && (
                          <span style={{ opacity: 0.8, marginLeft: '0.5rem' }}>
                            ({error.contrastRatio.toFixed(2)}:1 / required: {error.requiredRatio}:1)
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {warningMessages.length > 0 && (
        <div>
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#fef3c7', 
            borderRadius: '8px', 
            border: '1px solid #fcd34d',
          }}>
            <div style={{ fontWeight: 600, color: '#92400e', marginBottom: '0.75rem', fontSize: '14px' }}>
              Warnings ({warningMessages.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {warningMessages.map((warning, index) => (
                <div key={index} style={{ fontSize: '12px', color: '#78350f' }}>
                  • {warning.message}
                  {warning.contrastRatio && warning.requiredRatio && (
                    <span style={{ opacity: 0.8, marginLeft: '0.5rem' }}>
                      ({warning.contrastRatio.toFixed(2)}:1 / recommended: {warning.requiredRatio}:1)
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
