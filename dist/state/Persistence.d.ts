import type { RalphLoopState, Plan, ReviewResult } from '../types';
import type { Logger } from '../utils/logger';
export interface PersistenceOptions {
    stateDir: string;
    plansDir: string;
    reviewsDir: string;
}
export declare class Persistence {
    private logger;
    private options;
    constructor(options: Partial<PersistenceOptions> | undefined, logger: Logger);
    initialize(): Promise<void>;
    private ensureDirectories;
    private writeAtomic;
    saveState(state: RalphLoopState): Promise<void>;
    loadState(loopId: string): Promise<RalphLoopState | null>;
    savePlan(plan: Plan): Promise<void>;
    loadPlan(planId: string): Promise<Plan | null>;
    saveReview(review: ReviewResult): Promise<void>;
    listAllStates(): Promise<string[]>;
}
//# sourceMappingURL=Persistence.d.ts.map