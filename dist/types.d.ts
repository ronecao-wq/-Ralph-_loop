export interface Plan {
    id: string;
    version: string;
    goal: string;
    architecture: string;
    techStack: string[];
    tasks: Task[];
    createdAt: Date;
    updatedAt: Date;
}
export interface Task {
    id: string;
    name: string;
    description: string;
    files: FileChange[];
    steps: Step[];
    status: 'pending' | 'in-progress' | 'completed' | 'failed';
    dependencies: string[];
}
export interface FileChange {
    action: 'create' | 'modify' | 'delete';
    path: string;
    description?: string;
}
export interface Step {
    id: string;
    description: string;
    command?: string;
    expectedOutput?: string;
    code?: string;
    status: 'pending' | 'in-progress' | 'completed' | 'failed';
}
export interface ReviewResult {
    id: string;
    planId: string;
    status: 'execution-ready' | 'needs-revision' | 'significant-revision-recommended';
    findings: Finding[];
    executionContract?: ExecutionContract;
    reviewedAt: Date;
    reviewerVersion: string;
}
export interface Finding {
    id: string;
    severity: 'blocker' | 'must-fix' | 'minor';
    category: string;
    description: string;
    recommendation: string;
    resolved: boolean;
}
export interface ExecutionContract {
    reviewMode: 'compact' | 'full';
    workflow: string;
    scope: string;
    nonGoals: string[];
    changedSurfaces: string[];
    protectedSurfaces: string[];
    invariants: string[];
    acceptanceCriteria: string[];
}
export interface RalphLoopState {
    loopId: string;
    status: 'planning' | 'reviewing' | 'revising' | 'implementing' | 'completed' | 'failed';
    currentIteration: number;
    maxIterations: number;
    goal: string;
    plan?: Plan;
    reviews: ReviewResult[];
    startedAt: Date;
    lastUpdatedAt: Date;
    completedAt?: Date;
}
export interface RalphLoopOptions {
    goal: string;
    maxIterations?: number;
    reviewerAgentPath?: string;
    autoApprove?: boolean;
    onProgress?: (state: RalphLoopState) => void;
    onReview?: (result: ReviewResult) => void;
}
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export interface Logger {
    debug(message: string, meta?: Record<string, unknown>): void;
    info(message: string, meta?: Record<string, unknown>): void;
    warn(message: string, meta?: Record<string, unknown>): void;
    error(message: string, meta?: Record<string, unknown>): void;
}
//# sourceMappingURL=types.d.ts.map