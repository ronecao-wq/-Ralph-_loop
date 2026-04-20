import { Logger, LogLevel } from '../types';
export declare class ConsoleLogger implements Logger {
    private level;
    constructor(level?: LogLevel);
    private shouldLog;
    debug(message: string, meta?: Record<string, unknown>): void;
    info(message: string, meta?: Record<string, unknown>): void;
    warn(message: string, meta?: Record<string, unknown>): void;
    error(message: string, meta?: Record<string, unknown>): void;
}
export declare function createLogger(level?: LogLevel): Logger;
//# sourceMappingURL=logger.d.ts.map