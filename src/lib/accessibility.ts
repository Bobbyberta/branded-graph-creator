/**
 * Accessibility utilities for color contrast checking and color-blind safety.
 */

export interface ContrastResult {
  ratio: number;
  level: 'AAA' | 'AA' | 'AA-Large' | 'Fail';
  pass: boolean;
}

export interface AccessibilityWarning {
  type: 'contrast' | 'color-blind';
  severity: 'error' | 'warning';
  message: string;
  element?: string;
  contrastRatio?: number;
  requiredRatio?: number;
  currentLevel?: string;
}

export interface AccessibilityStatus {
  compliant: boolean;
  warnings: AccessibilityWarning[];
  errors: AccessibilityWarning[];
}

/**
 * Converts hex color to RGB.
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

/**
 * Calculates relative luminance according to WCAG.
 */
function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((val) => {
    val = val / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Determines if text qualifies as "large text" for WCAG purposes.
 * Large text is: ≥ 18pt OR ≥ 14pt and bold (≥ 600 weight)
 */
export function isLargeText(fontSize: number, fontWeight: string | number): boolean {
  const sizePt = fontSize * 0.75; // Convert px to pt (approximate: 1px ≈ 0.75pt)
  const weight = typeof fontWeight === 'string' ? parseInt(fontWeight) : fontWeight;
  return sizePt >= 18 || (sizePt >= 14 && weight >= 600);
}

/**
 * Calculates contrast ratio between two colors.
 */
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  if (!rgb1 || !rgb2) return 1;

  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Checks contrast ratio and returns WCAG compliance level.
 */
export function checkContrast(
  foreground: string,
  background: string,
  isLargeText: boolean = false
): ContrastResult {
  const ratio = getContrastRatio(foreground, background);

  let level: 'AAA' | 'AA' | 'AA-Large' | 'Fail';
  let pass: boolean;

  if (isLargeText) {
    // Large text: AA requires 3:1, AAA requires 4.5:1
    if (ratio >= 4.5) {
      level = 'AAA';
      pass = true;
    } else if (ratio >= 3) {
      level = 'AA-Large';
      pass = true;
    } else {
      level = 'Fail';
      pass = false;
    }
  } else {
    // Normal text: AA requires 4.5:1, AAA requires 7:1
    if (ratio >= 7) {
      level = 'AAA';
      pass = true;
    } else if (ratio >= 4.5) {
      level = 'AA';
      pass = true;
    } else {
      level = 'Fail';
      pass = false;
    }
  }

  return { ratio, level, pass };
}

/**
 * Checks all text elements for WCAG AA compliance.
 */
function checkAllTextElements(config: {
  brand: {
    textColor: string;
    backgroundColor: string;
    titleSize: number;
    axisLabelSize: number;
    legendSize: number;
    fontWeight: string | number;
  };
  layout: {
    title: string;
    subtitle: string;
    footnote: string;
  };
}): AccessibilityWarning[] {
  const warnings: AccessibilityWarning[] = [];
  const bg = config.brand.backgroundColor === 'transparent' ? '#ffffff' : config.brand.backgroundColor;
  const textColor = config.brand.textColor;

  // Check title (large text - 3:1 minimum for AA)
  if (config.layout.title) {
    const isLarge = isLargeText(config.brand.titleSize, config.brand.fontWeight);
    const contrast = checkContrast(textColor, bg, isLarge);
    const requiredRatio = isLarge ? 3 : 4.5;
    
    if (!contrast.pass) {
      warnings.push({
        type: 'contrast',
        severity: 'error',
        message: `Title text contrast ratio is ${contrast.ratio.toFixed(2)}:1. Minimum required: ${requiredRatio}:1 for WCAG AA compliance (${isLarge ? 'large text' : 'normal text'}).`,
        element: 'title',
        contrastRatio: contrast.ratio,
        requiredRatio,
        currentLevel: contrast.level,
      });
    }
  }

  // Check subtitle (normal text - 4.5:1 minimum for AA)
  if (config.layout.subtitle) {
    const isLarge = isLargeText(config.brand.axisLabelSize, config.brand.fontWeight);
    const contrast = checkContrast(textColor, bg, isLarge);
    const requiredRatio = isLarge ? 3 : 4.5;
    
    if (!contrast.pass) {
      warnings.push({
        type: 'contrast',
        severity: 'error',
        message: `Subtitle text contrast ratio is ${contrast.ratio.toFixed(2)}:1. Minimum required: ${requiredRatio}:1 for WCAG AA compliance (${isLarge ? 'large text' : 'normal text'}).`,
        element: 'subtitle',
        contrastRatio: contrast.ratio,
        requiredRatio,
        currentLevel: contrast.level,
      });
    }
  }

  // Check axis labels (normal text - 4.5:1 minimum for AA)
  const isAxisLabelLarge = isLargeText(config.brand.axisLabelSize, config.brand.fontWeight);
  const axisLabelContrast = checkContrast(textColor, bg, isAxisLabelLarge);
  const axisLabelRequiredRatio = isAxisLabelLarge ? 3 : 4.5;
  
  if (!axisLabelContrast.pass) {
    warnings.push({
      type: 'contrast',
      severity: 'error',
      message: `Axis label text contrast ratio is ${axisLabelContrast.ratio.toFixed(2)}:1. Minimum required: ${axisLabelRequiredRatio}:1 for WCAG AA compliance (${isAxisLabelLarge ? 'large text' : 'normal text'}).`,
      element: 'axis-labels',
      contrastRatio: axisLabelContrast.ratio,
      requiredRatio: axisLabelRequiredRatio,
      currentLevel: axisLabelContrast.level,
    });
  }

  // Check legend text (normal text - 4.5:1 minimum for AA)
  const isLegendLarge = isLargeText(config.brand.legendSize, config.brand.fontWeight);
  const legendContrast = checkContrast(textColor, bg, isLegendLarge);
  const legendRequiredRatio = isLegendLarge ? 3 : 4.5;
  
  if (!legendContrast.pass) {
    warnings.push({
      type: 'contrast',
      severity: 'error',
      message: `Legend text contrast ratio is ${legendContrast.ratio.toFixed(2)}:1. Minimum required: ${legendRequiredRatio}:1 for WCAG AA compliance (${isLegendLarge ? 'large text' : 'normal text'}).`,
      element: 'legend',
      contrastRatio: legendContrast.ratio,
      requiredRatio: legendRequiredRatio,
      currentLevel: legendContrast.level,
    });
  }

  // Check footnote (normal text - 4.5:1 minimum for AA)
  if (config.layout.footnote) {
    const footnoteSize = config.brand.axisLabelSize * 0.9;
    const isLarge = isLargeText(footnoteSize, config.brand.fontWeight);
    const contrast = checkContrast(textColor, bg, isLarge);
    const requiredRatio = isLarge ? 3 : 4.5;
    
    if (!contrast.pass) {
      warnings.push({
        type: 'contrast',
        severity: 'error',
        message: `Footnote text contrast ratio is ${contrast.ratio.toFixed(2)}:1. Minimum required: ${requiredRatio}:1 for WCAG AA compliance (${isLarge ? 'large text' : 'normal text'}).`,
        element: 'footnote',
        contrastRatio: contrast.ratio,
        requiredRatio,
        currentLevel: contrast.level,
      });
    }
  }

  return warnings;
}

/**
 * Checks visual elements (non-text) for WCAG AA compliance.
 * Non-text content requires 3:1 contrast minimum.
 */
function checkVisualElements(config: {
  brand: {
    axisColor: string;
    gridlineColor: string;
    backgroundColor: string;
    seriesColors: string[];
  };
}): AccessibilityWarning[] {
  const warnings: AccessibilityWarning[] = [];
  const bg = config.brand.backgroundColor === 'transparent' ? '#ffffff' : config.brand.backgroundColor;

  // Check axis color contrast (non-text content - 3:1 minimum)
  const axisContrast = checkContrast(config.brand.axisColor, bg, false);
  if (axisContrast.ratio < 3) {
    warnings.push({
      type: 'contrast',
      severity: 'error',
      message: `Axis color contrast ratio is ${axisContrast.ratio.toFixed(2)}:1. Minimum required: 3:1 for WCAG AA compliance (non-text content).`,
      element: 'axis',
      contrastRatio: axisContrast.ratio,
      requiredRatio: 3,
      currentLevel: axisContrast.level,
    });
  } else if (axisContrast.ratio < 4.5) {
    warnings.push({
      type: 'contrast',
      severity: 'warning',
      message: `Axis color contrast ratio is ${axisContrast.ratio.toFixed(2)}:1. Consider increasing to 4.5:1 for better visibility.`,
      element: 'axis',
      contrastRatio: axisContrast.ratio,
      requiredRatio: 3,
      currentLevel: axisContrast.level,
    });
  }

  // Check gridline color contrast (non-text content - 3:1 minimum)
  const gridlineContrast = checkContrast(config.brand.gridlineColor, bg, false);
  if (gridlineContrast.ratio < 3) {
    warnings.push({
      type: 'contrast',
      severity: 'error',
      message: `Gridline color contrast ratio is ${gridlineContrast.ratio.toFixed(2)}:1. Minimum required: 3:1 for WCAG AA compliance (non-text content).`,
      element: 'gridlines',
      contrastRatio: gridlineContrast.ratio,
      requiredRatio: 3,
      currentLevel: gridlineContrast.level,
    });
  }

  // Check series colors against background (for visibility)
  config.brand.seriesColors.forEach((color, index) => {
    const seriesContrast = checkContrast(color, bg, false);
    if (seriesContrast.ratio < 3) {
      warnings.push({
        type: 'contrast',
        severity: 'error',
        message: `Series ${index + 1} color contrast ratio is ${seriesContrast.ratio.toFixed(2)}:1. Minimum required: 3:1 for WCAG AA compliance.`,
        element: `series-${index + 1}`,
        contrastRatio: seriesContrast.ratio,
        requiredRatio: 3,
        currentLevel: seriesContrast.level,
      });
    }
  });

  // Check series colors for color-blind safety
  const seriesLuminances = config.brand.seriesColors.map(color => {
    const rgb = hexToRgb(color);
    return rgb ? getLuminance(rgb.r, rgb.g, rgb.b) : 0;
  });

  // Check if series colors are distinguishable
  for (let i = 0; i < seriesLuminances.length; i++) {
    for (let j = i + 1; j < seriesLuminances.length; j++) {
      const diff = Math.abs(seriesLuminances[i] - seriesLuminances[j]);
      if (diff < 0.1) {
        warnings.push({
          type: 'color-blind',
          severity: 'warning',
          message: `Series colors ${i + 1} and ${j + 1} may be difficult to distinguish for color-blind users. Consider using different brightness levels or patterns.`,
          element: `series-${i + 1}-${j + 1}`,
        });
      }
    }
  }

  return warnings;
}

/**
 * Checks all color combinations in a chart config for accessibility issues.
 */
export function checkChartAccessibility(config: {
  brand: {
    textColor: string;
    axisColor: string;
    gridlineColor: string;
    backgroundColor: string;
    seriesColors: string[];
    titleSize: number;
    axisLabelSize: number;
    legendSize: number;
    fontWeight: string | number;
  };
  layout: {
    title: string;
    subtitle: string;
    footnote: string;
  };
}, enforceAA: boolean = false): AccessibilityWarning[] {
  const warnings: AccessibilityWarning[] = [];

  // Check all text elements
  const textWarnings = checkAllTextElements(config);
  warnings.push(...textWarnings);

  // Check visual elements
  const visualWarnings = checkVisualElements(config);
  warnings.push(...visualWarnings);

  // If enforcing AA, upgrade all failures to errors
  if (enforceAA) {
    warnings.forEach(warning => {
      // Check if contrast ratio is below required threshold
      if (warning.contrastRatio && warning.requiredRatio && warning.contrastRatio < warning.requiredRatio) {
        if (warning.severity === 'warning') {
          warning.severity = 'error';
        }
      }
    });
  }

  return warnings;
}

/**
 * Gets overall accessibility status.
 */
export function getAccessibilityStatus(warnings: AccessibilityWarning[]): AccessibilityStatus {
  const errors = warnings.filter(w => w.severity === 'error');
  const warningMessages = warnings.filter(w => w.severity === 'warning');
  
  return {
    compliant: errors.length === 0,
    warnings: warningMessages,
    errors,
  };
}

/**
 * Suggests color-blind safe palette alternatives.
 */
export function suggestColorBlindSafePalette(): string[] {
  // Color-blind safe palette with good contrast
  return [
    '#0066CC', // Blue
    '#DC3912', // Red
    '#FF9900', // Orange
    '#109618', // Green
    '#990099', // Purple
    '#0099C6', // Cyan
  ];
}
