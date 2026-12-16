import { useContext } from 'react';
import { ReadingFlowContext } from './readingFlowContextInstance';

export function useReadingFlow() {
  const ctx = useContext(ReadingFlowContext);
  if (!ctx) {
    throw new Error('useReadingFlow must be used inside ReadingFlowProvider.');
  }
  return ctx;
}
