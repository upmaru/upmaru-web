---
title: "Overview"
description: "ExOS is a proposed open-source governed execution host for Mac apps and Linux workloads. Agents never connect to its core directly. A gateway such as…"
product: "exos"
source: "README.md"
revision: "98af380c9c180f3727e36b2c96bd18914c0dd5c6"
date: "2026-12-22"
---

ExOS is a proposed open-source governed execution host for Mac apps and Linux workloads. Agents never connect to its core directly. A gateway such as Macus or Opsmaru authenticates them, serves them MCP with two tools, `search` and `execute`, and forwards their calls to ExOS, which enforces policy, runs the operations in the selected environment and records them. A planned local agent gateway will serve only instances on the host. The [first milestone](/docs/exos/vm-qualification) qualifies an external agent on a pinned NixOS VM. The next qualifies a native Mac app and a Linux VM side by side on one Apple silicon Mac.

The first implementation is a hardware-independent Elixir/OTP release. Run it locally with `mix test` or `mix run --no-halt`. For Linux, use the Docker image or the shared NixOS service module in an LXC system container or QEMU VM. The private Phoenix endpoint verifies signed gateway requests, exposes the authorized catalog and dispatches registered reads through the same policy and audit checks as local calls.

See the [Linux bootstrap guide](/docs/exos/linux-bootstrap) for build, launch and recovery commands.

- [Project vision](/docs/exos/vision) describes the operator experience and the project's scope.
- [Architecture](/docs/exos/architecture) describes ownership of system state, capability domains and trust boundaries.
- [Runtime and gateway cryptography](/docs/exos/security) lists the OTP and OpenSSL requirements, compatibility checks and certificate exceptions.
- [Gateway access](/docs/exos/gateway-access) covers the private transport, key provisioning, rotation and assertion verification.
- [Gateway catalog](/docs/exos/catalog) explains version negotiation, permission-filtered search and the Dex index comparison.
- [Execution intake](/docs/exos/execution-intake) covers signed submissions, receipt recovery and live progress over Phoenix Channels.
- [Capability dispatch](/docs/exos/capability-dispatch) covers registration, scoped reads, single-use approvals, admission limits and recovery after interruption.
- [Linux host inspection](/docs/exos/system-inspection) covers the opt-in `system.sample` read, ExOS service health, BEAM metrics and versioned grants.
- [Workspace files](/docs/exos/workspace) covers Linux root provisioning, bounded downloads, verified uploads, content search and approved file changes.
- [Restricted processes](/docs/exos/processes) covers pinned Linux executables, workspace-scoped approvals, bounded streams and process limits.
- [Roadmap](/docs/exos/roadmap) gives the order of delivery and the evidence for each milestone.
- [Archived NixOS VM MVP](https://github.com/upmaru/exos/blob/98af380c9c180f3727e36b2c96bd18914c0dd5c6/openspec/changes/archive/2026-12-16-establish-nixos-vm-mvp/proposal.md) links the original proposal and completed checklist. The [main specifications](https://github.com/upmaru/exos/tree/98af380c9c180f3727e36b2c96bd18914c0dd5c6/openspec/specs) hold the current contracts.
- [macOS and Linux environments proposal](/docs/exos/proposals/support-macos-and-linux-environments) defines target selection, native Mac application launch and Linux workload execution.

## Database migrations

Development startup applies pending migrations to the local SQLite database before checking the journal for interrupted operations.

Always run `mix ecto.gen.migration <name>` to create a migration. Edit the generated module and keep its filename. For example, to add an index, start with the following command.

```sh
mix ecto.gen.migration index_execution_target
```

Ecto generates UTC versions with one-second precision. Run `mix migrations.check` after generation and after integrating another branch. It checks all migration filenames for a 14-digit version and rejects duplicate versions, including ones already applied locally. The check also runs before `mix ecto.migrate`, `mix ecto.reset` and `mix test`.

If two versions collide, set aside the new, unapplied file, rerun the generator in a later second and transfer the migration body into the generated file. Preserve merged and deployed versions.

## Working with OpenSpec

From the checkout, use OpenSpec CLI 1.14.0 and the repository's `spec-driven` configuration.

```sh
openspec list
openspec status --change support-macos-and-linux-environments
openspec validate --all --strict
```

With mise and the tools installed, the equivalent invocation is `mise exec node@22.17.1 npm:@fission-ai/openspec@1.14.0 -- openspec validate --all --strict`.

Each active change contains proposed requirements. Archive each change after its implementation and qualification.
