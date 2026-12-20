import type { AiSdQuestion } from './ai-system-design'

/**
 * Production AI Engineer System Design questions extracted from
 * https://github.com/ombharatiya/ai-system-design-guide
 * (Computer-Use Agents, Enterprise MCP Knowledge Agents, Eval-Gated CI/CD,
 * and Advisor/Executor + Async Long-Running Agents).
 */
export const extractedAiSystemDesignQuestions: AiSdQuestion[] = [
  {
    id: 'aisdq-computer-use-expense-agent',
    patternId: 'aisdp-agent-platform',
    title: 'Design a production computer-use agent for legacy enterprise workflows',
    companies: ['Anthropic', 'OpenAI', 'Scale AI', 'Ramp'],
    minutes: 45,
    steps: {
      define: [
        'Clarify workload volume (e.g. 14,000 tasks/week), UI-only legacy surface without APIs, and SOX/compliance approval thresholds.',
        'Distinguish binary end-to-end completion rate from partial-credit benchmarks when sizing human-in-the-loop review.',
      ],
      data: [
        'Define per-step observation payload: 1 fps screenshot + accessibility tree summary + action proposal schema.',
        'Design tamper-evident audit trace store (append-only object-lock storage with SHA-256 hash chain) for replay.',
      ],
      architecture: [
        'Place each task inside an ephemeral Firecracker microVM (125-180ms boot) running headless Chromium with scoped OAuth/JWT identity.',
        'Insert a three-tier Action Gate (low risk auto-execute, medium risk inline confirm, high risk out-of-flow human signoff).',
      ],
      evaluate: [
        'Measure binary task completion rate on internal canary tasks rather than vendor-reported partial credit on offline subsets.',
        'Track human override rate, mis-categorization rate, and mean steps-to-completion.',
      ],
      deploy: [
        'Shadow-run against contractor handle time first, then ramp with volume caps and automatic fallback to human queue on consecutive failures.',
        'Enforce per-VM egress allowlists and kill-switches on anomalous UI navigation.',
      ],
      wrapup: [
        'Compare brittle Selenium/DOM scrapers vs vision+accessibility computer-use agents and quantify contractor hours saved.',
        'Explain when to migrate a stabilized UI step to a direct backend API as vendor endpoints become available.',
      ],
    },
    solution: {
      define:
        'Target a legacy back-office workflow (e.g., 14,000 expense reports/week across 3 UI-only tools with no APIs, 4-7 UI fields per task, and SOX signoff required above $2,500). The hard requirement is hardware isolation per task plus deterministic policy gating on irreversible actions, because UI-driving agents cannot rely on brittle DOM selectors and must never execute unreviewed financial mutations.',
      data:
        'Each step captures a 1 fps viewport frame paired with a stripped accessibility-tree summary to minimize vision tokens while keeping click coordinates grounded. Every proposed action, screenshot frame, and human approval decision streams to an append-only S3 bucket with Object Lock and a SHA-256 hash chain for SOX audit replay.',
      architecture:
        'A scheduler claims tasks from a queue, mints an audience-bound JWT (RFC 8707) scoped strictly to the three target systems, and boots an ephemeral Firecracker microVM in ~125-180ms. Inside the microVM, headless Playwright feeds observations to the computer-use model, which emits typed actions into an external Action Gate: low-risk reads/navigation auto-execute, medium-risk drafts prompt inline confirmation, and high-risk submissions (e.g., >$2,500) pause and route to out-of-flow human review.',
      evaluate:
        'Never size capacity from vendor partial-credit scores (e.g., OSWorld 2.0 binary completion tops out ~44% while partial credit sits 30-40 points higher). Gate rollout on binary end-to-end completion over your own canary task suite, track per-field error rate against the 2.3% manual baseline, and audit human override reasons weekly.',
      deploy:
        'Roll out in shadow mode alongside human contractors to calibrate the Action Gate risk classifier, then enable auto-execution only for low-risk steps with a strict step budget and per-VM network egress allowlist. Any loop exceeding max steps or hitting an unrecognized modal halts cleanly ("blocked exit") and hands the trace to a human operator.',
      wrapup:
        'The primary trade-off is microVM isolation overhead and ~15-30s per-task agent runtime versus replacing a 18-month, $1.4M legacy migration or brittle Selenium farm. Re-evaluate migrating to direct APIs once vendor systems expose them, keeping the Action Gate and audit trace layer intact.',
      numbers: [
        'Throughput: 14,000 reports/week (~2,000/day, ~83/hour average; ~250/hour peak) at 9 min human baseline -> ~2,100 human hours/week saved.',
        'Isolation & latency: Firecracker microVM cold boot 125-180ms; 15 steps/task at 1 fps + model RTT (~1.2s/step) = ~20s/task.',
        'Cost: ~15 screenshots + accessibility summaries (~25K input tokens, ~1.5K output tokens) at $2/$10 per 1M -> ~$0.065/report (~$910/week vs contractor cost).',
      ],
    },
    delivery: {
      budget: { requirements: 7, estimates: 6, apiAndData: 7, architecture: 12, deepDive: 9, wrapUp: 4 },
      opening:
        'I will start from the isolation and SOX control boundary, because giving a vision model browser control over internal financial tools without per-task microVMs and a risk-tiered action gate is a non-starter.',
      traps: [
        'Planning capacity from partial-credit benchmarks instead of binary task completion rates.',
        'Sharing a single long-lived browser container across tasks, leaking cookies or credentials between runs.',
        'Letting the model click "Submit" on high-value financial actions without an external deterministic policy gate.',
      ],
      whenPushed: [
        {
          challenge: 'Why Firecracker microVMs instead of Docker containers?',
          answer:
            'Browser engines and untrusted external pages inside a computer-use loop have a large kernel/renderer attack surface. Firecracker gives hardware-virtualized isolation in ~125ms cold start, preventing cross-task credential or memory leakage.',
        },
        {
          challenge: 'Why not just write Playwright scripts?',
          answer:
            'Vendor UIs without APIs change DOM structure quarterly and break brittle CSS/XPath selectors. Vision + accessibility-tree grounding adapts to layout shifts, while Playwright remains the deterministic execution driver inside the sandbox.',
        },
      ],
    },
    diagram: `flowchart TB
  Q[Task Queue] --> S[Scheduler + JWT Broker]
  S --> VM[Ephemeral Firecracker microVM]
  VM --> PW[Headless Playwright]
  PW --> M[Computer-Use Model]
  M --> G{Action Gate}
  G -->|Low risk| EXEC[Execute in Browser]
  G -->|Medium risk| CONF[Inline Confirm]
  G -->|High risk| HITL[Out-of-Flow Human Signoff]
  EXEC --> AUD[(SHA-256 Append-Only Trace Store)]
  HITL --> AUD`,
  },
  {
    id: 'aisdq-enterprise-mcp-knowledge-agent',
    patternId: 'aisdp-rag-platform',
    title: 'Design a secure enterprise MCP knowledge agent across internal SaaS',
    companies: ['Anthropic', 'Databricks', 'Glean', 'Palantir'],
    minutes: 45,
    steps: {
      define: [
        'Scope 9,000+ employees querying Snowflake, Confluence, Jira, and Slack via MCP with strict per-user RBAC.',
        'Call out MCP-specific threat model: STDIO command injection, DNS rebinding on local HTTP servers, OAuth mix-up, and indirect prompt injection.',
      ],
      data: [
        'Propagate Okta identity tokens and role-mapping claims on every MCP tool invocation.',
        'Log every tool call, retrieved document ID, and user identity to immutable 7-year audit storage.',
      ],
      architecture: [
        'Place Envoy + OPA gateway in front of per-tenant MCP routers, OAuth 2.1 Resource Servers (RFC 8707 audience binding), and a Vault credential broker.',
        'Prefer authenticated HTTP MCP transports; isolate legacy STDIO servers in strict sandboxes with argument-level launch allowlists.',
      ],
      evaluate: [
        'Test cross-tenant/unauthorized retrieval leakage (must be 0%) alongside answer faithfulness and citation accuracy.',
        'Run red-team indirect prompt injection suites embedded inside Confluence/Jira/Slack tool outputs.',
      ],
      deploy: [
        'Deploy post-tool output validators and trust-tagging classifiers before tool outputs enter the model context.',
        'Enforce per-tool rate limits, strict JSON tool schemas, and circuit breakers on downstream SaaS.',
      ],
      wrapup: [
        'Summarize defense-in-depth across identity, transport, tool arguments, and untrusted tool outputs.',
        'Discuss when live MCP federation beats centralized vector indexing and how to monitor policy denials.',
      ],
    },
    solution: {
      define:
        'Build an enterprise knowledge agent for 9,000 employees spanning Snowflake, Confluence, Jira, and Slack using the Model Context Protocol (MCP). Every query must respect fine-grained Okta + role-mapping permissions with quarterly auditor signoff, and the architecture must defend against 2026 MCP attack classes: STDIO argument injection, unauthenticated HTTP DNS rebinding, token mix-up, and indirect prompt injection from retrieved tickets or messages.',
      data:
        'Every request carries a short-lived Okta identity token exchanged at the gateway for audience-bound OAuth 2.1 Resource Server tokens (RFC 8707) per downstream MCP server. Tool arguments are validated against strict schemas, and every retrieval event (user, tool, query, doc IDs, response hash) streams to Splunk + S3 Object Lock for 7-year retention.',
      architecture:
        'Requests enter an Envoy + OPA gateway that enforces auth, per-tool policy, and rate limits before reaching the agent runtime. Pre-tool filters validate arguments and route through a Vault-backed Credential Broker (preventing OAuth mix-up by binding third-party tokens to their exact issuer). First-party connectors run over authenticated HTTP MCP; any legacy STDIO server runs inside an isolated sandbox with an explicit executable + argument allowlist. Post-tool filters run an Output Validator and a lightweight trust-tagging classifier so retrieved text is clearly marked untrusted before re-entering the LLM context.',
      evaluate:
        'Gate releases on two zero-tolerance security suites—ACL leakage tests (verifying a user never receives snippets from restricted channels/tables) and indirect prompt injection tests (malicious instructions inside Jira/Slack payloads)—plus standard RAG faithfulness and citation precision on internal Q&A benchmarks.',
      deploy:
        'Roll out connector by connector behind feature flags, starting read-only with strict per-user QPS and row/page limits. Monitor tool error rates, OPA policy denials, and trust-tag trigger rates; automatically quarantine any MCP server exhibiting anomalous outbound traffic or schema drift.',
      wrapup:
        'The core trade-off is gateway + broker latency (~30-60ms per tool hop) and schema maintenance versus centralizing every SaaS index into one giant vector store that constantly goes stale on ACLs. Live MCP federation keeps permissions authoritative at query time.',
      numbers: [
        'Scale: 9,000 employees × ~10 queries/day = 90,000 queries/day (~1 QPS avg, ~15 QPS peak); 3-4 MCP tool calls/query = ~60 tool calls/sec peak.',
        'Latency budget: Okta/OPA check ~15ms + Credential Broker ~10ms + downstream MCP HTTP call ~250-600ms (parallelized) + LLM synthesis ~1.5s = ~2.2s p95.',
        'Audit volume: 90,000 queries × ~4 KB audit record = ~360 MB/day (~130 GB/year) compressed in S3 Object Lock.',
      ],
    },
    delivery: {
      budget: { requirements: 7, estimates: 5, apiAndData: 7, architecture: 13, deepDive: 9, wrapUp: 4 },
      opening:
        'I will treat the MCP boundary as an untrusted security perimeter first—covering Okta/RFC 8707 audience binding, HTTP vs sandboxed STDIO transport, and indirect prompt injection on tool outputs—before optimizing retrieval quality.',
      traps: [
        'Allowing arbitrary STDIO MCP servers to spawn shell commands via unvalidated arguments.',
        'Using a single shared service-account token for all employees, bypassing per-user ACLs.',
        'Feeding raw Slack/Jira tool outputs directly into the system/user prompt without trust-tagging against prompt injection.',
      ],
      whenPushed: [
        {
          challenge: 'Why query live MCP servers instead of syncing everything into one vector database?',
          answer:
            'Syncing 14 systems with tens of thousands of dynamic Okta/Jira/Slack ACLs creates a stale-permission window where revoked users can still retrieve cached chunks. Live MCP delegates authorization to the source system with RFC 8707 audience-bound tokens.',
        },
        {
          challenge: 'How do you stop a poisoned Jira ticket from hijacking the agent?',
          answer:
            'Three layers: strict schema validation on tool outputs, a post-tool trust-tagger flagging instruction-like payloads, and OPA policy gates on any state-changing tool so read-only context cannot trigger privileged writes.',
        },
      ],
    },
    diagram: `flowchart TB
  U[Employee + Okta] --> GW[Envoy + OPA Gateway]
  GW --> AG[Knowledge Agent]
  AG --> AF[Tool Argument Filter]
  AF --> CB[Vault Credential Broker RFC 8707]
  CB --> HTTP[HTTP MCP: Snowflake / Confluence / Jira / Slack]
  CB --> STDIO[Sandboxed STDIO MCP: Legacy Tools]
  HTTP --> VAL[Output Validator + Trust-Tagger]
  STDIO --> VAL
  VAL --> AG
  AG --> AUD[(Splunk + S3 Audit Log)]`,
  },
  {
    id: 'aisdq-eval-gated-cicd',
    patternId: 'aisdp-eval-platform',
    title: 'Design an eval-gated CI/CD pipeline for an AI product',
    companies: ['Anthropic', 'OpenAI', 'Langfuse', 'Braintrust'],
    minutes: 45,
    steps: {
      define: [
        'Scope team velocity (~50 PRs/week), per-PR cost ceiling (<$40/PR), and p95 PR-to-merge SLA (<90 minutes).',
        'Explain why LLM-as-judge raw scores drift and require statistical calibration against human labels.',
      ],
      data: [
        'Version golden datasets (1,200-4,000 cases per surface), judge prompts, and human calibration labels directly in Git so eval runners stay swappable.',
        'Classify failures using a structured failure-mode taxonomy rather than a single aggregate score.',
      ],
      architecture: [
        'Build a 3-stage pipeline: Stage 1 cheap lint/unit checks, Stage 2 deterministic code evaluators + pinned LLM-as-judge, Stage 3 statistical correction (e.g. judgy) + delta vs main.',
        'Block merge automatically if calibrated pass-rate confidence interval drops below threshold on any critical slice.',
      ],
      evaluate: [
        'Calibrate LLM judge TPR/TNR on a human-labeled validation set and compute corrected true pass rates with confidence intervals.',
        'Track slice-level regressions (e.g. regulated contract types) separately from global averages.',
      ],
      deploy: [
        'Pin judge model IDs and reasoning effort; run a calibrated backup judge across providers for resilience.',
        'Keep every prompt/model change one-click revertible with main-branch baseline artifacts.',
      ],
      wrapup: [
        'Trade off PR latency and per-PR spend against preventing silent quality regressions in production.',
        'Explain how owning golden sets and judge prompts in Git insulates the team from eval vendor churn.',
      ],
    },
    solution: {
      define:
        'Design an eval-gated CI/CD system for a 28-engineer team shipping ~50 AI-surface PRs/week. A single un-evaluated prompt tweak can silently regress a critical enterprise slice, yet CI must stay under $40/PR (~$15K/month total) and under 90 minutes p95 PR-to-merge, with auditable methodology.',
      data:
        'Own the eval assets in Git: versioned YAML golden sets (1,200-4,000 cases per surface, stratified by customer/domain slice), pinned judge prompts, and human-labeled calibration sets. This prevents vendor lock-in if an external eval runner shuts down or is acquired, and ties every PR delta directly to a reproducible commit SHA.',
      architecture:
        'CI runs in three progressive stages so broken PRs fail fast and cheap: Stage 1 runs lint, schema checks, and unit tests (<2 min). Stage 2 runs the golden set through deterministic Python code evaluators (format, citation presence, latency, tool-call validity) and a pinned LLM-as-judge (fixed model ID + effort, with a calibrated cross-provider backup). Stage 3 applies statistical correction (e.g., judgy) using the judge’s measured sensitivity/specificity on human labels to compute a confidence-bounded true pass-rate delta vs `main`.',
      evaluate:
        'Never trust raw LLM-judge percentages alone—a judge that drifts by 10 points invalidates historical comparisons. Report calibrated true pass rates with 95% confidence intervals per domain slice, and require zero statistically significant regressions on regulated/high-value slices before enabling the merge button.',
      deploy:
        'Cache unchanged retrieval/step outputs where deterministic, run judge calls concurrently within provider rate limits, and emit a PR comment summarizing slice deltas and top failure-mode clusters. Re-calibrate the judge quarterly against fresh human-labeled production samples.',
      wrapup:
        'The main trade-off is ~15-35 minutes of CI wall-clock time and ~$15-$35 per PR versus discovering regressions days later through lost renewals. Tiering a fast smoke set on every commit and the full golden set on merge-queue/ready-for-review keeps developer iteration fast.',
      numbers: [
        'Monthly budget: 50 PRs/week × 4.3 weeks × ~$35/PR = ~$7,525/month (well under $15K cap, leaving room for nightly full sweeps).',
        'Per-PR eval volume: 2,000 golden cases × ~1,500 tokens/case = 3M input tokens + ~400K judge output tokens -> ~$10-$30 depending on model tier.',
        'CI latency: 2,000 cases at 50 concurrent judge requests (~2s each) = ~80s for judging + ~10 min pipeline generation = <20 min total (under 90 min SLA).',
      ],
    },
    delivery: {
      budget: { requirements: 6, estimates: 6, apiAndData: 7, architecture: 12, deepDive: 10, wrapUp: 4 },
      opening:
        'I will design this around progressive failure—cheap deterministic checks before LLM judges—and statistical correction of judge scores, because raw LLM-as-judge numbers drift and lie across model or prompt updates.',
      traps: [
        'Using uncalibrated LLM-as-judge scores without measuring false-positive and false-negative rates against human labels.',
        'Averaging across all test cases and letting a 15% regression on a critical enterprise slice hide inside a +1% global average.',
        'Locking golden sets inside a third-party SaaS UI instead of versioning them in Git.',
      ],
      whenPushed: [
        {
          challenge: 'Why not run the full 4,000-case golden set on every single commit push?',
          answer:
            'Running 4,000 cases on every WIP push blows the $40/PR budget and stalls developers. Run deterministic checks + a 200-case smoke slice on every push, and trigger the full calibrated golden set on ready-for-review / merge queue.',
        },
        {
          challenge: 'What if the LLM judge provider has an outage or silently changes weights?',
          answer:
            'Pin exact snapshot model IDs and maintain a pre-calibrated backup judge on a second provider. If the primary judge fails health checks or shifts on the calibration sentinel set, CI falls back or blocks with an explicit calibration alert.',
        },
      ],
    },
    diagram: `flowchart TB
  PR[Developer PR] --> S1[Stage 1: Lint + Unit Tests]
  S1 --> S2[Stage 2: Golden Set + Code Evaluators]
  S2 --> J[Pinned LLM-as-Judge]
  J --> S3[Stage 3: Statistical Correction vs Human Labels]
  S3 --> D{Slice CI Bounds Pass?}
  D -->|Yes| OK[Allow Merge]
  D -->|No| BLK[Block Merge + Failure Taxonomy Report]`,
  },
  {
    id: 'aisdq-advisor-executor-async-agents',
    patternId: 'aisdp-agent-platform',
    title: 'Design a cost-optimized advisor/executor agent with async long-running tools',
    companies: ['OpenAI', 'Anthropic', 'AWS Bedrock', 'Cognition'],
    minutes: 45,
    steps: {
      define: [
        'Clarify cost/latency targets: cheap executor drives routine steps while a frontier advisor is consulted only at hard decision points.',
        'Support long-running tools (minutes to hours) without blocking HTTP connections or losing state across crashes.',
      ],
      data: [
        'Persist a durable call-state record (call_id, status, idempotency_key, deadline, trust_boundary) for every async tool invocation.',
        'Track consult_rate (advisor calls / total steps) and token spend per completed task.',
      ],
      architecture: [
        'Implement the Advisor/Executor loop: fast executor calls `consult_advisor(transcript_summary)` only when uncertain or before high-impact branches.',
        'Return immediate `running` status for slow tools, resume via webhook/queue callback, and treat late results as untrusted input tied to the stored call record.',
      ],
      evaluate: [
        'Plot cost-vs-accuracy Pareto frontier against single-model baselines (all-cheap vs all-frontier) and monitor consult_rate.',
        'Verify clean "blocked exit" behavior when loops hit dead ends or missing permissions instead of hallucinating completion.',
      ],
      deploy: [
        'Bound orchestrator fan-out (e.g., max 6 concurrent isolated subagents, 1 delegation level) to avoid context contention.',
        'Use idempotency keys on side-effecting tools because no managed durable runtime guarantees exactly-once external side effects.',
      ],
      wrapup: [
        'Explain when a single well-prompted model beats multi-agent/advisor-executor overhead.',
        'Identify the consult-rate and latency thresholds where switching back to a single frontier model is cheaper.',
      ],
    },
    solution: {
      define:
        'Design an agent runtime that cuts inference cost by 40-70% without sacrificing frontier reasoning on hard branches, while supporting tools that take 1-30 minutes (e.g., CI runs, data backfills, human approvals). The runtime must survive worker crashes, prevent duplicate side effects, and terminate cleanly with an honest "blocked" status when stuck.',
      data:
        'Store an append-only session event log and a durable `tool_calls` table keyed by `(session_id, call_id, idempotency_key, status, expires_at)`. Subagents receive isolated context windows and return compact structured summaries rather than sharing raw transcripts, preventing context bloat.',
      architecture:
        'An inexpensive Executor model runs the main ReAct loop and handles routine observation/tool formatting. At decision forks or repeated errors, it invokes `consult_advisor`, passing the compact transcript to a frontier Advisor model for a plan/correction. For slow tools, the runtime immediately returns `{status: "running", call_id}` to the loop, suspends the session, and resumes asynchronously when a webhook/queue callback delivers the result—validating `call_id` and trust-tagging the payload before appending it to context. Parallelizable subtasks fan out via an Orchestrator to isolated subagents capped at 1 delegation level and <=6 concurrent workers.',
      evaluate:
        'Benchmark the Advisor/Executor pair on your own task suite against (a) Executor alone at high reasoning effort and (b) Advisor alone. Watch `consult_rate`: if the executor consults on >40-50% of steps, you pay both advisor cost and extra round-trip latency without saving money. Measure blocked-exit precision (admitting "blocked + why" instead of faking success).',
      deploy:
        'Enforce hard per-session token/step budgets, idempotency keys on all external write tools, and explicit deadline timers on suspended async calls. Surface suspended/blocked states in the UI so users can inspect progress or supply missing approvals.',
      wrapup:
        'The key trade-off is orchestration state complexity versus single-model simplicity. Always baseline a single model with the same token budget first; only introduce Advisor/Executor or subagent fan-out when measured cost-quality Pareto curves prove a real win.',
      numbers: [
        'Cost split (illustrative): 18 executor steps (~20K tokens @ $0.25/$1.25 per 1M) + 2 advisor consults (~8K tokens @ $5/$25 per 1M) = ~$0.03 + ~$0.24 = ~$0.27/task vs ~$0.90 all-frontier (~70% savings).',
        'Consult rate guard: target 10-20% consult rate; above 45% consult rate, latency + dual-model overhead erases savings.',
        'Fan-out cap: max 6 concurrent isolated subagents, depth = 1, cutting a 6-module 18-minute sequential scan to ~3.5 minutes wall-clock.',
      ],
    },
    delivery: {
      budget: { requirements: 7, estimates: 6, apiAndData: 7, architecture: 12, deepDive: 9, wrapUp: 4 },
      opening:
        'I will separate the fast execution loop from expensive frontier planning via an Advisor/Executor split, and make slow tools non-blocking with durable call records and honest blocked exits.',
      traps: [
        'Letting the executor consult the advisor on nearly every step, doubling latency while still paying frontier prices.',
        'Holding an HTTP/worker thread open for 10-minute tools instead of suspending with a durable call_id.',
        'Assuming a durable workflow engine gives exactly-once external side effects without idempotency keys.',
      ],
      whenPushed: [
        {
          challenge: 'Why not just use a multi-agent swarm for everything?',
          answer:
            'Isolated subagents buy wall-clock time on decomposable, checkable work, not raw accuracy. Unbounded nesting and peer-to-peer chat explode token cost and state bugs, so cap at 1 delegation level and ~6 concurrent workers.',
        },
        {
          challenge: 'What happens when a slow async tool callback arrives 20 minutes late or contains prompt injection?',
          answer:
            'The runtime matches it against the stored `(session_id, call_id)` record, drops expired/duplicate callbacks, and wraps the payload in untrusted-output delimiters before waking the executor.',
        },
      ],
    },
    diagram: `flowchart TB
  EX[Cheap Executor Loop] -->|Hard decision| ADV[Frontier Advisor Consult]
  ADV -->|Plan / correction| EX
  EX -->|Slow tool| REC[(Durable Call Record)]
  REC -->|Immediate running status| EX
  CB[Async Webhook / Queue] -->|Validated by call_id| EX
  EX -->|Decomposable work| ORCH[Orchestrator <=6 Subagents]
  EX -->|Dead end| BLK[Honest Blocked Exit]`,
  },
]
