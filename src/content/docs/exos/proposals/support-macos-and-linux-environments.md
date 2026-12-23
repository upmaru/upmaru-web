---
title: "Support macOS and Linux environments"
description: "An operator wants to open a Mac application or run a Linux workload through the same ExOS interface. Either action needs the operating system, application…"
product: "exos"
source: "openspec/changes/support-macos-and-linux-environments/proposal.md"
revision: "98af380c9c180f3727e36b2c96bd18914c0dd5c6"
date: "2026-12-22"
tasks: 8
done: 1
---

## Why

An operator wants to open a Mac application or run a Linux workload through the same ExOS interface. Either action needs the operating system, application runtime and permissions of the selected environment.

## What Changes

- Discover authorized execution environments and select a specific target using the existing catalog search and execution API that gateways serve as MCP search and execute.
- Qualify two targets on one Apple silicon Mac: an interactive macOS session and an ARM64 Linux VM. Also support native Linux execution on a Linux host.
- Launch an installed, approved Mac application bundle and observe it running. Execute an approved Linux program with structured arguments and capture its result inside the selected Linux environment.
- Qualify remote use of the same Mac endpoint from a Linux host. Hosted macOS guests on supported Apple hardware are a further isolation option.

## Capabilities

### New Capabilities

- [execution-environments](https://github.com/upmaru/exos/blob/98af380c9c180f3727e36b2c96bd18914c0dd5c6/openspec/changes/support-macos-and-linux-environments/specs/execution-environments/spec.md) — target discovery, explicit selection, authorization and attribution for a workload.
- [macos-applications](https://github.com/upmaru/exos/blob/98af380c9c180f3727e36b2c96bd18914c0dd5c6/openspec/changes/support-macos-and-linux-environments/specs/macos-applications/spec.md) — native application launch and observation in an authorized graphical session.

### Modified Capabilities

None.

## Impact

The shared registry, policy, audit and restricted process execution from the [Linux foundation](https://github.com/upmaru/exos/blob/98af380c9c180f3727e36b2c96bd18914c0dd5c6/openspec/changes/archive/2026-12-16-establish-nixos-vm-mvp/proposal.md) are prerequisites. Local Linux clients retain their existing single-host operations. This proposal adds targeted operations and a native macOS integration. See the [design](https://github.com/upmaru/exos/blob/98af380c9c180f3727e36b2c96bd18914c0dd5c6/openspec/changes/support-macos-and-linux-environments/design.md) and [implementation checklist](https://github.com/upmaru/exos/blob/98af380c9c180f3727e36b2c96bd18914c0dd5c6/openspec/changes/support-macos-and-linux-environments/tasks.md).
