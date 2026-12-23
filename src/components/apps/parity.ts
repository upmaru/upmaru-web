// Macus and Omacus do the same jobs. Only where the work runs is different, so both pages
// take their use cases and cheat sheet from here.
import type { Group } from "./CheatSheet.astro";
import type { UseIconName } from "./UseIcon.astro";
import { INCUS_INSTALL, INCUS_WITH_DOCKER, MACUS_DOCKER_SETUP, MACUS_MCP } from "./links";

type App = "Macus" | "Omacus";
type Use = { icon: UseIconName; title: string; text: string; command?: string; planned?: boolean };

export function useCases(app: App): Use[] {
  const mac = app === "Macus";
  const computer = mac ? "Mac" : "workstation";
  return [
    {
      icon: "box",
      title: "Keep an agent’s work in a container",
      text: `Give an agent a Debian container where it can install dependencies and run tests. If it breaks something, delete the container. Your ${computer}’s own packages and settings aren’t touched.`,
      command: `incus launch images:debian/13 ${mac ? "macus:" : ""}dev`,
    },
    {
      icon: "container",
      title: "Keep using Docker",
      text: `Run containers, build images and start Compose projects with the Docker commands you know. ${mac ? "They run in the Macus virtual machine, so you don’t need a second one." : "They run on your workstation, so you don’t need a virtual machine."}`,
      command: mac ? "docker --context macus compose up" : "docker compose up",
    },
    {
      icon: "database",
      title: `Use a database from your ${mac ? "Mac" : "desktop"} apps`,
      text: `Publish a port from a container and open it at 127.0.0.1 on your ${computer}. ${mac ? "You turn this on once, and Macus tells you if a port is already taken." : "There’s nothing to turn on, because the container runs on the same computer."}`,
      command: mac
        ? "macus docker setup --forward-ports"
        : "docker run -d -e POSTGRES_PASSWORD=example -p 127.0.0.1:55432:5432 postgres:17",
    },
    {
      icon: "undo-2",
      title: "Try a change and go back",
      text: "Take a snapshot of a container before a risky step, then restore it if the result is wrong. An agent can take snapshots too, if you allow it.",
      command: `incus snapshot create ${mac ? "macus:" : ""}dev before-upgrade`,
    },
    {
      icon: "sliders-horizontal",
      title: "Give each agent its own limits",
      text: "Let one agent look at your containers and another change them. Remove one agent’s access and its next request fails, while the others keep working.",
    },
    {
      icon: "eye",
      title: "Choose what an agent can see",
      text: `Containers can’t see the files on your ${computer} until you share a folder. Share one project, and make it read-only if nothing in it should change.`,
    },
    {
      icon: "bot",
      title: "Hand a task to another agent",
      text: "Your main agent will be able to ask for a second one, such as pi, Codex or Claude Code, in a container of its own. You approve its model, its budget and the folder it can use on one screen.",
      planned: true,
    },
    {
      icon: "cpu",
      title: `Use a model that runs on your ${computer}`,
      text: "Agents in containers will be able to use a model from Ollama or LM Studio, or your own provider account. Your keys stay out of the containers, and you set how much each agent can spend.",
      planned: true,
    },
  ].map((use) => (mac ? use : { ...use, planned: true })) as Use[];
}

const starterPrompt = (app: App) => {
  const computer = app === "Macus" ? "Mac" : "workstation";
  return `You can run Linux work through the ${app} MCP server. It gives you Incus containers ${app === "Macus" ? "in a virtual machine on my Mac" : "on my Linux workstation"}.

- Work in the container called dev. Install packages, build and run tests there, not on my ${computer}.
- ${app} has two tools. Use search to find an operation, then execute to run it. Don’t guess an operation’s name.
- The container can’t see the files on my ${computer}. Clone the project from Git inside it, or ask me how to get the files there.
- Commands run without a terminal and have a time limit. Start slow ones in the background and check on them.
- Take a snapshot before a risky change.
- If a request fails or times out, check what happened before you try it again.
- Ask me before you delete anything or change another container. If you need a new container, ask me to create it.

Start by checking that dev is running. Tell me what’s installed in it, then ask me what to work on.`;
};

export function cheatSheet(app: App): Group[] {
  const mac = app === "Macus";
  const remote = mac ? "macus:" : "";
  const docker = mac ? "docker --context macus" : "docker";
  // Omacus has no commands yet, so its own steps are listed without one.
  const own = (label: string, command: string) => (mac ? { label, command } : { label });
  return [
    {
      title: "Check that it’s running",
      planned: !mac,
      text: mac
        ? "Start here if something doesn’t connect. None of these change anything."
        : "Omacus will have commands for each of these. None of them will change anything.",
      items: [
        own(mac ? "See whether the virtual machine is ready" : "See whether the service is ready", "macus runtime status"),
        own("Look for problems with your setup", "macus doctor"),
        own("Watch requests as they arrive", "macus server logs --follow"),
      ],
    },
    {
      title: "Connect Claude Code",
      planned: !mac,
      text: mac
        ? "Macus uses the 2026-07-28 version of MCP, so you need Claude Code 2.1.323 or later. Other MCP clients can use the same address, token and certificate."
        : "Agents will connect over MCP and get the same two tools as on Macus, search and execute. Each one pairs with a code that works once.",
      link: mac ? { href: MACUS_MCP, label: "Read the MCP guide" } : undefined,
      items: mac
        ? [
            {
              label: "Create a token that lasts a week and can’t delete containers",
              command: 'macus server token issue --principal claude --scope incus.read --scope incus.write --scope incus.exec --expires-in 7d --output "$HOME/macus-claude.token"',
            },
            {
              label: "Add Macus to Claude Code",
              command: 'claude mcp add --transport http macus https://127.0.0.1:8443/mcp --header "Authorization: Bearer $(cat "$HOME/macus-claude.token")"',
            },
            {
              label: "Start Claude Code so it trusts the Macus certificate",
              command: 'NODE_EXTRA_CA_CERTS="$HOME/.tama/incus-mac/server/gateway.crt" claude',
            },
            { label: "Find the token’s ID", command: "macus server token list" },
            { label: "Take the access away, with the ID from that list", command: "macus server token revoke ID" },
          ]
        : [
            { label: "Create a pairing code and choose what the agent can do" },
            { label: "Add Omacus to Claude Code" },
            { label: "See which agents have access" },
            { label: "Take an agent’s access away" },
          ],
    },
    {
      title: "Get your agent started",
      planned: !mac,
      text: mac
        ? "Create a container, then paste the starter prompt into a new chat. You can also save it in your project’s CLAUDE.md or AGENTS.md. The prompt guides the agent, and its token decides what it can do."
        : "You’ll paste this starter prompt into a new chat, or save it in your project’s CLAUDE.md or AGENTS.md. The prompts need Omacus. The first command works today.",
      items: [
        { label: "Create a container for it to work in", command: `incus launch images:debian/13 ${remote}dev` },
        { label: "Starter prompt", ask: starterPrompt(app) },
        { label: "Look around", ask: `Use ${app} to list my containers and tell me which ones are running.` },
        { label: "Set up some tools", ask: `Use ${app} to install Git and Python in dev, then tell me which versions you got.` },
        { label: "Save a point to go back to", ask: `Use ${app} to take a snapshot of dev called clean.` },
      ],
    },
    {
      title: "Use Incus",
      text: mac
        ? "Macus adds itself to your Incus client as macus. Put macus: before a container’s name to work with it there."
        : "Omacus will use the Incus on your workstation, so names need no prefix. These work today.",
      link: mac ? undefined : { href: INCUS_INSTALL, label: "Install Incus" },
      items: [
        { label: "Create a Debian container", command: `incus launch images:debian/13 ${remote}scratch` },
        { label: "List your containers", command: `incus list${mac ? " macus:" : ""}` },
        { label: "Open a shell inside it", command: `incus exec ${remote}scratch -- bash` },
        { label: "Limit its processors and memory", command: `incus config set ${remote}scratch limits.cpu=2 limits.memory=2GiB` },
        { label: "Take a snapshot", command: `incus snapshot create ${remote}scratch before-upgrade` },
        { label: "Go back to the snapshot", command: `incus snapshot restore ${remote}scratch before-upgrade` },
        { label: "Delete the container and its snapshots", command: `incus delete --force ${remote}scratch` },
      ],
    },
    {
      title: "Use Docker",
      text: mac
        ? "Docker needs an engine image and a setup command first. Turn on port forwarding before you start your first container."
        : "These work today, and published ports need no setup. Docker can block the network for Incus containers on the same computer. If yours can’t get online, the Incus documentation has a fix.",
      link: mac
        ? { href: MACUS_DOCKER_SETUP, label: "Set up Docker" }
        : { href: INCUS_WITH_DOCKER, label: "Use Incus and Docker together" },
      items: [
        ...(mac ? [{ label: "Open published ports on your Mac", command: "macus docker setup --forward-ports" }] : []),
        { label: "Run a first container", command: `${docker} run --rm busybox:1.37 echo hello` },
        {
          label: "Start a test database at 127.0.0.1:55432",
          command: `${docker} run -d --name db -e POSTGRES_PASSWORD=example -p 127.0.0.1:55432:5432 postgres:17`,
        },
        { label: "See what’s running", command: `${docker} ps` },
        { label: "Start a Compose project from its folder", command: `${docker} compose up -d` },
        ...(mac ? [{ label: "Check forwarded ports", command: "macus docker status" }] : []),
      ],
    },
  ];
}
