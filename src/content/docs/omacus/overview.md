---
title: "Overview"
description: "A proposed Linux desktop app, CLI and headless gateway for working with ExOS. The first target is a native x86-64 Omarchy workstation."
product: "omacus"
source: "README.md"
revision: "8c2b41aa58cad6b3d4348698dca40537169fe6e2a41b41dfa990656490d8891e"
date: "2026-12-15"
---

A proposed Linux desktop app, CLI and headless gateway for working with [ExOS](https://github.com/upmaru/exos). The first target is a native x86-64 Omarchy workstation.

The first goal is to pair a client and complete one signed read over a protected local socket using [Opsmaru Gateway](https://github.com/upmaru/opsmaru-gateway). The service should keep running when the desktop closes.

## Project status

Planning only. Follow [open proposals](https://github.com/upmaru/omacus/pulls) and [active changes](https://github.com/upmaru/omacus/tree/8c2b41aa58cad6b3d4348698dca40537169fe6e2a41b41dfa990656490d8891e/openspec/changes). There is no installable release yet.

## Working with OpenSpec

Start a `feature/*` branch from `develop`. With Node.js and OpenSpec installed at the versions in [mise.toml](https://github.com/upmaru/omacus/blob/8c2b41aa58cad6b3d4348698dca40537169fe6e2a41b41dfa990656490d8891e/mise.toml), run

```sh
openspec list
openspec validate --all --strict --no-interactive
```

Keep proposals separate from implementation. Include a proposal, design, capability deltas and a numbered task list. Open pull requests against `develop`.
