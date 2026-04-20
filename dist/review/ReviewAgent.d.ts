import type { ReviewResult, Plan } from '../types';
import type { Logger } from '../utils/logger';
export interface ReviewOptions {
    reviewerAgentPath: string;
    autoApprove?: boolean;
}
/**
 * ReviewAgent invokes the reviewer agent to validate implementation plans
 *
 * This agent uses the Plan_reviewer_react_V3.md (or similar) reviewer agent
 * to evaluate plans and provide findings with severity levels.
 */
export declare class ReviewAgent {
    private logger;
    private options;
    constructor(logger: Logger, options: ReviewOptions);
    /**
     * Review a plan and return the review result
     */
    reviewPlan(plan: Plan): Promise<ReviewResult>;
    /**
     * Resolve the reviewer agent path
     */
    private resolveReviewerPath;
    /**
     * Serialize a plan to a string for review
     */
    private serializePlan;
    /**
     * Invoke the reviewer agent
     *
     * This method simulates invoking the reviewer agent. In a real implementation,
     * this would use the Claude Code SDK or subprocess to invoke the agent.
     */
    private invokeReviewerAgent;
    /**
     * Create a default review when reviewer agent is not found
     */
    private createDefaultReview;
    /**
     * Create an error review when review fails
     */
    private createErrorReview;
}
//# sourceMappingURL=ReviewAgent.d.ts.map