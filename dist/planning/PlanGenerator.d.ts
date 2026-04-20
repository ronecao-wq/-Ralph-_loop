import type { Plan, RalphLoopOptions } from '../types';
import type { Logger } from '../utils/logger';
export interface PlanGenerationRequest {
    goal: string;
    context?: string;
    techStack?: string[];
}
export interface PlanGenerationResult {
    success: boolean;
    plan?: Plan;
    error?: string;
}
/**
 * PlanGenerator orchestrates the creation of implementation plans
 * using the superpowers workflow (brainstorming -> writing-plans)
 *
 * Note: This is an integration layer. The actual superpowers skills
 * are invoked through the Claude Code SDK or subprocess calls.
 */
export declare class PlanGenerator {
    private logger;
    private options?;
    constructor(logger: Logger, options?: Partial<RalphLoopOptions> | undefined);
    /**
     * Generate a plan for the given goal
     *
     * This method implements the superpowers workflow:
     * 1. Brainstorming - Clarify requirements and design
     * 2. Writing-plans - Create detailed implementation plan
     */
    generatePlan(request: PlanGenerationRequest): Promise<PlanGenerationResult>;
    /**
     * Invoke the brainstorming superpowers skill
     *
     * This method uses the Claude Code SDK or subprocess to invoke
     * the brainstorming skill to clarify requirements and design.
     */
    private invokeBrainstorming;
    /**
     * Invoke the writing-plans superpowers skill
     *
     * This method uses the Claude Code SDK or subprocess to invoke
     * the writing-plans skill to create a detailed implementation plan.
     */
    private invokeWritingPlans;
    /**
     * Generate a mock plan for demonstration purposes
     *
     * In a real implementation, this would come from the superpowers skill.
     */
    private generateMockPlan;
    /**
     * Parse plan content into a structured Plan object
     */
    private parsePlan;
    /**
     * Parse tasks from plan content
     */
    private parseTasks;
}
//# sourceMappingURL=PlanGenerator.d.ts.map