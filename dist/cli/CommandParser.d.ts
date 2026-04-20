import type { RalphLoopOptions } from '../types';
export interface ParsedCommand {
    command: 'start' | 'resume' | 'status' | 'list' | 'help';
    goal?: string;
    loopId?: string;
    options: RalphLoopOptions;
}
export declare class CommandParser {
    private args;
    constructor(args?: string[]);
    /**
     * Parse the command line arguments
     */
    parse(): ParsedCommand;
    /**
     * Parse the 'start' command
     */
    private parseStartCommand;
    /**
     * Parse the 'resume' command
     */
    private parseResumeCommand;
    /**
     * Parse the 'status' command
     */
    private parseStatusCommand;
    /**
     * Parse the 'list' command
     */
    private parseListCommand;
    /**
     * Parse options from remaining arguments
     */
    private parseOptions;
    /**
     * Get usage help text
     */
    static getHelpText(): string;
}
//# sourceMappingURL=CommandParser.d.ts.map