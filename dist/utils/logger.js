"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConsoleLogger = void 0;
exports.createLogger = createLogger;
class ConsoleLogger {
    constructor(level = 'info') {
        this.level = level;
    }
    shouldLog(level) {
        const levels = ['debug', 'info', 'warn', 'error'];
        return levels.indexOf(level) >= levels.indexOf(this.level);
    }
    debug(message, meta) {
        if (this.shouldLog('debug')) {
            console.debug(`[DEBUG] ${message}`, meta || '');
        }
    }
    info(message, meta) {
        if (this.shouldLog('info')) {
            console.info(`[INFO] ${message}`, meta || '');
        }
    }
    warn(message, meta) {
        if (this.shouldLog('warn')) {
            console.warn(`[WARN] ${message}`, meta || '');
        }
    }
    error(message, meta) {
        if (this.shouldLog('error')) {
            console.error(`[ERROR] ${message}`, meta || '');
        }
    }
}
exports.ConsoleLogger = ConsoleLogger;
function createLogger(level = 'info') {
    return new ConsoleLogger(level);
}
//# sourceMappingURL=logger.js.map