/**
 * Annotation type definitions.
 */

export interface Annotation {
  id: string;
  text: string;
  x: number; // Data point index or X value
  y: number; // Y value
  seriesId?: string; // Optional: attach to specific series
  visible: boolean;
  position?: 'top' | 'bottom' | 'left' | 'right';
}
