import type { RalphLoopState, RalphLoopOptions, ReviewResult } from '../types';
import type { StateManager } from '../state/StateManager';
import type { PlanGenerator } from '../planning/PlanGenerator';
import type { ReviewAgent } from '../review/ReviewAgent';
import type { Logger } from '../utils/logger';
export interface RalphLoopEvents {
    onProgress?: (state: RalphLoopState) => void;
    onReview?: (result: ReviewResult) => void;
    onError?: (error: Error) => void;
}
/**
 * RalphLoop is the main orchestrator for the Ralph Loop methodology.
 *
 * It manages the iterative workflow:
 * 1. Plan Generation - Use superpowers skills to create a plan
 * 2. Review - Use reviewer agent to validate the plan
 * 3. Revise (if needed) - Update plan based on review findings
 * 4. Execute - Implement when plan is execution-ready
 *
 * The loop continues until the plan is execution-ready or max iterations reached.
 */
export declare class RalphLoop {
    private stateManager;
    private planGenerator;
    private reviewAgent;
    private logger;
    private options;
    private events;
    constructor(stateManager: StateManager, planGenerator: PlanGenerator, reviewAgent: ReviewAgent, logger: Logger, options: RalphLoopOptions, events?: RalphLoopEvents);
    /**
     * Start a new Ralph Loop with the given goal
     */
    start(goal: string): Promise<RalphLoopState>;
    /**
     * Resume an existing Ralph Loop from a saved state
     */
    resume(loopId: string): Promise<RalphLoopState | null>;
    /**
     * Run the main Ralph Loop
     */
    private runLoop;
    /**
     * Execute the planning phase
     */
    private executePlanningPhase;
    /**
     * Execute the review phase
     */
    private executeReviewPhase;
    /**
     * Execute the revision phase
     */
    private executeRevisionPhase;
    /**
     * Execute the implementation phase
     */
    private executeImplementationPhase;
    /**
     * Emit progress event
     */
    private emitProgress;
    /**
     * Emit review event
     */
    private emitReview;
    /**
     * Emit error event
     */
    private emitError;
}
//# sourceMappingURL=RalphLoop.d.ts.map