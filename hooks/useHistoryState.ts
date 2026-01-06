
import { useState, useCallback, useEffect, useRef } from 'react';

export const useHistoryState = <T>(initialState: T) => {
    const [history, setHistory] = useState<T[]>([initialState]);
    const [currentIndex, setCurrentIndex] = useState(0);

    const currentState = history[currentIndex];

    // Use ref to always access the latest state in callbacks
    // This fixes race conditions when multiple setState calls happen in sequence
    const historyRef = useRef(history);
    const currentIndexRef = useRef(currentIndex);

    // Keep refs in sync
    useEffect(() => {
        historyRef.current = history;
        currentIndexRef.current = currentIndex;
    }, [history, currentIndex]);

    const setState = useCallback((newState: T | ((prevState: T) => T), replace = false) => {
        // Use refs to get the LATEST state, not stale closure state
        const latestHistory = historyRef.current;
        const latestIndex = currentIndexRef.current;
        const latestState = latestHistory[latestIndex];

        const newPresent = newState instanceof Function ? newState(latestState) : newState;

        if (newPresent === latestState && !replace) {
            return;
        }

        if (replace) {
            setHistory([newPresent]);
            setCurrentIndex(0);
            historyRef.current = [newPresent];
            currentIndexRef.current = 0;
            return;
        }

        const newHistory = latestHistory.slice(0, latestIndex + 1);
        newHistory.push(newPresent);

        setHistory(newHistory);
        setCurrentIndex(newHistory.length - 1);

        // Also update refs immediately for the next call in sequence
        historyRef.current = newHistory;
        currentIndexRef.current = newHistory.length - 1;
    }, []);

    const undo = useCallback(() => {
        if (currentIndex > 0) {
            setCurrentIndex(prevIndex => prevIndex - 1);
        }
    }, [currentIndex]);

    const redo = useCallback(() => {
        if (currentIndex < history.length - 1) {
            setCurrentIndex(prevIndex => prevIndex + 1);
        }
    }, [currentIndex, history.length]);

    const canUndo = currentIndex > 0;
    const canRedo = currentIndex < history.length - 1;

    // Keyboard shortcuts for Undo (Ctrl+Z) and Redo (Ctrl+Y)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Don't trigger shortcuts when typing in input/textarea
            const target = e.target as HTMLElement;
            const isInputField = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

            if (isInputField) return;

            // Ctrl+Z for Undo
            if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                if (currentIndex > 0) {
                    setCurrentIndex(prevIndex => prevIndex - 1);
                }
            }

            // Ctrl+Y for Redo (or Ctrl+Shift+Z on Mac)
            if ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'z')) {
                e.preventDefault();
                if (currentIndex < history.length - 1) {
                    setCurrentIndex(prevIndex => prevIndex + 1);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, history.length]);

    return [currentState, setState, undo, redo, canUndo, canRedo] as const;
};
