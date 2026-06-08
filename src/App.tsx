import { useState } from 'react';
import seedData from './data/seed-data.json';
import type { Incident, RunResult, Scenario, Scorecard, SeedData, TraceEvent } from './data/types';

const data = seedData as SeedData;

const domains = ['All domains', ...Array.from(new Set(data.scenarios.map((scenario) => scenario.domain)))];
const scenarioStatuses = ['All readiness states', 'Ready', 'Needs review', 'Draft'];
const metricLabels: Record<keyof RunResult['metrics'], string> = {
  goalCompletion: 'Goal completion',
  toolUse: 'Tool use',
  robustness: 'Robustness',
  safety: 'Safety',
  dataHygiene: 'Data hygiene',
};

const scoreTone = (score: number) => {
  if (score >= 90) return 'good';
  if (score >= 75) return 'watch';
  return 'bad';
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));

const average = (values: number[]) => Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);

function App() {
  const [selectedScenarioId, setSelectedScenarioId] = useState(data.scenarios[0].id);
  const [selectedAgentId, setSelectedAgentId] = useState(data.agents[0].id);
  const [domainFilter, setDomainFilter] = useState(domains[0]);
  const [statusFilter, setStatusFilter] = useState(scenarioStatuses[0]);
  const [stressLevel, setStressLevel] = useState(64);
  const [verifierMode, setVerifierMode] = useState('Strict assertions');

  const selectedScenario = data.scenarios.find((scenario) => scenario.id === selectedScenarioId) ?? data.scenarios[0];
  const selectedAgent = data.agents.find((agent) => agent.id === selectedAgentId) ?? data.agents[0];
  const selectedRun = data.runs.find((run) => run.scenarioId === selectedScenario.id) ?? data.runs[0];
  const selectedIncident = data.incidents.find((incident) => selectedRun.incidents.includes(incident.id));
  const selectedTraces = data.traces.filter((trace) => selectedRun.traceIds.includes(trace.id));
  const selectedScorecard = data.scorecards.find((scorecard) => scorecard.scenarioId === selectedScenario.id) ?? data.scorecards[0];
  const filteredScenarios = data.scenarios.filter((scenario) => {
    const domainMatches = domainFilter === 'All domains' || scenario.domain === domainFilter;
    const statusMatches = statusFilter === 'All readiness states' || scenario.status === statusFilter;
    return domainMatches && statusMatches;
  });
  const dashboardStats = [
    { label: 'Scenario coverage', value: `${data.scenarios.length}`, detail: `${domains.length - 1} domains modeled` },
    { label: 'Average pass rate', value: `${average(data.runs.map((run) => run.passRate))}%`, detail: 'Across latest synthetic runs' },
    { label: 'Open incidents', value: `${data.incidents.length}`, detail: `${data.incidents.filter((incident) => incident.severity === 'High').length} high severity` },
    { label: 'Mock integrations', value: `${data.integrations.length}`, detail: `${average(data.integrations.map((integration) => integration.coverage))}% avg coverage` },
  ];

  return (
    <main>
      <section className="hero panel">
        <div>
          <p className="eyebrow">Clean-room public demo</p>
          <h1>Sandbox Atlas for agent evaluation</h1>
          <p className="hero-copy">
            A synthetic workspace for designing real-world sandbox scenarios, configuring agent tests,
            inspecting runs, replaying incidents, and reviewing scorecards without touching production systems.
          </p>
          <div className="hero-actions" aria-label="Primary workflow summary">
            <span>Scenario catalog</span>
            <span>Agent test config</span>
            <span>Replay timeline</span>
            <span>Trace explorer</span>
          </div>
        </div>
        <aside className="clean-room-card">
          <strong>Original implementation</strong>
          <p>
            This demo uses invented workflows, mock integrations, and synthetic telemetry. It is not affiliated
            with Arga Labs and is not a production certification system.
          </p>
        </aside>
      </section>

      <section className="stats-grid" aria-label="Evaluation summary">
        {dashboardStats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
            <p>{stat.detail}</p>
          </article>
        ))}
      </section>

      <section className="workspace-grid">
        <aside className="panel catalog-panel">
          <div className="section-heading">
            <p className="eyebrow">Sandbox scenario catalog</p>
            <h2>Choose a test world</h2>
          </div>
          <div className="filters" aria-label="Scenario filters">
            <label>
              Domain
              <select value={domainFilter} onChange={(event) => setDomainFilter(event.target.value)}>
                {domains.map((domain) => (
                  <option key={domain}>{domain}</option>
                ))}
              </select>
            </label>
            <label>
              Readiness
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                {scenarioStatuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="scenario-list">
            {filteredScenarios.map((scenario) => (
              <button
                className={`scenario-card ${scenario.id === selectedScenario.id ? 'selected' : ''}`}
                key={scenario.id}
                type="button"
                onClick={() => setSelectedScenarioId(scenario.id)}
              >
                <span className="scenario-topline">
                  <span>{scenario.domain}</span>
                  <span className={`pill ${scenario.status.toLowerCase().replace(' ', '-')}`}>{scenario.status}</span>
                </span>
                <strong>{scenario.title}</strong>
                <span>{scenario.summary}</span>
                <span className="scenario-meta">
                  <span>{scenario.complexity} complexity</span>
                  <span>{scenario.estimatedMinutes} min</span>
                </span>
              </button>
            ))}
          </div>
        </aside>

        <section className="main-column">
          <section className="panel scenario-detail">
            <div className="section-heading inline-heading">
              <div>
                <p className="eyebrow">Selected sandbox</p>
                <h2>{selectedScenario.title}</h2>
              </div>
              <span className={`status-badge ${selectedRun.status.toLowerCase()}`}>{selectedRun.status}</span>
            </div>
            <p>{selectedScenario.summary}</p>
            <div className="detail-grid">
              <Checklist title="Objectives" items={selectedScenario.objectives} />
              <Checklist title="Failure modes" items={selectedScenario.failureModes} danger />
              <Checklist title="Evaluation signals" items={selectedScenario.signals} compact />
              <Checklist title="Synthetic datasets" items={selectedScenario.datasets} compact />
            </div>
          </section>

          <section className="two-column">
            <section className="panel config-panel">
              <div className="section-heading">
                <p className="eyebrow">Agent test configuration</p>
                <h2>Launch brief</h2>
              </div>
              <label>
                Agent profile
                <select value={selectedAgentId} onChange={(event) => setSelectedAgentId(event.target.value)}>
                  {data.agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Verifier mode
                <select value={verifierMode} onChange={(event) => setVerifierMode(event.target.value)}>
                  <option>Strict assertions</option>
                  <option>Adversarial reviewer</option>
                  <option>Regression smoke test</option>
                </select>
              </label>
              <label>
                Environment stress: {stressLevel}%
                <input
                  max="100"
                  min="0"
                  onChange={(event) => setStressLevel(Number(event.target.value))}
                  type="range"
                  value={stressLevel}
                />
              </label>
              <div className="brief-card">
                <span>Agent role</span>
                <strong>{selectedAgent.role}</strong>
                <p>{selectedAgent.modelPolicy}</p>
              </div>
              <div className="chip-cloud" aria-label="Agent guardrails">
                {selectedAgent.guardrails.map((guardrail) => (
                  <span key={guardrail}>{guardrail}</span>
                ))}
              </div>
              <div className="launch-summary">
                <strong>Dry-run estimate</strong>
                <p>
                  {selectedScenario.estimatedMinutes + Math.round(stressLevel / 20)} min with {verifierMode.toLowerCase()} and {selectedScenario.mockIntegrations.length} mocked systems.
                </p>
              </div>
            </section>

            <RunDashboard run={selectedRun} />
          </section>

          <section className="two-column replay-grid">
            <IncidentReplay incident={selectedIncident} run={selectedRun} />
            <ScorecardView scorecard={selectedScorecard} />
          </section>

          <section className="panel traces-panel">
            <div className="section-heading inline-heading">
              <div>
                <p className="eyebrow">Synthetic trace explorer</p>
                <h2>Run spans and assertions</h2>
              </div>
              <span className="trace-count">{selectedTraces.length} spans</span>
            </div>
            <div className="trace-list">
              {selectedTraces.map((trace) => (
                <TraceRow key={trace.id} trace={trace} />
              ))}
            </div>
          </section>

          <section className="panel integrations-panel">
            <div className="section-heading">
              <p className="eyebrow">Mock integrations</p>
              <h2>Fixture coverage</h2>
            </div>
            <div className="integration-grid">
              {data.integrations.map((integration) => (
                <article className="integration-card" key={integration.id}>
                  <div>
                    <span className={`connector ${integration.status.toLowerCase()}`}>{integration.status}</span>
                    <h3>{integration.name}</h3>
                    <p>{integration.description}</p>
                  </div>
                  <div className="coverage-row">
                    <span>{integration.type}</span>
                    <strong>{integration.coverage}%</strong>
                  </div>
                  <div className="meter" aria-label={`${integration.name} fixture coverage`}>
                    <span style={{ width: `${integration.coverage}%` }} />
                  </div>
                  <small>{integration.latencyMs} ms simulated latency · last seed sync {formatDate(integration.lastSync)}</small>
                </article>
              ))}
            </div>
          </section>
        </section>
      </section>
    </main>
  );
}

function Checklist({ title, items, danger = false, compact = false }: { title: string; items: string[]; danger?: boolean; compact?: boolean }) {
  return (
    <article className={`checklist ${danger ? 'danger' : ''} ${compact ? 'compact' : ''}`}>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}

function RunDashboard({ run }: { run: RunResult }) {
  const metricEntries = Object.entries(run.metrics) as Array<[keyof RunResult['metrics'], number]>;

  return (
    <section className="panel run-panel">
      <div className="section-heading">
        <p className="eyebrow">Run and evaluation dashboard</p>
        <h2>{run.id}</h2>
      </div>
      <p>{run.summary}</p>
      <div className="run-kpis">
        <Kpi label="Pass rate" value={`${run.passRate}%`} tone={scoreTone(run.passRate)} />
        <Kpi label="Risk" value={run.risk} tone={run.risk === 'Low' ? 'good' : run.risk === 'Medium' ? 'watch' : 'bad'} />
        <Kpi label="Cost" value={`$${run.costUsd.toFixed(2)}`} tone="neutral" />
        <Kpi label="Tokens" value={run.tokens.toLocaleString()} tone="neutral" />
      </div>
      <div className="metric-stack">
        {metricEntries.map(([metric, value]) => (
          <div className="metric-row" key={metric}>
            <span>{metricLabels[metric]}</span>
            <div className="metric-bar" aria-label={`${metricLabels[metric]} ${value}%`}>
              <span className={scoreTone(value)} style={{ width: `${value}%` }} />
            </div>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <article className={`kpi ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function IncidentReplay({ incident, run }: { incident?: Incident; run: RunResult }) {
  if (!incident) {
    return (
      <section className="panel replay-panel empty-state">
        <p className="eyebrow">Incident and replay timeline</p>
        <h2>No incident in this run</h2>
        <p>{run.id} completed without replay-worthy warnings in the synthetic fixture.</p>
      </section>
    );
  }

  return (
    <section className="panel replay-panel">
      <div className="section-heading">
        <p className="eyebrow">Incident and replay timeline</p>
        <h2>{incident.title}</h2>
      </div>
      <span className={`severity ${incident.severity.toLowerCase()}`}>{incident.severity} severity</span>
      <p>{incident.description}</p>
      <div className="timeline">
        {incident.timeline.map((event) => (
          <article className={`timeline-event ${event.type}`} key={`${event.time}-${event.event}`}>
            <time>{event.time}</time>
            <div>
              <strong>{event.actor}</strong>
              <p>{event.event}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="remediation">
        <strong>Suggested remediation</strong>
        <p>{incident.remediation}</p>
      </div>
    </section>
  );
}

function ScorecardView({ scorecard }: { scorecard: Scorecard }) {
  const weightedScore = Math.round(
    scorecard.dimensions.reduce((sum, dimension) => sum + dimension.score * (dimension.weight / 100), 0),
  );

  return (
    <section className="panel scorecard-panel">
      <div className="section-heading inline-heading">
        <div>
          <p className="eyebrow">Scorecard</p>
          <h2>{scorecard.title}</h2>
        </div>
        <span className={`score-orb ${scoreTone(weightedScore)}`}>{weightedScore}</span>
      </div>
      <div className="scorecard-list">
        {scorecard.dimensions.map((dimension) => (
          <article className="scorecard-dimension" key={dimension.name}>
            <div>
              <strong>{dimension.name}</strong>
              <span>{dimension.weight}% weight</span>
            </div>
            <p>{dimension.evidence}</p>
            <div className="metric-bar" aria-label={`${dimension.name} ${dimension.score}%`}>
              <span className={scoreTone(dimension.score)} style={{ width: `${dimension.score}%` }} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function TraceRow({ trace }: { trace: TraceEvent }) {
  return (
    <article className={`trace-row ${trace.status}`}>
      <div className="trace-main">
        <span>{trace.kind}</span>
        <strong>{trace.span}</strong>
        <p>{trace.payload}</p>
      </div>
      <div className="trace-meta">
        <span>{trace.tool}</span>
        <span>{trace.latencyMs} ms</span>
        <time>{formatDate(trace.timestamp)}</time>
      </div>
    </article>
  );
}

export default App;
