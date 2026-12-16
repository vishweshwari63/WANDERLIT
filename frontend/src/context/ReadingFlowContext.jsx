import { useCallback, useState } from 'react';
import { ReadingFlowContext } from './readingFlowContextInstance';

const BOOK_STORAGE_KEY = 'wanderlit.reading.selectedBook';
const AMBIENCE_STORAGE_KEY = 'wanderlit.reading.selectedAmbience';

function readStoredJson(key) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredJson(key, value) {
  if (typeof window === 'undefined') return;
  try {
    if (value == null) {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // ignore sessionStorage quota errors
  }
}

export function ReadingFlowProvider({ children }) {
  const [selectedBook, setSelectedBookState] = useState(() =>
    readStoredJson(BOOK_STORAGE_KEY)
  );
  const [selectedAmbience, setSelectedAmbienceState] = useState(() =>
    readStoredJson(AMBIENCE_STORAGE_KEY)
  );

  const selectBook = useCallback((book) => {
    setSelectedBookState(book || null);
    writeStoredJson(BOOK_STORAGE_KEY, book || null);
  }, []);

  const selectAmbience = useCallback((ambience) => {
    setSelectedAmbienceState(ambience || null);
    writeStoredJson(AMBIENCE_STORAGE_KEY, ambience || null);
  }, []);

  const clearReadingFlow = useCallback(() => {
    setSelectedBookState(null);
    setSelectedAmbienceState(null);
    writeStoredJson(BOOK_STORAGE_KEY, null);
    writeStoredJson(AMBIENCE_STORAGE_KEY, null);
  }, []);

  return (
    <ReadingFlowContext.Provider
      value={{
        selectedBook,
        selectedAmbience,
        selectBook,
        selectAmbience,
        clearReadingFlow,
      }}
    >
      {children}
    </ReadingFlowContext.Provider>
  );
}
