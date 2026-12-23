---
title: "Overview"
description: "A proposed Linux desktop app, CLI and headless gateway for working with ExOS. The first release targets native Omarchy workstations on both x86-64 and…"
product: "omacus"
source: "README.md"
revision: "1a850fa1c0a5a006e379bdede774c958958888d2c82860d3b93b1a5b9fdcdffa"
date: "2026-12-24"
---

A proposed Linux desktop app, CLI and headless gateway for working with [ExOS](https://github.com/upmaru/exos). The first release targets native Omarchy workstations on both x86-64 and ARM64.

The first goal is to pair a client and complete one signed read over a protected local socket using [Opsmaru Gateway](https://github.com/upmaru/opsmaru-gateway). The service should keep running when the desktop closes.

## Project status

Planning only. Follow [open proposals](https://github.com/upmaru/omacus/pulls) and [active changes](https://github.com/upmaru/omacus/tree/1a850fa1c0a5a006e379bdede774c958958888d2c82860d3b93b1a5b9fdcdffa/openspec/changes). There is no installable release yet.

## Working with OpenSpec

Start a `feature/*` branch from `develop`. With Node.js and OpenSpec installed at the versions in [mise.toml](https://github.com/upmaru/omacus/blob/1a850fa1c0a5a006e379bdede774c958958888d2c82860d3b93b1a5b9fdcdffa/mise.toml), run

```sh
openspec list
openspec validate --all --strict --no-interactive
```

Keep proposals separate from implementation. Include a proposal, design, capability deltas and a numbered task list. Open pull requests against `develop`.
