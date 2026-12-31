import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import test from 'node:test'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const registry = JSON.parse(readFileSync(resolve(root, 'beast/registry.json'), 'utf8'))
const permissions = JSON.parse(readFileSync(resolve(root, 'beast/permissions.json'), 'utf8'))

test('BEAST workforce has one master and nine specialist agents', () => {
  assert.equal(registry.counts.master_agents, 1)
  assert.equal(registry.counts.specialist_agents, 9)
  assert.equal(registry.counts.total_agents, 10)
  assert.equal(registry.agents.length, 10)
  assert.equal(registry.agents.filter((agent) => agent.type === 'master').length, 1)
})

test('all 23 skill IDs are unique and assigned to an agent', () => {
  assert.equal(registry.skills.length, 23)
  const ids = registry.skills.map((skill) => skill.id)
  assert.equal(new Set(ids).size, 23)
  const known = new Set(ids)
  const assigned = new Set(registry.agents.flatMap((agent) => agent.skills))
  for (const skillId of assigned) assert.ok(known.has(skillId), `Unknown skill: ${skillId}`)
  for (const skillId of known) assert.ok(assigned.has(skillId), `Unassigned skill: ${skillId}`)
})

test('agent IDs are unique and every agent has a purpose', () => {
  const ids = registry.agents.map((agent) => agent.id)
  assert.equal(new Set(ids).size, registry.agents.length)
  for (const agent of registry.agents) {
    assert.ok(agent.name)
    assert.ok(agent.purpose)
    assert.ok(agent.skills.length > 0)
  }
})

test('controlled autonomy defaults to deny and gates sensitive actions', () => {
  assert.equal(permissions.mode, 'controlled_autonomy')
  assert.equal(permissions.default, 'deny')
  for (const action of [
    'send_or_publish_any_external_content',
    'contact_customers_or_suppliers',
    'change_prices_or_discounts',
    'purchase_or_order_goods',
    'make_or_authorise_payments',
    'spend_or_commit_funds',
    'modify_inventory_or_financial_records',
    'deploy_to_production',
    'run_production_migrations',
    'change_access_permissions_or_credentials',
  ]) assert.ok(permissions.require_founder_approval.includes(action), `Missing approval gate: ${action}`)
})

test('project boundaries remain explicitly separated', () => {
  const projects = registry.project_boundaries.map((entry) => entry.project)
  for (const project of [
    'BEAST Protein Hub Storefront',
    'BEAST AI',
    'Mini Beast',
    'BEAST Coach',
    'HULKV1',
    'METAAA',
  ]) assert.ok(projects.includes(project), `Missing project boundary: ${project}`)
})
