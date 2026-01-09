import { ParsedData, ValidationResult, ValidationError, ChartData } from '@/types/data';
import { detectColumnTypes } from './csvParser';

/**
 * Validates parsed CSV data and produces human-readable error messages.
 * Never fails silently - always returns validation result with errors/warnings.
 */

export function validateData(parsed: ParsedData): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  // Check for empty data
  if (!parsed.rawText || parsed.rawText.trim().length === 0) {
    errors.push({
      type: 'no_data',
      message: 'No data provided. Please paste CSV or tab-delimited data.',
    });
    return { isValid: false, errors, warnings };
  }

  // Check for headers
  if (!parsed.headers || parsed.headers.length === 0) {
    errors.push({
      type: 'no_headers',
      message: 'No headers found. The first row should contain column names.',
    });
    return { isValid: false, errors, warnings };
  }

  // Check for rows
  if (parsed.rows.length === 0) {
    errors.push({
      type: 'no_data',
      message: 'No data rows found. Please provide at least one row of data.',
    });
    return { isValid: false, errors, warnings };
  }

  // Detect column types
  const { numericColumns, labelColumns } = detectColumnTypes(parsed.headers, parsed.rows);

  if (numericColumns.length === 0) {
    errors.push({
      type: 'non_numeric',
      message: 'No numeric columns detected. Charts require at least one numeric column.',
    });
  }

  // Check for inconsistent row lengths
  const expectedLength = parsed.headers.length;
  parsed.rows.forEach((row, index) => {
    if (row.values.length !== expectedLength) {
      errors.push({
        type: 'inconsistent_rows',
        message: `Row ${index + 2} has ${row.values.length} columns, but expected ${expectedLength} columns.`,
        row: index + 2,
      });
    }
  });

  // Check for missing values in numeric columns
  numericColumns.forEach(colIndex => {
    parsed.rows.forEach((row, rowIndex) => {
      const value = row.values[colIndex];
      if (value === undefined || value === null || value === '') {
        warnings.push({
          type: 'non_numeric',
          message: `Missing value in ${parsed.headers[colIndex]} at row ${rowIndex + 2}.`,
          row: rowIndex + 2,
          column: colIndex,
        });
      } else if (typeof value !== 'number' || isNaN(value) || !isFinite(value)) {
        errors.push({
          type: 'non_numeric',
          message: `Non-numeric value "${value}" in ${parsed.headers[colIndex]} at row ${rowIndex + 2}.`,
          row: rowIndex + 2,
          column: colIndex,
          value: String(value),
        });
      }
    });
  });

  // Check for quarterly data patterns (common use case)
  // Look for columns that might be quarters (Q1, Q2, Q3, Q4 patterns)
  const quarterPattern = /^Q[1-4]|^[0-9]{4}-Q[1-4]|^[0-9]{4} Q[1-4]/i;
  const hasQuarterLabels = labelColumns.some(colIndex => {
    return parsed.headers[colIndex] && quarterPattern.test(parsed.headers[colIndex]);
  });

  if (!hasQuarterLabels && labelColumns.length > 0) {
    // Check if first label column has quarter-like values
    const firstLabelCol = labelColumns[0];
    const quarterCount = parsed.rows.filter(row => {
      const val = String(row.values[firstLabelCol] || '');
      return quarterPattern.test(val);
    }).length;

    if (quarterCount > 0 && quarterCount < parsed.rows.length) {
      warnings.push({
        type: 'missing_quarter',
        message: `Some rows appear to be missing quarter labels. Found ${quarterCount} quarter labels out of ${parsed.rows.length} rows.`,
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Converts validated parsed data into ChartData format.
 * Assumes data has been validated.
 */
export function toChartData(parsed: ParsedData): ChartData {
  const { numericColumns, labelColumns } = detectColumnTypes(parsed.headers, parsed.rows);

  return {
    headers: parsed.headers,
    rows: parsed.rows.map(row => row.values),
    numericColumns,
    labelColumns,
  };
}
