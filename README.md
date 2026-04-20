# Ralph Loop Plugin for Claude Code

A Claude Code plugin that implements the **Ralph Loop** methodology - an iterative plan-review-execute workflow for achieving goals through systematic planning, validation, and implementation.

## Overview

The Ralph Loop methodology follows this cycle:

1. **Plan** - Use superpowers skills to generate an implementation plan
2. **Review** - Validate the plan using a reviewer agent until execution-ready
3. **Revise** - Update the plan based on review findings (if needed)
4. **Execute** - Implement the approved plan

The loop continues until the plan is execution-ready or max iterations reached.

## Installation

```bash
# Install the plugin
npm install
npm run build
```

## Usage

### Start a New Ralph Loop

```bash
ralph-loop start "Your goal here"
```

With options:
```bash
ralph-loop start "Build a task manager" \
  --max-iterations 5 \
  --reviewer-agent ./custom-reviewer.md \
  --log-level debug
```

### Resume an Existing Loop

```bash
ralph-loop resume ralph-abc123
```

### Check Status

```bash
ralph-loop status ralph-abc123
```

### List All Loops

```bash
ralph-loop list
```

## Options

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--max-iterations` | `-m` | Maximum review iterations | 10 |
| `--reviewer-agent` | `-r` | Path to reviewer agent file | `./reviewer/Plan_reviewer_react_V3.md` |
| `--auto-approve` | `-a` | Auto-approve plans without review | false |
| `--log-level` | `-l` | Log level (debug, info, warn, error) | info |

## Architecture

The plugin consists of these core components:

### State Management (`src/state/`)
- **Persistence** - Atomic file-based state storage with backup/recovery
- **StateManager** - RalphLoopState lifecycle management

### Planning (`src/planning/`)
- **PlanGenerator** - Orchestrates superpowers skills to generate plans

### Review (`src/review/`)
- **ReviewAgent** - Invokes reviewer agent and parses results

### Orchestration (`src/orchestrator/`)
- **RalphLoop** - Main loop orchestrator managing the plan-review-revise cycle

### CLI (`src/cli/`)
- **CommandParser** - CLI argument parsing and validation

## State Persistence

The plugin stores state in the `.ralph-loop-state/` directory:

- State files: `.ralph-loop-state/{loopId}.json`
- Plans: `plans/{planId}.json`
- Reviews: `reviews/{reviewId}.json`

All writes are atomic (temp file + rename) to prevent corruption.

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Watch mode
npm run dev

# Run tests
npm test

# Lint
npm run lint

# Clean build
npm run clean
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT

## Acknowledgments

- Ralph Loop methodology inspired by iterative development practices
- Plan reviewer based on Plan_reviewer_react_V3.md patterns
- Built for the Claude Code plugin ecosystem
