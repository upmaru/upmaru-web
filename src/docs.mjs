// The product documentation on this site. `npm run docs` copies these files from each public repository.
// A file that is not listed here stays on GitHub, and links to it go there.
export const PRODUCTS = [
  {
    id: "macus",
    name: "Macus",
    repo: "upmaru/macus",
    page: "/products/macus",
    text: "Install Macus, connect an agent, and use Incus and Docker on your Mac.",
    proposals: true,
    sections: [
      {
        title: "Get started",
        docs: [
          { from: "README.md", slug: "overview", title: "Overview and install" },
          { from: "docs/mcp.md", slug: "mcp", title: "Connect an agent over MCP" },
          { from: "docs/docker.md", slug: "docker", title: "Docker on Macus" },
        ],
      },
      {
        title: "Reference",
        docs: [
          { from: "docs/cli.md", slug: "cli", title: "Commands" },
          { from: "docs/server.md", slug: "server", title: "Server, trust and tokens" },
          { from: "docs/mcp-operations.md", slug: "mcp-operations", title: "MCP operations" },
          { from: "docs/api.md", slug: "api", title: "Runtime API" },
          { from: "docs/incus-client.md", slug: "incus-client", title: "Incus client library" },
          { from: "docs/incus-coverage.md", slug: "incus-coverage", title: "Incus client coverage" },
        ],
      },
      {
        title: "How it works",
        docs: [
          { from: "docs/architecture.md", slug: "architecture", title: "Architecture" },
          { from: "docs/cli-internals.md", slug: "cli-internals", title: "How the command works" },
        ],
      },
    ],
  },
  {
    id: "omacus",
    name: "Omacus",
    repo: "upmaru/omacus",
    page: "/products/omacus",
    text: "The plan for Omacus. There’s nothing to install yet.",
    sections: [
      {
        title: "The plan",
        docs: [
          { from: "README.md", slug: "overview", title: "Overview" },
          { from: "openspec/changes/add-native-linux-gateway/proposal.md", slug: "proposal", title: "The proposal" },
          { from: "openspec/changes/add-native-linux-gateway/design.md", slug: "design", title: "The design" },
          { from: "openspec/changes/add-native-linux-gateway/tasks.md", slug: "tasks", title: "The task list" },
        ],
      },
      {
        title: "Requirements",
        docs: [
          { from: "openspec/changes/add-native-linux-gateway/specs/native-setup/spec.md", slug: "native-setup", title: "Setup on Linux" },
          { from: "openspec/changes/add-native-linux-gateway/specs/local-gateway/spec.md", slug: "local-gateway", title: "The local gateway" },
        ],
      },
    ],
  },
  {
    id: "exos",
    name: "ExOS",
    repo: "upmaru/exos",
    page: "/products/exos",
    text: "How ExOS checks, approves and records what agents do.",
    proposals: true,
    sections: [
      {
        title: "Get started",
        docs: [
          { from: "README.md", slug: "overview", title: "Overview" },
          { from: "docs/vision.md", slug: "vision", title: "Vision" },
          { from: "docs/linux-bootstrap.md", slug: "linux-bootstrap", title: "Set up on Linux" },
          { from: "docs/environments.md", slug: "environments", title: "Environments" },
          { from: "docs/raspberry-pi.md", slug: "raspberry-pi", title: "Raspberry Pi" },
        ],
      },
      {
        title: "How it works",
        docs: [
          { from: "docs/architecture.md", slug: "architecture", title: "Architecture" },
          { from: "docs/capability-dispatch.md", slug: "capability-dispatch", title: "Permissions and approvals" },
          { from: "docs/execution-intake.md", slug: "execution-intake", title: "Accepting requests" },
          { from: "docs/gateway-access.md", slug: "gateway-access", title: "Gateway access" },
          { from: "docs/security.md", slug: "security", title: "Security" },
        ],
      },
      {
        title: "What agents can use",
        docs: [
          { from: "docs/catalog.md", slug: "catalog", title: "Capability catalog" },
          { from: "docs/workspace.md", slug: "workspace", title: "Workspace files" },
          { from: "docs/processes.md", slug: "processes", title: "Processes" },
          { from: "docs/package-planning.md", slug: "package-planning", title: "Packages" },
          { from: "docs/system-inspection.md", slug: "system-inspection", title: "System inspection" },
        ],
      },
      {
        title: "Progress",
        docs: [
          { from: "docs/roadmap.md", slug: "roadmap", title: "Roadmap" },
          { from: "docs/vm-agent-workflow.md", slug: "vm-agent-workflow", title: "Agent test transcript" },
          { from: "docs/vm-qualification.md", slug: "vm-qualification", title: "Test record" },
        ],
      },
    ],
  },
  {
    id: "hako",
    name: "hako",
    repo: "upmaru/hako",
    branch: "main", // The released version.
    page: "/products/hako",
    text: "Build images without a shell, and write code that runs in them.",
    sections: [
      {
        title: "Guides",
        docs: [
          { from: "README.md", slug: "overview", title: "Use hako" },
          { from: "skills/hako-shell-less/references/languages.md", slug: "shell-less-guide", title: "Shell-less guide" },
          { from: "skills/hako-shell-less/SKILL.md", slug: "agent-skill", title: "Agent skill" },
        ],
      },
    ],
  },
];
