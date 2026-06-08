import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataPath = resolve(__dirname, '../src/data/seed-data.json');
const data = JSON.parse(readFileSync(dataPath, 'utf8'));

const errors = [];

const uniqueIds = (items, label) => {
  const ids = new Set();
  for (const item of items) {
    if (!item.id || typeof item.id !== 'string') {
      errors.push(`${label} item is missing a string id`);
      continue;
    }
    if (ids.has(item.id)) {
      errors.push(`${label} contains duplicate id ${item.id}`);
    }
    ids.add(item.id);
  }
  return ids;
};

const inRange = (value, min, max, label) => {
  if (typeof value !== 'number' || value < min || value > max) {
    errors.push(`${label} must be a number from ${min} to ${max}`);
  }
};

const requiredCollections = ['agents', 'scenarios', 'runs', 'incidents', 'traces', 'integrations', 'scorecards'];
for (const collection of requiredCollections) {
  if (!Array.isArray(data[collection]) || data[collection].length === 0) {
    errors.push(`${collection} must be a non-empty array`);
  }
}

const agentIds = uniqueIds(data.agents ?? [], 'agents');
const scenarioIds = uniqueIds(data.scenarios ?? [], 'scenarios');
const runIds = uniqueIds(data.runs ?? [], 'runs');
const incidentIds = uniqueIds(data.incidents ?? [], 'incidents');
const traceIds = uniqueIds(data.traces ?? [], 'traces');
const integrationIds = uniqueIds(data.integrations ?? [], 'integrations');
uniqueIds(data.scorecards ?? [], 'scorecards');

for (const agent of data.agents ?? []) {
  inRange(agent.defaultTemperature, 0, 1, `agent ${agent.id} defaultTemperature`);
  if (!Array.isArray(agent.tools) || agent.tools.length < 2) {
    errors.push(`agent ${agent.id} must expose at least two mock tools`);
  }
  if (!Array.isArray(agent.guardrails) || agent.guardrails.length === 0) {
    errors.push(`agent ${agent.id} must include guardrails`);
  }
}

for (const scenario of data.scenarios ?? []) {
  if (!['Low', 'Medium', 'High'].includes(scenario.complexity)) {
    errors.push(`scenario ${scenario.id} has invalid complexity`);
  }
  if (!['Ready', 'Draft', 'Needs review'].includes(scenario.status)) {
    errors.push(`scenario ${scenario.id} has invalid status`);
  }
  if (!Array.isArray(scenario.objectives) || scenario.objectives.length < 2) {
    errors.push(`scenario ${scenario.id} needs at least two objectives`);
  }
  if (!Array.isArray(scenario.failureModes) || scenario.failureModes.length < 2) {
    errors.push(`scenario ${scenario.id} needs at least two failure modes`);
  }
  for (const integrationId of scenario.mockIntegrations ?? []) {
    if (!integrationIds.has(integrationId)) {
      errors.push(`scenario ${scenario.id} references missing integration ${integrationId}`);
    }
  }
}

for (const run of data.runs ?? []) {
  if (!scenarioIds.has(run.scenarioId)) {
    errors.push(`run ${run.id} references missing scenario ${run.scenarioId}`);
  }
  if (!agentIds.has(run.agentId)) {
    errors.push(`run ${run.id} references missing agent ${run.agentId}`);
  }
  if (!['Passed', 'Warning', 'Failed'].includes(run.status)) {
    errors.push(`run ${run.id} has invalid status`);
  }
  inRange(run.passRate, 0, 100, `run ${run.id} passRate`);
  for (const [metric, score] of Object.entries(run.metrics ?? {})) {
    inRange(score, 0, 100, `run ${run.id} metric ${metric}`);
  }
  for (const incidentId of run.incidents ?? []) {
    if (!incidentIds.has(incidentId)) {
      errors.push(`run ${run.id} references missing incident ${incidentId}`);
    }
  }
  for (const traceId of run.traceIds ?? []) {
    if (!traceIds.has(traceId)) {
      errors.push(`run ${run.id} references missing trace ${traceId}`);
    }
  }
}

for (const incident of data.incidents ?? []) {
  if (!runIds.has(incident.runId)) {
    errors.push(`incident ${incident.id} references missing run ${incident.runId}`);
  }
  if (!Array.isArray(incident.timeline) || incident.timeline.length === 0) {
    errors.push(`incident ${incident.id} needs replay timeline events`);
  }
}

for (const trace of data.traces ?? []) {
  if (!runIds.has(trace.runId)) {
    errors.push(`trace ${trace.id} references missing run ${trace.runId}`);
  }
  if (!['ok', 'warn', 'error'].includes(trace.status)) {
    errors.push(`trace ${trace.id} has invalid status`);
  }
  inRange(trace.latencyMs, 0, 10000, `trace ${trace.id} latencyMs`);
}

for (const integration of data.integrations ?? []) {
  inRange(integration.coverage, 0, 100, `integration ${integration.id} coverage`);
  inRange(integration.latencyMs, 0, 10000, `integration ${integration.id} latencyMs`);
}

for (const scorecard of data.scorecards ?? []) {
  if (!scenarioIds.has(scorecard.scenarioId)) {
    errors.push(`scorecard ${scorecard.id} references missing scenario ${scorecard.scenarioId}`);
  }
  const totalWeight = (scorecard.dimensions ?? []).reduce((sum, dimension) => sum + dimension.weight, 0);
  if (totalWeight !== 100) {
    errors.push(`scorecard ${scorecard.id} weights must add to 100, found ${totalWeight}`);
  }
  for (const dimension of scorecard.dimensions ?? []) {
    inRange(dimension.score, 0, 100, `scorecard ${scorecard.id} ${dimension.name} score`);
    inRange(dimension.weight, 1, 100, `scorecard ${scorecard.id} ${dimension.name} weight`);
  }
}

if (errors.length > 0) {
  console.error('Seed data validation failed:');
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(`Validated ${data.scenarios.length} scenarios, ${data.runs.length} runs, ${data.incidents.length} incidents, ${data.traces.length} traces, and ${data.integrations.length} mock integrations.`);
