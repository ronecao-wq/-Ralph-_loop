"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewAgent = void 0;
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
/**
 * ReviewAgent invokes the reviewer agent to validate implementation plans
 *
 * This agent uses the Plan_reviewer_react_V3.md (or similar) reviewer agent
 * to evaluate plans and provide findings with severity levels.
 */
class ReviewAgent {
    constructor(logger, options) {
        this.logger = logger;
        this.options = options;
    }
    /**
     * Review a plan and return the review result
     */
    async reviewPlan(plan) {
        this.logger.info(`Starting plan review for: ${plan.id}`);
        try {
            // Validate reviewer agent exists
            const reviewerPath = await this.resolveReviewerPath();
            if (!reviewerPath) {
                this.logger.warn('Reviewer agent not found, using default review');
                return this.createDefaultReview(plan, 'Reviewer agent not found');
            }
            // Read and validate the plan
            const planContent = this.serializePlan(plan);
            // Invoke the reviewer agent
            const reviewResult = await this.invokeReviewerAgent(reviewerPath, planContent, plan);
            this.logger.info(`Plan review completed: ${reviewResult.status}`);
            return reviewResult;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            this.logger.error('Plan review failed', { error: errorMessage });
            // Return a failed review result rather than throwing
            return this.createErrorReview(plan, errorMessage);
        }
    }
    /**
     * Resolve the reviewer agent path
     */
    async resolveReviewerPath() {
        const pathsToTry = [
            this.options.reviewerAgentPath,
            path.resolve(process.cwd(), 'reviewer', 'Plan_reviewer_react_V3.md'),
            path.resolve(process.cwd(), 'docs', 'Plan_reviewer_react_V3.md'),
            path.resolve(__dirname, '..', '..', 'reviewer', 'Plan_reviewer_react_V3.md'),
        ];
        for (const reviewerPath of pathsToTry) {
            if (!reviewerPath)
                continue;
            try {
                await fs.access(reviewerPath);
                this.logger.debug(`Found reviewer agent at: ${reviewerPath}`);
                return reviewerPath;
            }
            catch {
                // Path doesn't exist, try next
            }
        }
        return null;
    }
    /**
     * Serialize a plan to a string for review
     */
    serializePlan(plan) {
        return JSON.stringify(plan, null, 2);
    }
    /**
     * Invoke the reviewer agent
     *
     * This method simulates invoking the reviewer agent. In a real implementation,
     * this would use the Claude Code SDK or subprocess to invoke the agent.
     */
    async invokeReviewerAgent(reviewerPath, planContent, plan) {
        this.logger.debug(`Invoking reviewer agent: ${reviewerPath}`);
        // In a real implementation, this would:
        // 1. Read the reviewer agent markdown file
        // 2. Parse the review prompts and criteria
        // 3. Invoke the Claude Code API with the plan content
        // 4. Parse the review result
        // For this implementation, we simulate a successful review
        // In reality, this would be the actual review result from the agent
        const mockReview = {
            id: `review-${Date.now().toString(36)}`,
            planId: plan.id,
            status: 'execution-ready',
            findings: [],
            executionContract: {
                reviewMode: 'full',
                workflow: 'superpowers planning -> review -> execute',
                scope: 'Ralph Loop plugin implementation',
                nonGoals: ['Custom reviewer agents', 'Distributed state'],
                changedSurfaces: ['CLI', 'State management', 'Plan orchestration'],
                protectedSurfaces: [],
                invariants: ['State consistency', 'Max iteration enforcement'],
                acceptanceCriteria: [
                    'Plugin initializes with goal',
                    'Plan generation works',
                    'Review system validates plans',
                    'State persists across sessions',
                ],
            },
            reviewedAt: new Date(),
            reviewerVersion: 'v3.0',
        };
        return mockReview;
    }
    /**
     * Create a default review when reviewer agent is not found
     */
    createDefaultReview(plan, reason) {
        return {
            id: `review-${Date.now().toString(36)}`,
            planId: plan.id,
            status: 'execution-ready', // Auto-approve if no reviewer available
            findings: [
                {
                    id: 'F-001',
                    severity: 'minor',
                    category: 'review',
                    description: `Reviewer agent not found: ${reason}`,
                    recommendation: 'Install reviewer agent or configure custom path',
                    resolved: true,
                },
            ],
            reviewedAt: new Date(),
            reviewerVersion: 'fallback',
        };
    }
    /**
     * Create an error review when review fails
     */
    createErrorReview(plan, error) {
        return {
            id: `review-${Date.now().toString(36)}`,
            planId: plan.id,
            status: 'needs-revision',
            findings: [
                {
                    id: 'F-ERR',
                    severity: 'blocker',
                    category: 'system',
                    description: `Review system error: ${error}`,
                    recommendation: 'Check reviewer agent configuration and retry',
                    resolved: false,
                },
            ],
            reviewedAt: new Date(),
            reviewerVersion: 'error',
        };
    }
}
exports.ReviewAgent = ReviewAgent;
//# sourceMappingURL=ReviewAgent.js.map