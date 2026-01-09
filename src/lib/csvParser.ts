import { ParsedData, ParsedRow } from '@/types/data';

/**
 * Parses CSV or tab-delimited text into structured data.
 * Handles both comma-separated and tab-separated formats.
 */

export function detectDelimiter(text: string): string {
  // Count occurrences of common delimiters in first few lines
  const lines = text.split('\n').slice(0, 5).filter(line => line.trim());
  if (lines.length === 0) return ',';

  let commaCount = 0;
  let tabCount = 0;
  let semicolonCount = 0;

  lines.forEach(line => {
    commaCount += (line.match(/,/g) || []).length;
    tabCount += (line.match(/\t/g) || []).length;
    semicolonCount += (line.match(/;/g) || []).length;
  });

  // Prefer tab if it's present, then comma, then semicolon
  if (tabCount > commaCount && tabCount > semicolonCount) {
    return '\t';
  }
  if (semicolonCount > commaCount) {
    return ';';
  }
  return ',';
}

export function parseCSV(text: string): ParsedData {
  const trimmedText = text.trim();
  if (!trimmedText) {
    return {
      headers: [],
      rows: [],
      rawText: trimmedText,
    };
  }

  const delimiter = detectDelimiter(trimmedText);
  const lines = trimmedText.split('\n').map(line => line.trim()).filter(line => line.length > 0);

  if (lines.length === 0) {
    return {
      headers: [],
      rows: [],
      rawText: trimmedText,
    };
  }

  // First line is headers
  const headers = lines[0]
    .split(delimiter)
    .map(h => h.trim().replace(/^["']|["']$/g, '')); // Remove quotes

  // Parse remaining rows
  const rows: ParsedRow[] = lines.slice(1).map((line, index) => {
    // Handle quoted fields that may contain delimiters
    const raw = parseLine(line, delimiter);
    const values = raw.map(val => {
      const trimmed = val.trim().replace(/^["']|["']$/g, '');
      // Try to parse as number
      const num = parseFloat(trimmed);
      if (!isNaN(num) && isFinite(num) && trimmed !== '') {
        return num;
      }
      return trimmed;
    });
    return { values, raw };
  });

  return {
    headers,
    rows,
    rawText: trimmedText,
  };
}

/**
 * Parses a line handling quoted fields that may contain delimiters.
 */
function parseLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  let quoteChar = '';

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if ((char === '"' || char === "'") && !inQuotes) {
      inQuotes = true;
      quoteChar = char;
    } else if (char === quoteChar && inQuotes) {
      if (nextChar === quoteChar) {
        // Escaped quote
        current += char;
        i++; // Skip next quote
      } else if (nextChar === delimiter || nextChar === undefined || nextChar === '\n' || nextChar === '\r') {
        // End of quoted field
        inQuotes = false;
        quoteChar = '';
      } else {
        current += char;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

/**
 * Detects which columns are numeric vs label columns.
 */
export function detectColumnTypes(headers: string[], rows: ParsedRow[]): {
  numericColumns: number[];
  labelColumns: number[];
} {
  const numericColumns: number[] = [];
  const labelColumns: number[] = [];

  if (rows.length === 0) {
    return { numericColumns, labelColumns };
  }

  // Check each column
  for (let colIndex = 0; colIndex < headers.length; colIndex++) {
    let numericCount = 0;
    let totalCount = 0;

    // Sample first 10 rows or all rows if less
    const sampleSize = Math.min(10, rows.length);
    for (let rowIndex = 0; rowIndex < sampleSize; rowIndex++) {
      const value = rows[rowIndex].values[colIndex];
      if (value !== undefined && value !== null && value !== '') {
        totalCount++;
        if (typeof value === 'number') {
          numericCount++;
        }
      }
    }

    // If majority are numeric, consider it numeric
    if (totalCount > 0 && numericCount / totalCount >= 0.7) {
      numericColumns.push(colIndex);
    } else {
      labelColumns.push(colIndex);
    }
  }

  return { numericColumns, labelColumns };
}
