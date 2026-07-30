export interface TelemetryRecord {
  id: string;
  type: 'skill' | 'tool' | 'pipeline' | 'orchestration';
  targetId: string;
  status: 'success' | 'failure' | 'cancelled';
  durationMs: number;
  inputTokens?: number;
  outputTokens?: number;
  provider?: string;
  modelId?: string;
  error?: string;
  timestamp: number;
}

export interface PlatformDiagnostics {
  totalExecutions: number;
  successRate: number;
  failureRate: number;
  avgLatencyMs: number;
  accumulatedCostUsd: number;
  popularModels: Record<string, number>;
  popularSkills: Record<string, number>;
  popularTools: Record<string, number>;
}

export class TelemetryEngine {
  private static instance: TelemetryEngine;
  private records: TelemetryRecord[] = [];
  private readonly MAX_RECORDS = 1000;

  private constructor() {
    this.loadState();
  }

  public static getInstance(): TelemetryEngine {
    if (!TelemetryEngine.instance) {
      TelemetryEngine.instance = new TelemetryEngine();
    }
    return TelemetryEngine.instance;
  }

  private loadState() {
    const saved = localStorage.getItem('demagh_darsh_telemetry');
    if (saved) {
      try {
        this.records = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to load telemetry logs', e);
      }
    }
  }

  private persistState() {
    try {
      localStorage.setItem('demagh_darsh_telemetry', JSON.stringify(this.records.slice(-100)));
    } catch (e) {
      console.warn('Persisting telemetry failed (likely full quota)', e);
    }
  }

  /**
   * Log an operational event in the platform
   */
  public logEvent(record: Omit<TelemetryRecord, 'id' | 'timestamp'>): void {
    const fullRecord: TelemetryRecord = {
      ...record,
      id: `tel_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
    };

    this.records.push(fullRecord);

    if (this.records.length > this.MAX_RECORDS) {
      this.records.shift();
    }

    this.persistState();
  }

  public getRecords(): TelemetryRecord[] {
    return [...this.records];
  }

  /**
   * Get analytical diagnostics for the platform developer dashboard
   */
  public getDiagnostics(): PlatformDiagnostics {
    const total = this.records.length;
    if (total === 0) {
      return {
        totalExecutions: 0,
        successRate: 100,
        failureRate: 0,
        avgLatencyMs: 0,
        accumulatedCostUsd: 0,
        popularModels: {},
        popularSkills: {},
        popularTools: {},
      };
    }

    const successes = this.records.filter((r) => r.status === 'success').length;
    const failures = this.records.filter((r) => r.status === 'failure').length;

    let latencySum = 0;
    let totalEstimatedCost = 0;

    const popularModels: Record<string, number> = {};
    const popularSkills: Record<string, number> = {};
    const popularTools: Record<string, number> = {};

    for (const r of this.records) {
      latencySum += r.durationMs;

      // Calculate cost estimate for token usage
      if (r.inputTokens && r.outputTokens && r.modelId) {
        const isPro = r.modelId.includes('pro');
        const cost = (r.inputTokens * (isPro ? 0.00000125 : 0.00000015)) + 
                     (r.outputTokens * (isPro ? 0.000005 : 0.0000006));
        totalEstimatedCost += cost;
      }

      if (r.modelId) {
        popularModels[r.modelId] = (popularModels[r.modelId] || 0) + 1;
      }

      if (r.type === 'skill') {
        popularSkills[r.targetId] = (popularSkills[r.targetId] || 0) + 1;
      } else if (r.type === 'tool') {
        popularTools[r.targetId] = (popularTools[r.targetId] || 0) + 1;
      }
    }

    return {
      totalExecutions: total,
      successRate: (successes / total) * 100,
      failureRate: (failures / total) * 100,
      avgLatencyMs: latencySum / total,
      accumulatedCostUsd: totalEstimatedCost,
      popularModels,
      popularSkills,
      popularTools,
    };
  }

  public clearLogs(): void {
    this.records = [];
    localStorage.removeItem('demagh_darsh_telemetry');
  }
}

export const telemetryEngine = TelemetryEngine.getInstance();
export const auditEngine = telemetryEngine; // Alias for audit compliance
export const metricsCollector = telemetryEngine; // Alias for metric collections
