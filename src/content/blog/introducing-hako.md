---
title: Introducing hako
description: hako packages your app into a container image with no shell, no package manager and no curl. Here is why we built it.
author: Zack Siri
authorImage: /zack-profile.jpg
icon: PackageIcon
ogImage: /products/hako/og.png
pubDate: 2026-12-22
updatedDate: 2026-12-22
---

<img src="/products/hako/mark.svg" alt="The hako mark: an open box with a glowing orb inside" width="160" height="160" />

Today we are releasing **hako**, an open source tool that packages your application into a container image with nothing in it but your application and what it needs to run. *Hako* (箱) is Japanese for box.

hako is free under the Apache 2.0 license. Version 0.1.0 is on [Hex](https://hex.pm/packages/hako), and the source is on [GitHub](https://github.com/upmaru/hako).

## What is usually in a container image

Most container images start from a Linux distribution. Even a slim one brings a shell, a package manager and a handful of tools. Nobody asked for them, but they are there in production, on every replica, for as long as the image runs.

That has a cost. If someone finds a way into your app, a shell gives them a command line and `curl` lets them download whatever they need next. The usual answer is Alpine, but Alpine swaps glibc for musl. Native code then behaves differently. Elixir NIFs, database drivers and GPU drivers can break in ways that only show up at runtime.

There is a quieter problem too. Containers run one process as PID 1, and PID 1 has jobs most programs don't expect. It has to reap orphaned processes and pass signals on. Elixir releases start through a shell script. Health checks usually call `curl`. So a shell creeps back in, just to start and probe the app.

## What hako does

hako builds the image a different way.

- **Your app and nothing to break in with.** The image holds glibc, CA certificates, time zone data, the libraries you list, your app and a small launcher. There is no `sh`, `bash`, `busybox`, `apk`, `apt` or `curl`.
- **The build checks itself.** hako looks through your app and every package it depends on. If a shell, a package manager, `curl` or musl is anywhere in the image, the build fails and names the file and the package that brought it in. There is no setting to turn this off.
- **glibc, not musl.** Native libraries work as they do on any normal Linux machine.
- **A real PID 1.** `/bin/hako` is a 650 KB launcher written in Rust. It runs your startup tasks, such as database migrations, one at a time. Then it starts your app directly, forwards signals, reaps zombie processes and answers health checks without `curl`.
- **No Docker daemon.** Images are built by Nix in layers, and they go straight to any registry.

For Elixir, hako adds one step to `mix release`. That step writes a small `hako.json` that says how to start your app, and it never becomes part of your running application.

```elixir
releases: [
  my_app: [
    include_executables_for: [],
    steps: [:assemble, &Hako.step/1],
    hako: [pre_start: ["MyApp.Release.migrate()"]]
  ]
]
```

A Nix flake then turns the release into an image:

```nix
packages.image = hako.lib.${system}.mkImage {
  name = "ghcr.io/your-org/my-app";
  release = myAppRelease;
  releaseName = "my_app";
  extraLibs = [ pkgs.openssl ];
};
```

## Not just Elixir

We started with Elixir because that is what we run. The idea isn't specific to Elixir, though. The next release of hako adds a generic runtime for any self-contained Linux program. We have checked it with Rust, Go, C and Zig, static binaries, Bun and a headless JVM. You describe the command in a `hako.json`, and the same launcher and the same checks apply.

Code written for a shell-less image has to avoid calls that quietly start a shell, such as `System.shell/2` or `os.system()`. hako comes with a [guide for each language](https://github.com/upmaru/hako/blob/develop/skills/hako-shell-less/references/languages.md) and an [agent skill](https://github.com/upmaru/hako/blob/develop/skills/hako-shell-less/SKILL.md), so your coding agent knows the rules too.

## Why we built it

At Upmaru we build software that lets an organization run its own AI infrastructure. That means running a lot of other people's code, and code written by agents, on machines our customers own. We wanted each piece of work in a box that holds only what it needs, and we wanted the build to prove it. hako is that box, and we think it is useful well beyond our own fleet.

## Learn more

- [The hako page](/products/hako) shows what goes in an image, how the build and the launcher work, and how to get started.
- [The README on GitHub](https://github.com/upmaru/hako) has the full quick start and every option.
- [The documentation on HexDocs](https://hexdocs.pm/hako) covers the Elixir release step.

If you try hako, we'd like to hear how it goes. Open an issue on GitHub, or [book a call](https://cal.com/zacksiri/meet-and-greet) to talk about your infrastructure.
