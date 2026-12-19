// The shared Manage forms stop polling when the answer can't change any more
import cpu from '../../../../runtime_support/forms/drona_info_cpu_chart.json';
import gpu from '../../../../runtime_support/forms/drona_info_gpu_chart.json';
import scopes from '../../../../runtime_support/forms/drona_scopes.json';
import { evaluateCondition } from '../../utils/conditionEvaluator';

const polls = (element, values) =>
  !!evaluateCondition(element.refreshWhile, Object.entries(values).map(([name, value]) => ({ name, value })));

test.each([
  ['cpu', cpu.drona_hidden_cpu_chart_check],
  ['gpu', gpu.drona_hidden_gpu_chart_check],
])('%s monitoring check: only while a sample can still come', (kind, check) => {
  const field = `drona_${kind}_monitor_active`;
  expect(check.name).toBe(field);
  expect(polls(check, { [field]: '', drona_status: 'PENDING' })).toBe(true);
  expect(polls(check, { [field]: 'INACTIVE', drona_status: 'RUNNING' })).toBe(true);
  expect(polls(check, { [field]: 'OFF', drona_status: 'RUNNING' })).toBe(false);
  expect(polls(check, { [field]: 'ACTIVE', drona_status: 'RUNNING' })).toBe(false);
  expect(polls(check, { [field]: 'INACTIVE', drona_status: 'DONE' })).toBe(false);
});

test('job picker: until all jobs are done and accounting knows how they ended', () => {
  const picker = scopes.drona_job_scope;
  expect(polls(picker, {})).toBe(true); // page without a workflow status
  expect(polls(picker, { drona_workflow_status: 'RUNNING' })).toBe(true);
  expect(polls(picker, { drona_workflow_status: 'DONE', drona_workflow_result: 'UNKNOWN' })).toBe(true);
  expect(polls(picker, { drona_workflow_status: 'DONE', drona_workflow_result: 'COMPLETED' })).toBe(false);
});

test('node picker: until the selected job is done', () => {
  expect(polls(scopes.drona_node_scope, { drona_status: 'RUNNING' })).toBe(true);
  expect(polls(scopes.drona_node_scope, { drona_status: 'DONE' })).toBe(false);
});
