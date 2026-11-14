# Architecture rules

- Keep the standalone conversation engine in `src/engine` separate from existing chat components until explicitly requested to connect it; this permits behavioral testing without changing shipped UI.
- Use an atomic reducer for volatile conversation turns, and clear messages without resetting mode; queued sends stay consistent and clearing text cannot bypass the crisis lock.