export type LogLevel = "debug" | "info" | "warn" | "error" | "success";

export interface LoggerOptions {
  verbose?: boolean;
  quiet?: boolean;
  json?: boolean;
}

export class Logger {
  private verbose: boolean;
  private quiet: boolean;
  private json: boolean;

  constructor(options: LoggerOptions = {}) {
    this.verbose = Boolean(options.verbose);
    this.quiet = Boolean(options.quiet);
    this.json = Boolean(options.json);
  }

  setOptions(options: LoggerOptions): void {
    if (options.verbose !== undefined) this.verbose = options.verbose;
    if (options.quiet !== undefined) this.quiet = options.quiet;
    if (options.json !== undefined) this.json = options.json;
  }

  debug(message: string, context?: Record<string, unknown>): void {
    if (!this.verbose || this.quiet) return;
    if (this.json) {
      console.log(JSON.stringify({ level: "debug", message, context, timestamp: new Date().toISOString() }));
    } else {
      console.log(`[DEBUG] ${message}`);
    }
  }

  info(message: string): void {
    if (this.quiet) return;
    if (this.json) {
      console.log(JSON.stringify({ level: "info", message, timestamp: new Date().toISOString() }));
    } else {
      console.log(message);
    }
  }

  success(message: string): void {
    if (this.quiet) return;
    if (this.json) {
      console.log(JSON.stringify({ level: "success", message, timestamp: new Date().toISOString() }));
    } else {
      console.log(`✓ ${message}`);
    }
  }

  warn(message: string): void {
    if (this.quiet) return;
    if (this.json) {
      console.warn(JSON.stringify({ level: "warn", message, timestamp: new Date().toISOString() }));
    } else {
      console.warn(`⚠️  ${message}`);
    }
  }

  error(message: string, error?: unknown): void {
    const errObj = error instanceof Error ? { message: error.message, stack: error.stack } : error;
    if (this.json) {
      console.error(JSON.stringify({ level: "error", message, error: errObj, timestamp: new Date().toISOString() }));
    } else {
      console.error(`✗ ${message}`);
      if (this.verbose && error instanceof Error && error.stack) {
        console.error(error.stack);
      }
    }
  }
}

export const logger = new Logger();

