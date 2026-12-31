# BEAST JARVIS — Controlled Autonomy

This directory defines the BEAST workforce registry and its governance baseline.

## Canonical workforce
- 1 master agent: BEAST JARVIS
- 9 specialist agents: Finance, Inventory, Market Watch, Marketing, Sales, Customer Care, Tech, BEAST Coach and Auditor
- 23 specialist skills: see `registry.json`

## Operating model
Controlled Autonomy. Agents may research, analyse, calculate, draft, coordinate and verify within their authorised data scope. The founder retains authority over sensitive external or business-changing actions.

## Approval-required actions
External communications, publishing, pricing changes, purchases, payments, spending, financial or inventory mutations, production deployment, production migrations, and permission/credential changes require explicit, action-specific founder approval.

Silence is not approval. Prior approval does not authorise a new action. Auditor verification is not founder approval.

## Project isolation
Storefront, BEAST AI, Mini Beast, BEAST Coach, HULKV1 and METAAA remain separate workspaces. Access must be scoped; no implicit cross-project data access is permitted. Storefront implementation remains on its isolated staging branch; production is out of scope.

## Runtime safety
The existing JARVIS bridge has a default read-only tool gate. Keep write mode disabled. Do not treat the registry in this directory as proof that agents are deployed or active. Do not enable broad write mode as a substitute for an action-level approval gate.

## Phase 1 scope
This commit establishes version-controlled registry and permission definitions only. It does not create database tables, provision services, deploy software, activate agents, or change production.

## Next implementation gates
1. Review the registry against existing skills and workforce identities.
2. Add schema validation and automated tests for counts, references, unique IDs and approval-required actions.
3. Design an action-level approval service with immutable audit records.
4. Integrate staging-only mission routing.
5. Run adversarial permission tests before any runtime activation.
