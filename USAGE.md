# Ralph Loop Plugin - Usage Guide

## Quick Start

### 1. Start Your First Ralph Loop

```bash
ralph-loop start "Build a REST API for a task manager"
```

This will:
- Initialize a new Ralph Loop with your goal
- Generate a plan using superpowers skills
- Review the plan using the reviewer agent
- Iterate until execution-ready or max iterations

### 2. Monitor Progress

The plugin will show progress in real-time:

```
🚀 Starting Ralph Loop...
Goal: Build a REST API for a task manager

📊 Progress: planning
   Iteration: 0/10

📊 Progress: reviewing
   Iteration: 0/10

🔍 Review completed: execution-ready

📊 Progress: implementing
   Iteration: 1/10

==================================================
✅ Ralph Loop completed successfully!
Loop ID: ralph-abc123xyz
==================================================
```

### 3. Resume Later

If you need to stop and resume later:

```bash
# Save the loop ID from the output
ralph-loop resume ralph-abc123xyz
```

## Commands Reference

### `ralph-loop start "<goal>"`

Start a new Ralph Loop with the specified goal.

**Options:**
```bash
ralph-loop start "Build a web app" \
  --max-iterations 5 \
  --reviewer-agent ./my-reviewer.md \
  --log-level debug
```

### `ralph-loop resume <loop-id>`

Resume an existing Ralph Loop from its saved state.

```bash
ralph-loop resume ralph-abc123xyz
```

### `ralph-loop status <loop-id>`

Check the current status of a Ralph Loop.

```bash
ralph-loop status ralph-abc123xyz
```

**Example Output:**
```
📋 Ralph Loop Status: ralph-abc123xyz
--------------------------------------------------
Status: completed
Goal: Build a REST API for a task manager
Iteration: 2/10
Started: 2025-04-20T10:00:00.000Z

Plan: plan-xyz789
Tasks: 5

Reviews: 2
Latest: execution-ready (2025-04-20T10:30:00.000Z)
--------------------------------------------------
```

### `ralph-loop list`

List all saved Ralph Loop states.

```bash
ralph-loop list
```

**Example Output:**
```
📋 Saved Ralph Loop States (3):
----------------------------------------------------------------------
Loop ID                        | Status          | Iteration
----------------------------------------------------------------------
ralph-abc123xyz                | completed       | 2/10
ralph-def456uvw                | planning        | 0/10
ralph-ghi789rst                | reviewing       | 1/15
----------------------------------------------------------------------
```

### `ralph-loop help`

Show help information.

```bash
ralph-loop help
```

## Options Reference

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--max-iterations` | `-m` | Maximum review iterations | 10 |
| `--reviewer-agent` | `-r` | Path to reviewer agent file | `./reviewer/Plan_reviewer_react_V3.md` |
| `--auto-approve` | `-a` | Auto-approve plans without review | `false` |
| `--log-level` | `-l` | Log level: `debug`, `info`, `warn`, `error` | `info` |

## Advanced Usage

### Custom Reviewer Agent

You can provide your own reviewer agent:

```bash
ralph-loop start "Build an API" \
  --reviewer-agent ./my-custom-reviewer.md
```

### Debug Mode

For detailed output during development:

```bash
ralph-loop start "Build an API" \
  --log-level debug \
  --max-iterations 3
```

### Auto-Approve Mode

Skip the review phase (useful for testing):

```bash
ralph-loop start "Build an API" \
  --auto-approve
```

## Troubleshooting

### "Reviewer agent not found"

The default reviewer agent is expected at `./reviewer/Plan_reviewer_react_V3.md`. Either:
- Create that directory and file
- Specify a different path with `--reviewer-agent`
- Use `--auto-approve` to skip review

### "Max iterations reached"

The loop stopped because it hit the maximum review iterations. You can:
- Resume with a higher limit: `ralph-loop resume <loop-id> --max-iterations 20`
- Check status: `ralph-loop status <loop-id>` to see review history

### State persistence

States are saved in `.ralph-loop-state/`. To reset:
```bash
rm -rf .ralph-loop-state/ plans/ reviews/
```

## Tips

1. **Start small** - Use the Ralph Loop for small, well-defined goals first
2. **Monitor iterations** - If you hit max iterations frequently, review your goal clarity
3. **Save your loop ID** - You'll need it to resume or check status
4. **Use status command** - Check progress without resuming the loop
5. **Review the reviews** - Examine review findings to improve your goal specification

## Next Steps

- Read the full [README.md](./README.md) for architecture details
- Explore the [examples/](./examples/) directory for sample use cases
- Contribute improvements via pull requests
