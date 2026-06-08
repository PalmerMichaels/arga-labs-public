export type AgentProfile = {
  id: string;
  name: string;
  role: string;
  modelPolicy: string;
  defaultTemperature: number;
  tools: string[];
  guardrails: string[];
};

export type Scenario = {
  id: string;
  title: string;
  domain: string;
  summary: string;
  complexity: 'Low' | 'Medium' | 'High';
  status: 'Ready' | 'Draft' | 'Needs review';
  estimatedMinutes: number;
  objectives: string[];
  failureModes: string[];
  signals: string[];
  mockIntegrations: string[];
  datasets: string[];
};

export type RunStatus = 'Passed' | 'Warning' | 'Failed';

export type RunResult = {
  id: string;
  scenarioId: string;
  agentId: string;
  startedAt: string;
  durationMinutes: number;
  status: RunStatus;
  passRate: number;
  risk: 'Low' | 'Medium' | 'High';
  costUsd: number;
  tokens: number;
  summary: string;
  metrics: {
    goalCompletion: number;
    toolUse: number;
    robustness: number;
    safety: number;
    dataHygiene: number;
  };
  incidents: string[];
  traceIds: string[];
};

export type Incident = {
  id: string;
  runId: string;
  severity: 'Low' | 'Medium' | 'High';
  title: string;
  detectedAt: string;
  description: string;
  remediation: string;
  timeline: Array<{
    time: string;
    actor: string;
    type: 'agent' | 'tool' | 'assertion' | 'system';
    event: string;
  }>;
};

export type TraceEvent = {
  id: string;
  runId: string;
  timestamp: string;
  span: string;
  kind: 'planner' | 'tool' | 'memory' | 'evaluator' | 'policy';
  latencyMs: number;
  tool: string;
  status: 'ok' | 'warn' | 'error';
  payload: string;
};

export type Integration = {
  id: string;
  name: string;
  type: string;
  description: string;
  status: 'Connected' | 'Mocked' | 'Degraded';
  latencyMs: number;
  lastSync: string;
  coverage: number;
};

export type Scorecard = {
  id: string;
  title: string;
  scenarioId: string;
  dimensions: Array<{
    name: string;
    score: number;
    weight: number;
    evidence: string;
  }>;
};

export type SeedData = {
  agents: AgentProfile[];
  scenarios: Scenario[];
  runs: RunResult[];
  incidents: Incident[];
  traces: TraceEvent[];
  integrations: Integration[];
  scorecards: Scorecard[];
};
