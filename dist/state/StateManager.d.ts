import type { RalphLoopState, Plan, ReviewResult } from '../types';
import type { Persistence } from './Persistence';
import type { Logger } from '../utils/logger';
export interface StateManagerOptions {
    maxIterations: number;
    autoSave: boolean;
}
export declare class StateManager {
    private persistence;
    private logger;
    private currentState;
    private options;
    constructor(persistence: Persistence, logger: Logger, options?: Partial<StateManagerOptions>);
    initializeNewLoop(goal: string, maxIterations?: number): Promise<RalphLoopState>;
    load(loopId: string): Promise<RalphLoopState | null>;
    save(): Promise<void>;
    getCurrentState(): RalphLoopState | null;
    updateStatus(status: RalphLoopState['status']): Promise<void>;
    setPlan(plan: Plan): Promise<void>;
    addReview(review: ReviewResult): Promise<void>;
    markCompleted(): Promise<void>;
    hasReachedMaxIterations(): boolean;
    getLatestReview(): ReviewResult | null;
    isExecutionReady(): boolean;
    private generateLoopId;
}
//# sourceMappingURL=StateManager.d.ts.map