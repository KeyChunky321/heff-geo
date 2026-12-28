
const MAX_HISTORY = 100;

const undoStack = [];
const redoStack = [];

export function recordChange(change) {

    if (change.before === change.after) {
        return;
    }

    undoStack.push({ ...change });

    if (undoStack.length > MAX_HISTORY) {
        undoStack.shift();
    }

    redoStack.length = 0;
}

export function undo() {

    if (!canUndo()) return null;

    const change = undoStack.pop();

    redoStack.push(change);

    return change;
}

export function redo() {

    if (!canRedo()) return null;

    const change = redoStack.pop();

    undoStack.push(change);

    return change;
}

export function canUndo() {
    return undoStack.length > 0;
}

export function canRedo() {
    return redoStack.length > 0;
}

export function clearHistory() {

    undoStack.length = 0;
    redoStack.length = 0;
}
