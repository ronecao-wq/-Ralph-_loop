import { RalphLoop } from './orchestrator/RalphLoop';
import { StateManager } from './state/StateManager';
import { Persistence } from './state/Persistence';
import { PlanGenerator } from './planning/PlanGenerator';
import { ReviewAgent } from './review/ReviewAgent';
/**
 * Ralph Loop Plugin for Claude Code
 *
 * This plugin implements the Ralph Loop methodology:
 * 1. Generate a plan using superpowers skills
 * 2. Review the plan using a reviewer agent
 * 3. Revise if needed, or execute if execution-ready
 * 4. Loop until execution-ready or max iterations
 */
interface ClaudeCodePlugin {
    name: string;
    version: string;
    commands: Record<string, (args: string[]) => Promise<void>>;
}
/**
 * Main plugin export
 */
declare const plugin: ClaudeCodePlugin;
export = plugin;
export { RalphLoop, StateManager, Persistence, PlanGenerator, ReviewAgent };
export { createLogger } from './utils/logger';
export type * from './types';
//# sourceMappingURL=index.d.ts.map