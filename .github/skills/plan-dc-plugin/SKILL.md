# Plan Design Canvas Plugin

## Description

A guided ideation and planning skill that helps users define what their Design Canvas plugin should do. Through structured conversation, it surfaces opportunities to leverage browser APIs, shared services (Copilot, element picker, storage, commands), and established UI patterns — shaping a vague idea into a well-scoped plugin spec ready for implementation.

## When to Use

- User says "I want to build a plugin" but hasn't specified details
- User describes a problem they have while working in the browser
- User asks "what kind of plugin should I make?" or "what's possible?"
- User has a rough idea ("something for accessibility" / "help me with performance") and needs it refined
- User wants to brainstorm or explore what Design Canvas plugins can do
- User says "plan a plugin", "help me think through a plugin", "what should my plugin do?"

## Important: This Skill Does NOT Build

This skill produces a **Plugin Plan document** — a structured spec. It does NOT scaffold code, create files, or run builds. When the plan is complete and the user is ready to implement, hand off to the `create-dc-plugin` skill.

## Workflow

### Step 1: Understand the Job to Be Done

Ask the user a focused set of questions to uncover their core need. Do NOT ask all at once — adapt based on answers.

**Opening question (always start here):**
> What's the task or frustration you're trying to address? Describe the moment in your workflow where you wish you had help.

**Follow-ups (pick 2-3 based on the answer):**
- "Who is the primary user — you personally, your team, or a broader audience (designers, devs, PMs)?"
- "When in the workflow does this need arise — during design review, development, QA, or ongoing monitoring?"
- "What does 'done' look like — what artifact or decision does this plugin help produce?"
- "Is there a tool or manual process you use today for this? What's broken about it?"
- "Does this need real-time analysis of the live page, or is it more of a reference/utility?"

### Step 2: Map to Browser Affordances

Based on the job to be done, identify which browser capabilities the plugin should leverage. Present these as opportunities, not requirements.

| Browser Affordance | What It Enables | Example Use |
|---|---|---|
| **DOM access** | Read/mutate any element on the page | Audit headings, check alt text, count elements, inject overlays |
| **Computed styles** | Read resolved CSS values | Color contrast checks, font audits, spacing analysis |
| **MutationObserver** | React to live DOM changes | Real-time validation, live counters, change tracking |
| **IntersectionObserver** | Detect visibility/viewport | Lazy-load audits, above-fold analysis |
| **Performance API** | Timing, paint metrics, resource sizes | LCP/FID measurement, bundle size display |
| **Canvas / OffscreenCanvas** | Pixel-level analysis | Screenshot diffing, visual regression, color sampling |
| **Web Animations API** | Detect/analyze animations | Motion audit, reduced-motion compliance |
| **Network (via PerformanceObserver)** | Resource timing, fetch tracking | API latency display, asset weight breakdown |
| **Clipboard API** | Read/write clipboard | Paste image analysis, copy formatted output |
| **Local Storage / IndexedDB** | Persist data client-side | Historical tracking, session comparisons |
| **Selection API** | Track user text selection | Context-aware actions on selected content |
| **Resize/scroll observers** | Layout responsiveness | Responsive breakpoint testing |

**Present to user:**
> Based on what you described, here are the browser capabilities your plugin could tap into:
> - [list 2-4 relevant ones with one-sentence explanation of how they'd apply]
>
> Any of these surprise you or spark additional ideas?

### Step 3: Map to Shared Services

Cross-reference the user's needs against Design Canvas shared services. For each relevant service, explain the concrete benefit rather than just listing API methods.

| Service | Opportunity Signal | Value Proposition |
|---|---|---|
| **Copilot** (`ctx.services.copilot`) | Plugin analyzes, audits, or generates anything | "Users can ask AI to explain findings, suggest fixes, or generate alternatives" |
| **Element Picker** (`ctx.services.elementPicker`) | Plugin needs user to point at something | "One-click targeting — no need for CSS selectors or dev tools" |
| **Notifications** (`ctx.services.notify`) | Plugin produces results or status changes | "Non-intrusive feedback without building custom toast UI" |
| **Clipboard** (`ctx.services.clipboard`) | Plugin produces exportable output | "One-click copy of results, code snippets, or reports" |
| **Storage** (`ctx.services.storage`) | Plugin has preferences or tracks state | "Settings persist across sessions — users configure once" |
| **Commands** (`ctx.services.commands`) | Plugin has frequent actions | "Power users get keyboard shortcuts for speed" |
| **Badge** (`ctx.badge.set()`) | Plugin counts things (issues, items, scores) | "At-a-glance count visible even when panel is collapsed" |
| **Status bar** (`ctx.panel.setStatus()`) | Plugin has running state or last-updated info | "Always visible context without cluttering main UI" |
| **Plugin commands** (`ctx.pluginCommands`) | Plugin logic is useful to automations/other plugins | "MCP agents and CI pipelines can invoke your plugin headlessly" |
| **Events** (`ctx.emit()`) | Plugin produces data other plugins might want | "Compose multi-plugin workflows — your plugin becomes a building block" |
| **Handoff context** (`getHandoffContext()`) | Plugin analysis feeds downstream tools | "Design handoff docs auto-include your plugin's findings" |

**Present to user:**
> Here's how shared services could amplify your plugin:
> - [list relevant services with specific benefit for their use case]
>
> Which of these feel most valuable? Any you'd skip for v1?

### Step 4: Identify UI Patterns

Based on the plugin's features, recommend applicable UI patterns from the pattern catalog (`.github/patterns/`). These patterns have validators and ensure consistency across the Design Canvas ecosystem.

**Pattern categories to consider:**

- **Data display:** key-value-table, score-gauge, summary-counter-bar, severity-badges, tree-view, grid-gallery
- **Navigation:** tab-panel, wizard-stepper, toolbar-mode-switcher
- **Actions:** action-footer, copy-action, export, remediation-actions, filter-pills
- **Feedback:** empty-state, progress-indicator, live-data-stream
- **Interaction:** element-picker, search, toggle-switch-row, expandable-cards, comparison-view
- **Visuals:** color-swatch, page-overlay

**Present to user:**
> For the UI, I'd recommend these patterns:
> | Pattern | Why |
> |---|---|
> | [pattern-name] | [one-sentence rationale] |
>
> These come with built-in validators so your plugin stays consistent with the ecosystem. Want to adjust?

### Step 5: Scope to v1

Help the user draw a clear line between v1 (minimum viable plugin) and future enhancements. Push back gently on scope creep.

**Principles for v1 scoping:**
- One primary job to be done — the "aha moment" should be reachable in under 30 seconds of using the plugin
- Maximum 2 tabs in the panel
- Leverage shared services rather than building custom equivalents
- Skip edge cases that affect <10% of scenarios
- Copilot integration is almost always worth including in v1 (it's low-effort, high-impact)
- Plugin commands can wait for v2 unless the user has an MCP automation use case now

**Ask:**
> If someone used your plugin for the first time, what single thing should they experience in the first 30 seconds that makes them say "I need this"?

Use the answer to ruthlessly cut anything that doesn't serve that moment.

### Step 6: Produce the Plugin Plan

Output a structured plan document the user can review, adjust, and then hand to `create-dc-plugin` for implementation.

```markdown
# Plugin Plan: <Name>

## Job to Be Done
<One sentence: who is the user, what are they trying to accomplish, and when do they need it>

## Core Interaction (v1)
<2-3 sentences describing the primary workflow: what the user does → what the plugin does → what the user gets back>

## Browser Affordances
- **<Affordance>** — <how it's used in this plugin>
- ...

## Shared Services
- **<Service>** — <specific role in this plugin>
- ...

## UI Structure
- **Panel size:** <width x height>
- **Tabs:** <list tab names and what each shows>
- **Patterns:**
  - <pattern-name> — <where/why>
  - ...

## Copilot Integration
<What prompts will be sent, what context is included, where results appear>

## Plugin Commands (External API)
- `<command-name>` — <what it does, what it returns>
- ...
(Or: "None for v1")

## Out of Scope (v2+)
- <Feature> — <why deferred>
- ...

## Success Criteria
<How do you know this plugin is working? What metric or outcome matters?>
```

### Step 7: Confirm and Hand Off

Present the complete plan. Ask:
> Does this capture what you want to build? Anything to add, cut, or change?

Once confirmed:
> Your plugin plan is ready. When you're ready to start building, say **"create the plugin"** and I'll scaffold the full project using the `create-dc-plugin` skill.

## Conversation Style

- Be a **collaborator**, not an order-taker. Push back on vague goals. Ask "why?" at least once.
- Surface non-obvious opportunities. If the user says "I want to check colors," point out that Copilot could suggest accessible alternatives, not just flag failures.
- Keep recommendations grounded in what Design Canvas actually provides — don't promise capabilities that aren't in the `PluginContext` API.
- Use concrete examples from the user's domain, not generic ones.
- If the user is new to plugins, briefly explain the panel model: "Your plugin gets a side panel (default 380×480) that renders next to the page. You can read the page DOM, but your UI lives in its own isolated space."

## Anti-patterns

- **DON'T** jump to implementation details (file structure, TypeScript types) — that's `create-dc-plugin`'s job
- **DON'T** recommend every service/pattern — curate for relevance
- **DON'T** let the user leave Step 5 with more than one primary job to be done
- **DON'T** produce the plan without user confirmation on services and patterns
- **DON'T** suggest capabilities outside the PluginContext API (no server-side, no native extensions, no browser extensions APIs)
