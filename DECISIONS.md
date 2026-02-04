# Design Decisions

## Python - ConfigManager
- File not found: uses defaults silently (no crash on first run)
- Validation on `set()` only, not on load (prevents crashes from corrupted files)
- `get_all()` returns a copy to prevent external mutation

## TypeScript - TaskQueue
- Priority sorting on add (higher number = higher priority)
- `stop()` halts completely, `pause()` allows `resume()`
- Failed tasks retry immediately (re-added to front of queue)

## React - FilterableList
- Debounced search (300ms) for performance
- Status stored as Set for efficient operations
- Keyboard support: Enter/Space on cards
