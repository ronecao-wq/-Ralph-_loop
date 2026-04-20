"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommandParser = void 0;
class CommandParser {
    constructor(args = process.argv.slice(2)) {
        this.args = args;
    }
    /**
     * Parse the command line arguments
     */
    parse() {
        if (this.args.length === 0 || this.args[0] === 'help' || this.args[0] === '--help') {
            return { command: 'help', options: this.parseOptions([]) };
        }
        const command = this.args[0];
        switch (command) {
            case 'start':
                return this.parseStartCommand();
            case 'resume':
                return this.parseResumeCommand();
            case 'status':
                return this.parseStatusCommand();
            case 'list':
                return this.parseListCommand();
            default:
                throw new Error(`Unknown command: ${command}. Use 'help' for usage information.`);
        }
    }
    /**
     * Parse the 'start' command
     */
    parseStartCommand() {
        if (this.args.length < 2) {
            throw new Error('start command requires a goal. Usage: ralph-loop start "your goal here"');
        }
        const goal = this.args[1];
        const remainingArgs = this.args.slice(2);
        return {
            command: 'start',
            goal,
            options: this.parseOptions(remainingArgs),
        };
    }
    /**
     * Parse the 'resume' command
     */
    parseResumeCommand() {
        if (this.args.length < 2) {
            throw new Error('resume command requires a loop ID. Usage: ralph-loop resume <loop-id>');
        }
        const loopId = this.args[1];
        const remainingArgs = this.args.slice(2);
        return {
            command: 'resume',
            loopId,
            options: this.parseOptions(remainingArgs),
        };
    }
    /**
     * Parse the 'status' command
     */
    parseStatusCommand() {
        if (this.args.length < 2) {
            throw new Error('status command requires a loop ID. Usage: ralph-loop status <loop-id>');
        }
        const loopId = this.args[1];
        const remainingArgs = this.args.slice(2);
        return {
            command: 'status',
            loopId,
            options: this.parseOptions(remainingArgs),
        };
    }
    /**
     * Parse the 'list' command
     */
    parseListCommand() {
        const remainingArgs = this.args.slice(1);
        return {
            command: 'list',
            options: this.parseOptions(remainingArgs),
        };
    }
    /**
     * Parse options from remaining arguments
     */
    parseOptions(args) {
        const options = {
            goal: '',
        };
        for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            if (arg === '--max-iterations' || arg === '-m') {
                const value = parseInt(args[++i], 10);
                if (isNaN(value) || value <= 0) {
                    throw new Error(`Invalid max-iterations value: ${args[i]}`);
                }
                options.maxIterations = value;
            }
            else if (arg === '--reviewer-agent' || arg === '-r') {
                options.reviewerAgentPath = args[++i];
            }
            else if (arg === '--auto-approve' || arg === '-a') {
                options.autoApprove = true;
            }
            else if (arg === '--log-level' || arg === '-l') {
                options.logLevel = args[++i];
            }
        }
        return options;
    }
    /**
     * Get usage help text
     */
    static getHelpText() {
        return `
Ralph Loop - Iterative Plan-Review-Execute Workflow

Usage: ralph-loop <command> [options]

Commands:
  start "<goal>"     Start a new Ralph Loop with the specified goal
  resume <loop-id>   Resume an existing Ralph Loop from saved state
  status <loop-id>   Check the status of a Ralph Loop
  list              List all saved Ralph Loop states
  help              Show this help message

Options:
  -m, --max-iterations <n>   Maximum review iterations (default: 10)
  -r, --reviewer-agent <path> Path to reviewer agent markdown file
  -a, --auto-approve         Auto-approve plans without review
  -l, --log-level <level>    Log level: debug, info, warn, error (default: info)

Examples:
  ralph-loop start "Build a task manager app"
  ralph-loop start "Refactor authentication system" --max-iterations 5
  ralph-loop resume ralph-abc123
  ralph-loop list
`;
    }
}
exports.CommandParser = CommandParser;
//# sourceMappingURL=CommandParser.js.map