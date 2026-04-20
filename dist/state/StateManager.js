"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StateManager = void 0;
class StateManager {
    constructor(persistence, logger, options = {}) {
        this.persistence = persistence;
        this.logger = logger;
        this.currentState = null;
        this.options = {
            maxIterations: 10,
            autoSave: true,
            ...options,
        };
    }
    async initializeNewLoop(goal, maxIterations) {
        const loopId = this.generateLoopId();
        const now = new Date();
        const state = {
            loopId,
            status: 'planning',
            currentIteration: 0,
            maxIterations: maxIterations || this.options.maxIterations,
            goal,
            reviews: [],
            startedAt: now,
            lastUpdatedAt: now,
        };
        this.currentState = state;
        if (this.options.autoSave) {
            await this.save();
        }
        this.logger.info(`Initialized new Ralph Loop: ${loopId}`, { goal });
        return state;
    }
    async load(loopId) {
        const state = await this.persistence.loadState(loopId);
        if (state) {
            this.currentState = state;
            this.logger.info(`Loaded Ralph Loop state: ${loopId}`);
        }
        return state;
    }
    async save() {
        if (!this.currentState) {
            this.logger.warn('No current state to save');
            return;
        }
        this.currentState.lastUpdatedAt = new Date();
        await this.persistence.saveState(this.currentState);
        this.logger.debug(`Saved state: ${this.currentState.loopId}`);
    }
    getCurrentState() {
        return this.currentState;
    }
    async updateStatus(status) {
        if (!this.currentState) {
            throw new Error('No active state');
        }
        this.currentState.status = status;
        this.currentState.lastUpdatedAt = new Date();
        if (this.options.autoSave) {
            await this.save();
        }
        this.logger.info(`Status updated: ${status}`);
    }
    async setPlan(plan) {
        if (!this.currentState) {
            throw new Error('No active state');
        }
        this.currentState.plan = plan;
        this.currentState.lastUpdatedAt = new Date();
        await this.persistence.savePlan(plan);
        if (this.options.autoSave) {
            await this.save();
        }
        this.logger.info(`Plan set: ${plan.id}`);
    }
    async addReview(review) {
        if (!this.currentState) {
            throw new Error('No active state');
        }
        this.currentState.reviews.push(review);
        this.currentState.currentIteration++;
        this.currentState.lastUpdatedAt = new Date();
        await this.persistence.saveReview(review);
        if (this.options.autoSave) {
            await this.save();
        }
        this.logger.info(`Review added: ${review.id} (${review.status})`);
    }
    async markCompleted() {
        if (!this.currentState) {
            throw new Error('No active state');
        }
        this.currentState.status = 'completed';
        this.currentState.completedAt = new Date();
        this.currentState.lastUpdatedAt = new Date();
        if (this.options.autoSave) {
            await this.save();
        }
        this.logger.info(`Ralph Loop completed: ${this.currentState.loopId}`);
    }
    hasReachedMaxIterations() {
        if (!this.currentState) {
            return false;
        }
        return this.currentState.currentIteration >= this.currentState.maxIterations;
    }
    getLatestReview() {
        if (!this.currentState || this.currentState.reviews.length === 0) {
            return null;
        }
        return this.currentState.reviews[this.currentState.reviews.length - 1];
    }
    isExecutionReady() {
        const latestReview = this.getLatestReview();
        return latestReview?.status === 'execution-ready' ?? false;
    }
    generateLoopId() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 8);
        return `ralph-${timestamp}-${random}`;
    }
}
exports.StateManager = StateManager;
//# sourceMappingURL=StateManager.js.map