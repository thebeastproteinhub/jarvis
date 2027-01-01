import { test } from 'node:test'
import assert from 'node:assert/strict'
import { actionPolicy, evaluateAction } from '../beast/action-approval.mjs'

const now = 1_800_000_000_000
const approval = {
  status: 'approved',
  approved_by: 'founder',
  approval_id: 'approval-001',
  action_type: 'change_price_or_discount',
  resource: 'SKU:BEAST-WHEY-001',
  issued_at: now - 1_000,
  expires_at: now + 60_000,
  consumed: false,
}

test('safe internal actions are allowed without an approval', () => {
  for (const type of actionPolicy.safe) {
    assert.equal(evaluateAction({ type }, null, now).allow, true, type)
  }
})

test('effectful actions require exact founder approval', () => {
  const action = { type: approval.action_type, resource: approval.resource }
  assert.equal(evaluateAction(action, null, now).allow, false)
  assert.equal(evaluateAction(action, approval, now).allow, true)
  assert.equal(evaluateAction({ ...action, resource: 'SKU:OTHER' }, approval, now).allow, false)
  assert.equal(evaluateAction({ ...action, type: 'publish_content' }, approval, now).allow, false)
})

test('expired, future, consumed and non-founder approvals are refused', () => {
  const action = { type: approval.action_type, resource: approval.resource }
  assert.equal(evaluateAction(action, { ...approval, expires_at: now }, now).allow, false)
  assert.equal(evaluateAction(action, { ...approval, issued_at: now + 1 }, now).allow, false)
  assert.equal(evaluateAction(action, { ...approval, consumed: true }, now).allow, false)
  assert.equal(evaluateAction(action, { ...approval, approved_by: 'agent' }, now).allow, false)
})

test('unknown and unconditionally denied actions fail closed', () => {
  assert.equal(evaluateAction({ type: 'invented_action' }, null, now).allow, false)
  for (const type of actionPolicy.denied) {
    assert.equal(evaluateAction({ type }, approval, now).allow, false, type)
  }
})

test('effectful action without an exact resource is refused', () => {
  assert.equal(evaluateAction({ type: 'spend_money' }, approval, now).allow, false)
})
