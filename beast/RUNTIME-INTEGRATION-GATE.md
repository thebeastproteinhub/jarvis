# Runtime integration gate

Status: design-only. The standalone action policy is not wired into the bridge.

## Current enforcement

- `bridge/server.mjs` derives `ALLOW_WRITES` from `JARVIS_ALLOW_WRITES=1` or `--writes`.
- `enforcePolicy` runs `checkToolUse` from `bridge/policy.mjs` in the SDK `PreToolUse` hook.
- `canUseTool` is a second gate, not the only enforcement point.
- `builtinTools(ALLOW_WRITES)` changes which built-ins are offered.
- `chromeServer({ allowWrites: ALLOW_WRITES })` conditionally exposes browser actions.
- The standalone `beast/action-approval.mjs` currently has no caller and grants no bridge permission.

## Why the policy must not be connected by a broad name heuristic

MCP tool names are not a reliable action taxonomy. A name that appears read-only may have side effects; a generative tool may consume credits; a tool may mutate remote state without using an obvious effectful verb. The bridge also has account connectors and dynamically configured MCP servers. Treating an unreviewed tool as safe would undermine the default-deny model.

## Required integration sequence

1. Enumerate the exact MCP servers and tool schemas available in the target runtime, without invoking effectful tools.
2. Build a versioned allowlist mapping each exact `server__tool` identifier to an action class and declared side-effect scope.
3. Classify all unmapped tools as denied. Do not fall back to read-verb regexes for the approval-aware path.
4. Add an approval store with durable records, actor identity, exact tool/action/resource binding, expiry, audit metadata, and atomic single-use consumption.
5. Make the PreToolUse hook validate the exact tool mapping and consume the approval before execution. If the store is unavailable, malformed, stale, or ambiguous, deny.
6. Keep `JARVIS_ALLOW_WRITES` off by default. Do not treat enabling it as founder approval.
7. Test denial and replay behaviour, concurrent consumption, expired approvals, mismatched resources, unknown tools, store outages, path confinement, and network restrictions.
8. Only after local tests pass, consider a separately approved staging integration. Production remains a separate release gate.

## Release blockers

- No verified dedicated JARVIS persistence project has been identified.
- No durable approval store or atomic consume operation exists.
- No complete exact-tool action map has been audited.
- The current approval module is pure policy only; it does not authenticate the founder or prevent replay on its own.
- Existing tests have been added but not executed in this environment.

Until all blockers are resolved, the runtime must remain under its existing default-deny bridge policy.