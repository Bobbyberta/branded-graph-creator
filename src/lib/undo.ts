import { ChartConfig } from '@/types/config';

/**
 * Undo/redo state management.
 * Maintains a history stack of chart configurations.
 */

export interface HistoryState {
  config: ChartConfig;
  timestamp: number;
}

export class UndoManager {
  private history: HistoryState[] = [];
  private currentIndex: number = -1;
  private maxHistorySize: number = 50;

  /**
   * Adds a new state to the history.
   */
  push(config: ChartConfig): void {
    // Remove any states after current index (when undoing and then making new changes)
    this.history = this.history.slice(0, this.currentIndex + 1);

    // Add new state
    this.history.push({
      config: JSON.parse(JSON.stringify(config)), // Deep clone
      timestamp: Date.now(),
    });

    // Limit history size
    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
    } else {
      this.currentIndex++;
    }
  }

  /**
   * Undo: returns previous state if available.
   */
  undo(): ChartConfig | null {
    if (this.currentIndex <= 0) {
      return null;
    }
    this.currentIndex--;
    return JSON.parse(JSON.stringify(this.history[this.currentIndex].config));
  }

  /**
   * Redo: returns next state if available.
   */
  redo(): ChartConfig | null {
    if (this.currentIndex >= this.history.length - 1) {
      return null;
    }
    this.currentIndex++;
    return JSON.parse(JSON.stringify(this.history[this.currentIndex].config));
  }

  /**
   * Checks if undo is available.
   */
  canUndo(): boolean {
    return this.currentIndex > 0;
  }

  /**
   * Checks if redo is available.
   */
  canRedo(): boolean {
    return this.currentIndex < this.history.length - 1;
  }

  /**
   * Resets history.
   */
  reset(): void {
    this.history = [];
    this.currentIndex = -1;
  }

  /**
   * Gets current state.
   */
  getCurrent(): ChartConfig | null {
    if (this.currentIndex < 0 || this.currentIndex >= this.history.length) {
      return null;
    }
    return JSON.parse(JSON.stringify(this.history[this.currentIndex].config));
  }
}
