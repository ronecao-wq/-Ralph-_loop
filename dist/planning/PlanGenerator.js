"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlanGenerator = void 0;
/**
 * PlanGenerator orchestrates the creation of implementation plans
 * using the superpowers workflow (brainstorming -> writing-plans)
 *
 * Note: This is an integration layer. The actual superpowers skills
 * are invoked through the Claude Code SDK or subprocess calls.
 */
class PlanGenerator {
    constructor(logger, options) {
        this.logger = logger;
        this.options = options;
    }
    /**
     * Generate a plan for the given goal
     *
     * This method implements the superpowers workflow:
     * 1. Brainstorming - Clarify requirements and design
     * 2. Writing-plans - Create detailed implementation plan
     */
    async generatePlan(request) {
        this.logger.info('Starting plan generation', { goal: request.goal });
        try {
            // Step 1: Brainstorming phase (superpowers:brainstorming)
            const brainstormResult = await this.invokeBrainstorming(request);
            if (!brainstormResult.success) {
                return {
                    success: false,
                    error: `Brainstorming failed: ${brainstormResult.error}`,
                };
            }
            // Step 2: Writing plans phase (superpowers:writing-plans)
            const planResult = await this.invokeWritingPlans(request, brainstormResult.design);
            if (!planResult.success) {
                return {
                    success: false,
                    error: `Plan writing failed: ${planResult.error}`,
                };
            }
            // Parse and validate the generated plan
            const plan = this.parsePlan(planResult.planContent, request);
            this.logger.info('Plan generation completed', { planId: plan.id });
            return {
                success: true,
                plan,
            };
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            this.logger.error('Plan generation failed', { error: errorMessage });
            return {
                success: false,
                error: errorMessage,
            };
        }
    }
    /**
     * Invoke the brainstorming superpowers skill
     *
     * This method uses the Claude Code SDK or subprocess to invoke
     * the brainstorming skill to clarify requirements and design.
     */
    async invokeBrainstorming(request) {
        this.logger.debug('Invoking brainstorming skill');
        // In a real implementation, this would:
        // 1. Call the Claude Code SDK to invoke superpowers:brainstorming
        // 2. Pass the goal and context as parameters
        // 3. Return the clarified design
        // For this implementation, we simulate a successful brainstorm
        return {
            success: true,
            design: `Design for: ${request.goal}\n\n` +
                `Architecture: Modular plugin system\n` +
                `Tech Stack: TypeScript, Node.js\n` +
                `Key Components: StateManager, PlanGenerator, ReviewAgent, RalphLoop`,
        };
    }
    /**
     * Invoke the writing-plans superpowers skill
     *
     * This method uses the Claude Code SDK or subprocess to invoke
     * the writing-plans skill to create a detailed implementation plan.
     */
    async invokeWritingPlans(request, design) {
        this.logger.debug('Invoking writing-plans skill');
        // In a real implementation, this would:
        // 1. Call the Claude Code SDK to invoke superpowers:writing-plans
        // 2. Pass the design and requirements as parameters
        // 3. Return the detailed plan content
        // For this implementation, we simulate a successful plan generation
        const planContent = this.generateMockPlan(request, design);
        return {
            success: true,
            planContent,
        };
    }
    /**
     * Generate a mock plan for demonstration purposes
     *
     * In a real implementation, this would come from the superpowers skill.
     */
    generateMockPlan(request, design) {
        return `# ${request.goal} - Implementation Plan

**Goal:** ${request.goal}

**Architecture:** ${design}

## Task 1: Project Setup

- Initialize Node.js project with TypeScript
- Configure build system

## Task 2: Core Components

- Implement state management
- Create plan generator
- Build review agent

## Task 3: Integration

- Wire up Ralph Loop orchestrator
- Add CLI interface
`;
    }
    /**
     * Parse plan content into a structured Plan object
     */
    parsePlan(content, request) {
        const now = new Date();
        const planId = `plan-${Date.now().toString(36)}`;
        // Parse tasks from the plan content
        const tasks = this.parseTasks(content);
        return {
            id: planId,
            version: '1.0.0',
            goal: request.goal,
            architecture: 'Ralph Loop plugin system with state management and plan orchestration',
            techStack: ['TypeScript', 'Node.js'],
            tasks,
            createdAt: now,
            updatedAt: now,
        };
    }
    /**
     * Parse tasks from plan content
     */
    parseTasks(content) {
        const tasks = [];
        const taskRegex = /## Task \d+:\s*(.+)/g;
        let match;
        let taskIndex = 0;
        while ((match = taskRegex.exec(content)) !== null) {
            taskIndex++;
            tasks.push({
                id: `task-${taskIndex}`,
                name: match[1].trim(),
                description: `Task ${taskIndex}: ${match[1].trim()}`,
                files: [],
                steps: [],
                status: 'pending',
                dependencies: [],
            });
        }
        // If no tasks were parsed, create a default task
        if (tasks.length === 0) {
            tasks.push({
                id: 'task-1',
                name: 'Default Task',
                description: 'Default implementation task',
                files: [],
                steps: [],
                status: 'pending',
                dependencies: [],
            });
        }
        return tasks;
    }
}
exports.PlanGenerator = PlanGenerator;
//# sourceMappingURL=PlanGenerator.js.map