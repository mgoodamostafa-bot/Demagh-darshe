/**
 * AgentLogger - Structured Logging for Agent Operations
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  component: string;
  message: string;
  details?: any;
}

export class AgentLogger {
  private static instance: AgentLogger;
  private logs: LogEntry[] = [];
  private maxLogs = 500;

  private constructor() {}

  public static getInstance(): AgentLogger {
    if (!AgentLogger.instance) {
      AgentLogger.instance = new AgentLogger();
    }
    return AgentLogger.instance;
  }

  public log(level: LogLevel, component: string, message: string, details?: any) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      component,
      message,
      details,
    };
    this.logs.unshift(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    if (process.env.NODE_ENV !== 'production') {
      const consoleMsg = `[AI-AGENT][${entry.component}][${level.toUpperCase()}] ${message}`;
      if (level === 'error') console.error(consoleMsg, details || '');
      else if (level === 'warn') console.warn(consoleMsg, details || '');
      else console.log(consoleMsg, details || '');
    }
  }

  public debug(component: string, message: string, details?: any) {
    this.log('debug', component, message, details);
  }

  public info(component: string, message: string, details?: any) {
    this.log('info', component, message, details);
  }

  public warn(component: string, message: string, details?: any) {
    this.log('warn', component, message, details);
  }

  public error(component: string, message: string, details?: any) {
    this.log('error', component, message, details);
  }

  public getLogs(): LogEntry[] {
    return [...this.logs];
  }

  public clearLogs() {
    this.logs = [];
  }
}
