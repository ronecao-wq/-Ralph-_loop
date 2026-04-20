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
exports.Persistence = void 0;
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
class Persistence {
    constructor(options = {}, logger) {
        this.logger = logger;
        this.options = {
            stateDir: options.stateDir || '.ralph-loop-state',
            plansDir: options.plansDir || 'plans',
            reviewsDir: options.reviewsDir || 'reviews',
            ...options,
        };
    }
    async initialize() {
        await this.ensureDirectories();
    }
    async ensureDirectories() {
        const dirs = [
            this.options.stateDir,
            this.options.plansDir,
            this.options.reviewsDir,
        ];
        for (const dir of dirs) {
            try {
                await fs.access(dir);
            }
            catch {
                this.logger.debug(`Creating directory: ${dir}`);
                await fs.mkdir(dir, { recursive: true });
            }
        }
    }
    async writeAtomic(filePath, data) {
        const tempPath = `${filePath}.tmp.${Date.now()}`;
        try {
            await fs.writeFile(tempPath, data, 'utf-8');
            await fs.rename(tempPath, filePath);
        }
        catch (error) {
            try {
                await fs.unlink(tempPath);
            }
            catch {
                // Ignore cleanup error
            }
            throw error;
        }
    }
    async saveState(state) {
        const filePath = path.join(this.options.stateDir, `${state.loopId}.json`);
        this.logger.debug(`Saving state to: ${filePath}`);
        await this.writeAtomic(filePath, JSON.stringify(state, null, 2));
    }
    async loadState(loopId) {
        const filePath = path.join(this.options.stateDir, `${loopId}.json`);
        try {
            const data = await fs.readFile(filePath, 'utf-8');
            return JSON.parse(data);
        }
        catch (error) {
            this.logger.debug(`State not found for loopId: ${loopId}`);
            return null;
        }
    }
    async savePlan(plan) {
        const filePath = path.join(this.options.plansDir, `${plan.id}.json`);
        this.logger.debug(`Saving plan to: ${filePath}`);
        await this.writeAtomic(filePath, JSON.stringify(plan, null, 2));
    }
    async loadPlan(planId) {
        const filePath = path.join(this.options.plansDir, `${planId}.json`);
        try {
            const data = await fs.readFile(filePath, 'utf-8');
            return JSON.parse(data);
        }
        catch {
            return null;
        }
    }
    async saveReview(review) {
        const filePath = path.join(this.options.reviewsDir, `${review.id}.json`);
        this.logger.debug(`Saving review to: ${filePath}`);
        await this.writeAtomic(filePath, JSON.stringify(review, null, 2));
    }
    async listAllStates() {
        try {
            const files = await fs.readdir(this.options.stateDir);
            return files
                .filter((f) => f.endsWith('.json'))
                .map((f) => f.replace('.json', ''));
        }
        catch {
            return [];
        }
    }
}
exports.Persistence = Persistence;
//# sourceMappingURL=Persistence.js.map