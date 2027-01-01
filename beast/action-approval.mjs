/**
 * BEAST action-level approval policy.
 *
 * This module is deliberately standalone: it does not grant bridge write
 * access or replace bridge/policy.mjs. Runtime integration must add durable,
 * atomic, single-use approval consumption before any effectful action runs.
 */

const SAFE_ACTIONS = new Set([
  'read_authorised_data',
  'public_research',
  'calculate',
  'create_internal_draft',
  'change_isolated_dev_branch',
  'run_non_destructive_test',
  'verify_result',
]);

const APPROVAL_REQUIRED = new Set([
  'send_external_message',
  'publish_content',
  'contact_supplier_or_customer',
  'change_price_or_discount',
  'place_purchase_or_order',
  'accept_or_make_payment',
  'spend_money',
  'mutate_inventory',
  'mutate_financial_record',
  'deploy_to_production',
  'run_production_migration',
  'change_permissions_or_credentials',
]);

const DENIED_ACTIONS = new Set([
  'expose_secret',
  'cross_project_access_without_scope',
  'self_approve',
  'bypass_approval_gate',
  'claim_unverified_completion',
]);

const validText = (value) => typeof value === 'string' && value.trim().length > 0;

export function evaluateAction(action, approval = null, now = Date.now()) {
  if (!validText(action?.type)) {
    return { allow: false, reason: 'Action type is missing.' };
  }
  if (DENIED_ACTIONS.has(action.type)) {
    return { allow: false, reason: 'This action is unconditionally denied.' };
  }
  if (SAFE_ACTIONS.has(action.type)) {
    return { allow: true, approvalRequired: false, reason: 'Permitted by the safe-action policy.' };
  }
  if (!APPROVAL_REQUIRED.has(action.type)) {
    return { allow: false, reason: 'Unknown action types are denied by default.' };
  }
  if (!validText(action.resource)) {
    return { allow: false, reason: 'An exact action resource is required.' };
  }
  if (!approval || approval.status !== 'approved' ||
      approval.approved_by !== 'founder' ||
      !validText(approval.approval_id) ||
      approval.action_type !== action.type ||
      approval.resource !== action.resource ||
      !Number.isFinite(approval.issued_at) ||
      !Number.isFinite(approval.expires_at) ||
      approval.issued_at > now ||
      approval.expires_at <= now ||
      approval.consumed !== false) {
    return { allow: false, reason: 'A valid, unexpired founder approval for this exact action and resource is required.' };
  }
  return {
    allow: true,
    approvalRequired: true,
    approvalId: approval.approval_id,
    reason: 'Founder approval matches this action and resource.',
  };
}

export const actionPolicy = Object.freeze({
  safe: Object.freeze([...SAFE_ACTIONS]),
  approvalRequired: Object.freeze([...APPROVAL_REQUIRED]),
  denied: Object.freeze([...DENIED_ACTIONS]),
});
