type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogTag =
  | 'AUTH'
  | 'HOME'
  | 'CHAT'
  | 'PAYMENT'
  | 'NETWORK'
  | 'STORAGE'
  | 'NAVIGATION'
  | 'GENERAL';

interface LogEntry {
  level: LogLevel;
  tag: LogTag;
  message: string;
  timestamp: string;
  data?: unknown;
}

class LoggerClass {
  private static instance: LoggerClass;
  private isEnabled: boolean;
  private logHistory: LogEntry[] = [];
  private maxLogHistory = 500;

  private constructor() {
    this.isEnabled = __DEV__;
  }

  static getInstance(): LoggerClass {
    if (!LoggerClass.instance) {
      LoggerClass.instance = new LoggerClass();
    }
    return LoggerClass.instance;
  }

  /**
   * Enable or disable logging
   */
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Log a message with the specified level and tag
   */
  log(level: LogLevel, tag: LogTag, message: string, data?: unknown): void {
    if (!this.isEnabled) return;

    const timestamp = new Date().toISOString();
    const prefix = this.formatPrefix(timestamp, tag, level);

    // Store in history
    this.addToHistory({ level, tag, message, timestamp, data });

    // Console output with color coding
    const logFn = this.getConsoleFn(level);
    if (data !== undefined) {
      logFn(`${prefix} ${message}`, data);
    } else {
      logFn(`${prefix} ${message}`);
    }
  }

  /**
   * Debug level log - for detailed debugging information
   */
  debug(tag: LogTag, message: string, data?: unknown): void {
    this.log('debug', tag, message, data);
  }

  /**
   * Info level log - for general information
   */
  info(tag: LogTag, message: string, data?: unknown): void {
    this.log('info', tag, message, data);
  }

  /**
   * Warn level log - for warnings
   */
  warn(tag: LogTag, message: string, data?: unknown): void {
    this.log('warn', tag, message, data);
  }

  /**
   * Error level log - for errors
   */
  error(tag: LogTag, message: string, data?: unknown): void {
    this.log('error', tag, message, data);
  }

  /**
   * Get log history
   */
  getHistory(): readonly LogEntry[] {
    return [...this.logHistory];
  }

  /**
   * Clear log history
   */
  clearHistory(): void {
    this.logHistory = [];
  }

  /**
   * Get logs filtered by tag
   */
  getLogsByTag(tag: LogTag): readonly LogEntry[] {
    return this.logHistory.filter((entry) => entry.tag === tag);
  }

  /**
   * Get logs filtered by level
   */
  getLogsByLevel(level: LogLevel): readonly LogEntry[] {
    return this.logHistory.filter((entry) => entry.level === level);
  }

  private formatPrefix(timestamp: string, tag: LogTag, level: LogLevel): string {
    const time = timestamp.split('T')[1]?.split('.')[0] ?? timestamp;
    const levelEmoji = this.getLevelEmoji(level);
    return `${levelEmoji} [${time}][${tag}]`;
  }

  private getLevelEmoji(level: LogLevel): string {
    switch (level) {
      case 'debug':
        return '🔍';
      case 'info':
        return 'ℹ️';
      case 'warn':
        return '⚠️';
      case 'error':
        return '❌';
    }
  }

  private getConsoleFn(level: LogLevel): typeof console.log {
    switch (level) {
      case 'debug':
        return console.debug;
      case 'info':
        return console.info;
      case 'warn':
        return console.warn;
      case 'error':
        return console.error;
    }
  }

  private addToHistory(entry: LogEntry): void {
    this.logHistory.push(entry);

    // Limit history size
    if (this.logHistory.length > this.maxLogHistory) {
      this.logHistory.shift();
    }
  }
}

export const Logger = LoggerClass.getInstance();

