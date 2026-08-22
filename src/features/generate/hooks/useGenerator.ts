import { useCallback, useEffect, useReducer, useRef, useState } from 'react';

import { DEFAULT_ECC, EccLevel } from '@/lib/qr/ecc';
import { checkCapacity } from '@/lib/qr/capacity';
import { checkContrast } from '@/lib/qr/contrast';
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  savePreferences,
} from '@/persistence/preferences';

/**
 * Generator state (plan §4).
 *
 * The QR code is the output of the form state, not the result of an action:
 * there is no "Generate" button. Colour, size, error-correction and quiet-zone
 * changes apply on the same frame — they come from discrete controls where a
 * delay reads as lag. Only the free-text field is debounced (~120 ms), because
 * per-keystroke re-encoding of a long string is the one place a delay helps.
 */

export interface GeneratorState {
  content: string;
  foreground: string;
  background: string;
  size: number;
  ecc: EccLevel;
  quietZone: boolean;
}

type Action =
  | { type: 'setContent'; value: string }
  | { type: 'setForeground'; value: string }
  | { type: 'setBackground'; value: string }
  | { type: 'setSize'; value: number }
  | { type: 'setEcc'; value: EccLevel }
  | { type: 'setQuietZone'; value: boolean }
  | { type: 'hydrate'; value: GeneratorState };

export const SIZE_MIN = 256;
export const SIZE_MAX = 2048;

const INITIAL: GeneratorState = {
  content: '',
  foreground: DEFAULT_PREFERENCES.foreground,
  background: DEFAULT_PREFERENCES.background,
  size: DEFAULT_PREFERENCES.size,
  ecc: DEFAULT_ECC,
  quietZone: DEFAULT_PREFERENCES.quietZone,
};

function reducer(state: GeneratorState, action: Action): GeneratorState {
  switch (action.type) {
    case 'setContent':
      return { ...state, content: action.value };
    case 'setForeground':
      return { ...state, foreground: action.value };
    case 'setBackground':
      return { ...state, background: action.value };
    case 'setSize':
      return {
        ...state,
        size: Math.max(SIZE_MIN, Math.min(SIZE_MAX, Math.round(action.value))),
      };
    case 'setEcc':
      return { ...state, ecc: action.value };
    case 'setQuietZone':
      return { ...state, quietZone: action.value };
    case 'hydrate':
      return action.value;
    default:
      return state;
  }
}

const TEXT_DEBOUNCE_MS = 120;

export function useGenerator() {
  const [state, dispatch] = useReducer(reducer, INITIAL);

  // Debounced copy of the text content used for the actual encode, so that
  // typing a long URL does not re-encode on every keystroke.
  const [debouncedContent, setDebouncedContent] = useState(INITIAL.content);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setDebouncedContent(state.content);
    }, TEXT_DEBOUNCE_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [state.content]);

  // Restore persisted preferences on mount (content is never persisted).
  useEffect(() => {
    let active = true;
    loadPreferences().then((prefs) => {
      if (!active) return;
      dispatch({
        type: 'hydrate',
        value: {
          content: '',
          foreground: prefs.foreground,
          background: prefs.background,
          size: prefs.size,
          ecc: prefs.ecc,
          quietZone: prefs.quietZone,
        },
      });
      setDebouncedContent('');
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist option changes (not content) whenever they settle.
  useEffect(() => {
    savePreferences({
      foreground: state.foreground,
      background: state.background,
      size: state.size,
      ecc: state.ecc,
      quietZone: state.quietZone,
    });
  }, [state.foreground, state.background, state.size, state.ecc, state.quietZone]);

  const actions = {
    setContent: useCallback((value: string) => dispatch({ type: 'setContent', value }), []),
    setForeground: useCallback(
      (value: string) => dispatch({ type: 'setForeground', value }),
      [],
    ),
    setBackground: useCallback(
      (value: string) => dispatch({ type: 'setBackground', value }),
      [],
    ),
    setSize: useCallback((value: number) => dispatch({ type: 'setSize', value }), []),
    setEcc: useCallback((value: EccLevel) => dispatch({ type: 'setEcc', value }), []),
    setQuietZone: useCallback(
      (value: boolean) => dispatch({ type: 'setQuietZone', value }),
      [],
    ),
  };

  // Derived, on-the-same-frame feedback.
  const contrast = checkContrast(state.foreground, state.background);
  const capacity = checkCapacity(debouncedContent, state.ecc);

  return { state, debouncedContent, actions, contrast, capacity };
}
