'use client';

import { useState } from 'react';
import { parseCSV } from '@/lib/csvParser';
import { validateData, toChartData } from '@/lib/dataValidator';
import { ChartData, ValidationResult } from '@/types/data';

interface DataInputProps {
  onDataChange: (data: ChartData | null, validation: ValidationResult) => void;
}

/**
 * Component for pasting CSV/tab-delimited data.
 * Provides validation feedback and error messages.
 */
export function DataInput({ onDataChange }: DataInputProps) {
  const [inputText, setInputText] = useState('');
  const [validation, setValidation] = useState<ValidationResult | null>(null);

  const handleInputChange = (text: string) => {
    setInputText(text);

    if (!text.trim()) {
      setValidation(null);
      onDataChange(null, { isValid: false, errors: [], warnings: [] });
      return;
    }

    // Parse the data
    const parsed = parseCSV(text);
    const validationResult = validateData(parsed);

    setValidation(validationResult);

    // Convert to ChartData if valid
    if (validationResult.isValid) {
      const chartData = toChartData(parsed);
      onDataChange(chartData, validationResult);
    } else {
      onDataChange(null, validationResult);
    }
  };

  return (
    <div style={{ marginBottom: '2rem', color: '#111827' }}>
      <label htmlFor="data-input" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#111827' }}>
        Paste CSV or Tab-Delimited Data
      </label>
      <textarea
        id="data-input"
        value={inputText}
        onChange={(e) => handleInputChange(e.target.value)}
        placeholder="Paste your data here...&#10;Example:&#10;Quarter,Series1,Series2&#10;Q1,10,20&#10;Q2,15,25&#10;Q3,20,30&#10;Q4,25,35"
        style={{
          width: '100%',
          minHeight: '200px',
          padding: '0.75rem',
          border: '1px solid #d1d5db',
          borderRadius: '0.375rem',
          fontFamily: 'monospace',
          fontSize: '14px',
          resize: 'vertical',
        }}
      />

      {validation && (
        <div style={{ marginTop: '1rem' }}>
          {validation.errors.length > 0 && (
            <div style={{ marginBottom: '0.5rem' }}>
              <strong style={{ color: '#dc2626' }}>Errors:</strong>
              <ul style={{ marginTop: '0.25rem', paddingLeft: '1.5rem', color: '#dc2626' }}>
                {validation.errors.map((error, index) => (
                  <li key={index}>{error.message}</li>
                ))}
              </ul>
            </div>
          )}

          {validation.warnings.length > 0 && (
            <div style={{ marginBottom: '0.5rem' }}>
              <strong style={{ color: '#d97706' }}>Warnings:</strong>
              <ul style={{ marginTop: '0.25rem', paddingLeft: '1.5rem', color: '#d97706' }}>
                {validation.warnings.map((warning, index) => (
                  <li key={index}>{warning.message}</li>
                ))}
              </ul>
            </div>
          )}

          {validation.isValid && validation.errors.length === 0 && (
            <div style={{ color: '#059669', fontWeight: 500 }}>
              ✓ Data is valid and ready to use
            </div>
          )}
        </div>
      )}
    </div>
  );
}
