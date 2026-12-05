# Architecture rules

- Keep the standalone conversation engine in `src/engine` separate from existing chat components until explicitly requested to connect it; this permits behavioral testing without changing shipped UI.
- Use an atomic reducer for volatile conversation turns, and clear messages without resetting mode; queued sends stay consistent and clearing text cannot bypass the crisis lock.
- Bedroom daily goals use the existing goal hook and shared room safety shell; keep the PIN-gated journal at `/bedroom/private` so the daily page does not remove private-room protection.
- Hydrate the goal hook in its state initializer before persisting; this prevents empty initial state from overwriting device goals on mount.
- Keep local-hour daily prompts and action destinations in the temporal engine, and persist home goal rollover only in a mount effect; this keeps time-based navigation consistent without writes during render.
- Persist legacy array goals under their own key, migrating only arrays from the old shared key; this prevents the legacy provider from overwriting the daily fracturing store on startup.