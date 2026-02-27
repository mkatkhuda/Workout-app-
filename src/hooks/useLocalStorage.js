import { useState, useCallback } from 'react';
import { getItem, setItem } from '../utils/storage';

/**
 * useState that persists to localStorage automatically.
 * Works exactly like useState — returns [value, setter].
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    return getItem(key, initialValue);
  });

  const setValue = useCallback(
    (value) => {
      setStoredValue((prev) => {
        const next = typeof value === 'function' ? value(prev) : value;
        setItem(key, next);
        return next;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}
