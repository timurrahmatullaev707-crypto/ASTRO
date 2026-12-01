import { useEffect, useRef } from 'react';

class KeyboardState {
  down = new Set<string>();
  onPress?: (code: string) => void;
  private listening = false;

  private isTyping(target: EventTarget | null): boolean {
    const element = target as HTMLElement | null;
    if (!element) return false;
    return ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName) || element.isContentEditable;
  }

  init() {
    if (this.listening) return;
    this.listening = true;
    window.addEventListener('keydown', (event) => {
      if (this.isTyping(event.target)) return;
      if (!this.down.has(event.code)) this.onPress?.(event.code);
      this.down.add(event.code);
    });
    window.addEventListener('keyup', (event) => this.down.delete(event.code));
    window.addEventListener('blur', () => this.down.clear());
  }

  has(...codes: string[]) {
    return codes.some((code) => this.down.has(code));
  }

  clear() {
    this.down.clear();
  }
}

export const keyboard = new KeyboardState();

/** Enables game-style key handling only while a simulation route is mounted. */
export function useGameKeys(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const codes = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
    const prevent = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (codes.has(event.code)) event.preventDefault();
    };
    window.addEventListener('keydown', prevent);
    return () => window.removeEventListener('keydown', prevent);
  }, [enabled]);
}

export function useKeyPress(code: string, callback: () => void, enabled = true) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;
  useEffect(() => {
    if (!enabled) return;
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.code === code && !event.repeat) {
        event.preventDefault();
        callbackRef.current();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [code, enabled]);
}
