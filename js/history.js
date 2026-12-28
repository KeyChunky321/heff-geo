// Rückgängig und Wiederholen. Eine Änderung ist { before, after, … }; was darin steht, entscheidet die Seite.
// createHistory() liefert einen eigenen Verlauf (zum Beispiel für die eigenen Netzdiagramme); die einzelnen
// Funktionen unten bedienen den gemeinsamen Verlauf des Standardmodells.

const MAX_HISTORY = 100;

export function createHistory(max = MAX_HISTORY) {

    const undoStack = [];
    const redoStack = [];

    return {

        recordChange(change) {

            if (change.before === change.after) return;

            undoStack.push({ ...change });

            if (undoStack.length > max) undoStack.shift();

            redoStack.length = 0;
        },

        undo() {

            if (!undoStack.length) return null;

            const change = undoStack.pop();

            redoStack.push(change);

            return change;
        },

        redo() {

            if (!redoStack.length) return null;

            const change = redoStack.pop();

            undoStack.push(change);

            return change;
        },

        canUndo: () => undoStack.length > 0,
        canRedo: () => redoStack.length > 0,

        clear() {
            undoStack.length = 0;
            redoStack.length = 0;
        }
    };
}

const shared = createHistory();

export const recordChange = change => shared.recordChange(change);
export const undo = () => shared.undo();
export const redo = () => shared.redo();
export const canUndo = () => shared.canUndo();
export const canRedo = () => shared.canRedo();
export const clearHistory = () => shared.clear();
