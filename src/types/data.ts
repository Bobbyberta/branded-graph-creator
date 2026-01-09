/**
 * Data structure types for parsed and validated chart data.
 */

export interface ParsedRow {
  values: (string | number)[];
  raw: string[];
}

export interface ParsedData {
  headers: string[];
  rows: ParsedRow[];
  rawText: string;
}

export interface ValidationError {
  type: 'missing_quarter' | 'non_numeric' | 'inconsistent_rows' | 'no_data' | 'no_headers';
  message: string;
  row?: number;
  column?: number;
  value?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

export interface ChartData {
  headers: string[];
  rows: (string | number)[][];
  numericColumns: number[];
  labelColumns: number[];
}
