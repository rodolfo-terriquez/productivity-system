/**
 * Flow Design Builder
 * Interactive wizard for designing productivity flows
 */

// ============================================
// State Management
// ============================================

const state = {
  currentStep: 1,
  totalSteps: 14,
  quadrant: null,
  processes: ["capture", "doing", "cleanup"], // Always included
  components: {
    capture: [],
    triage: [],
    processing: [],
    organizing: [],
    planning: [],
    delegating: [],
    doing: [],
    reviewing: [],
    cleanup: ["archive"],
  },
};

// Quadrant configurations
const quadrantConfig = {
  "filter-fast": {
    name: "Filter Fast",
    subtitle: "High Volume + Simple",
    examples: "Customer support, email management, administrative work",
    painPoints: "Drowning in volume, things slip through cracks",
    coreNeed: "Quick routing and execution",
    whyItWorks:
      "Minimal friction from capture to completion. Quick action filter handles trivial items immediately during triage. Decision gate prevents non-actionable items from entering your contexts. Context lists let you batch similar work for efficiency. Aging view catches items silently going stale.",
    dailyRhythm: [
      "Morning: Process Aggregator → Inbox (5 min)",
      "Triage Inbox using Quick Actions + Decision Gate (10 min)",
      "Route surviving items to Contexts",
      "Pull from Contexts → Today based on your location/situation",
      "Execute in batches (all calls together, all computer work together)",
      "End of day: Move completed items toward Archive",
    ],
    processes: {
      essential: ["capture", "triage", "doing", "cleanup"],
      recommended: ["organizing", "reviewing"],
      optional: ["delegating"],
      skip: ["processing", "planning"],
    },
  },
  "sort-shape": {
    name: "Sort & Shape",
    subtitle: "High Volume + Complex",
    examples: "Project management, team coordination, consulting",
    painPoints: "Everything needs clarification, handoffs everywhere",
    coreNeed: "Categorization and clarification at scale",
    whyItWorks:
      "Full pipeline to handle volume and complexity. Queue prevents bottleneck at capture and ensures nothing gets organized until it's clear. Project skeletons force clarity before work begins. Dependency mapping prevents surprises. Priority matrix creates honest trade-offs. Waiting For with dates prevents delegation black holes. Weekly review is the forcing function.",
    processingWorkflow: [
      "Take vague item from Queue",
      "Apply Project Skeleton: What's the goal? Success criteria? Constraints?",
      "Break into phases with clear deliverables",
      "Add metadata: owner tags (@name), dependencies, due dates",
      "Move to Active Projects in appropriate phase",
      "Add any delegated items to Waiting For",
    ],
    processes: {
      essential: [
        "capture",
        "triage",
        "processing",
        "organizing",
        "delegating",
        "reviewing",
        "doing",
        "cleanup",
      ],
      recommended: ["planning"],
      optional: [],
      skip: [],
    },
  },
  "keep-simple": {
    name: "Keep Simple",
    subtitle: "Low Volume + Simple",
    examples: "Focused role with clear responsibilities, maintenance work",
    painPoints: "Over-engineering, system overhead exceeds benefit",
    coreNeed: "Frictionless capture to completion",
    whyItWorks:
      "Absolute minimum viable flow. Items flow directly from Inbox to Today to Archive. The key is limiting Today to what's actually doable - this prevents the overwhelm that kills simple systems. Projects section is truly optional. If this feels too simple, resist the urge to complicate it - simplicity is the feature, not a bug.",
    dailyRhythm: [
      "Morning: Glance at Inbox, pull 3-5 items to Today",
      "During day: Work from Today list",
      "End of day: Check off completed items (move to Archive if desired)",
    ],
    processes: {
      essential: ["capture", "doing", "cleanup"],
      recommended: ["reviewing"],
      optional: ["organizing"],
      skip: ["triage", "processing", "planning", "delegating"],
    },
  },
  "craft-plan": {
    name: "Craft & Plan",
    subtitle: "Low Volume + Complex",
    examples: "Research, writing, design, strategic work",
    painPoints: "Unclear next steps, competing priorities, perfectionism",
    coreNeed: "Thinking through and scheduling deep work",
    whyItWorks:
      "Emphasis on thinking through work before doing. The journal captures everything without pressure to organize immediately. Processing turns vague ideas into clear next actions. Time buckets manage long-term horizons. Constraint filter matches work to actual capacity. Commitment limiter prevents overload that kills creative work. Double review ensures nothing slips. Time blocking protects deep work.",
    processingWorkflow: [
      "Daily: Capture everything in Journal under today's date",
      "Weekly: Review journal entries in Processing Space",
      "For each actionable item: Apply Task Expander (what are ALL the steps?)",
      "Move expanded tasks to appropriate project and phase",
      "Update Project Status Board",
    ],
    planningWorkflow: [
      "Friday: Use Constraint Filter to understand next week's capacity",
      "Friday: Check Commitment Limiter - are you overloaded?",
      "Friday: Update Project Status Board and identify week's priorities",
      "Each morning: Pull from projects into Today's Plan based on energy/context",
      "Use time blocks to protect deep work from shallow interruptions",
    ],
    processes: {
      essential: [
        "capture",
        "processing",
        "organizing",
        "planning",
        "doing",
        "reviewing",
        "cleanup",
      ],
      recommended: [],
      optional: [],
      skip: ["triage", "delegating"],
    },
  },
};

// Process order for flow display
const processOrder = [
  "capture",
  "triage",
  "processing",
  "organizing",
  "planning",
  "delegating",
  "doing",
  "reviewing",
  "cleanup",
];

// Process display names
const processNames = {
  capture: "📥 Capture",
  triage: "🔀 Triage",
  processing: "🔧 Processing",
  organizing: "📂 Organizing",
  planning: "🎯 Planning",
  delegating: "👥 Delegating",
  doing: "⚡ Doing",
  reviewing: "🔍 Reviewing",
  cleanup: "🧹 Cleanup",
};

// Component descriptions (from components-and-processes.md)
const componentDescriptions = {
  // Capture
  inbox: {
    name: "Inbox",
    description:
      "Single entry point for concentrating all new items. Removes the cognitive overhead of deciding where something belongs at capture time. Acts as a buffer between the outside world and your organized system.",
    tips: "Create a prominent '📥 Inbox' bullet at the top of your workspace. Everything goes here first, then gets processed and moved to its proper location.",
  },
  journal: {
    name: "Journal/Agenda",
    description:
      "A dated place for quickly capturing the day's notes, ideas, and tasks as they occur. Serves dual purposes - fast capture in the moment and a chronological log for future reference.",
    tips: "Create a '📔 Journal' section with date-stamped bullets. Use todos, colors, or hashtags like #idea, #question for later filtering. Mirror important items to their proper project locations.",
  },
  aggregator: {
    name: "Aggregator",
    description:
      "Collects information flowing in from multiple sources or people into one unified view. Particularly useful in collaborative environments or when you receive input via email, in-person, forms, etc. Prevents items from getting lost across different channels.",
    tips: "Create a '🔄 Aggregator' with sub-bullets for each source: 'From Email', 'From Team', 'Mobile Captures', 'Web Clips'. Tag items with their source (#email, #slack) for filtering.",
  },
  templates: {
    name: "Ingress Templates",
    description:
      "Pre-structured format that standardizes how you capture recurring types of information. Ensures consistency, speeds up entry, and prompts you to include necessary details you might otherwise forget.",
    tips: "Store templates in a dedicated section. Build structures with placeholder text. Use the template slash command to quickly insert when needed.",
  },
  // Triage
  "decision-gate": {
    name: "Decision Gate",
    description:
      "A deliberate checkpoint that routes items based on simple criteria. Acts as evaluation point where you quickly assess incoming items and decide their destination.",
    tips: "Ask questions like: Is this actionable? Is this a project? Can I do this now? When should this be completed? Route items based on answers.",
  },
  queue: {
    name: "Queue",
    description:
      "A holding area for items in your workflow. Items are tagged or labeled to indicate where they should go next. Enables batch processing by grouping similar items together, reducing context switching during triage.",
    tips: "Tag items in the queue or set up a structure based on what's needed: 'Needs descriptions', 'Missing resources', etc.",
  },
  "relevance-filter": {
    name: "Relevance Filter",
    description:
      "A checkpoint that evaluates whether incoming items align with current goals, priorities, or areas of focus. Prevents system bloat by eliminating irrelevant items before they enter your workflow.",
    tips: "Ask: Does this align with my goals? Will this matter in 3 months? Route to normal triage, delete, or tag #maybe-later.",
  },
  "quick-action": {
    name: "Quick Action Filter",
    description:
      "A screening step that identifies items you can complete in under 2 minutes. Reduces triage volume by handling micro-tasks immediately instead of routing them through your full system.",
    tips: "As you review inbox items, ask: Can I complete this in under 2 minutes? If yes, do it immediately. If no, continue with normal triage.",
  },
  "unclear-parking": {
    name: "Unclear Items Parking",
    description:
      "A temporary holding area for items that lack enough context to categorize or route. Prevents triage bottlenecks by letting you continue processing other items while unclear ones wait for clarification.",
    tips: "Add notes indicating what's missing: 'Need more context from Sarah', 'Unclear if this is my responsibility'. Tag with #needs-clarity. Review weekly.",
  },
  // Processing
  "task-expander": {
    name: "Task Expander",
    description:
      "Transforms vague intentions into concrete, actionable tasks with clear definitions. Adds necessary context like next actions, success criteria, estimated time, or required resources.",
    tips: "Add sub-bullets for: Next action, Time estimate (#15min, #1hr), Context (#home, #computer), Waiting on (blockers). Use #fuzzy tag on unclear items.",
  },
  "project-skeleton": {
    name: "Project Skeleton",
    description:
      "A standardized template structure for new projects that ensures consistency and completeness. Highlights what information is missing, speeds up setup, and helps prevent missing steps.",
    tips: "Include: Overview, Phases, Next Actions, Waiting, Resources & Links. Set tags inside templates for easy filtering across projects.",
  },
  "metadata-enricher": {
    name: "Metadata Enricher",
    description:
      "Systematically adds tags, properties, or attributes that help items move through your workflow. Enables better filtering, sorting, and decisions further down in your flow.",
    tips: "Use tags for Time (#5min, #30min), Energy (#high-energy, #low-energy), Context (#home, #office), Status (#active, #waiting), Priority (#p1, #p2).",
  },
  // Organizing
  "nested-containers": {
    name: "Nested Containers",
    description:
      "A hierarchical structure that holds related items at different levels of granularity. A common pattern is Area > Project > Task. Provides both broad categorization and detailed organization.",
    tips: "Create hierarchy using indentation: Life Areas → Work/Personal → Projects → Tasks. Use nested searches with hashtags to sort across hierarchies.",
  },
  "time-buckets": {
    name: "Time Buckets",
    description:
      "Groups of items organized by when they need attention: 'now', 'this week', 'this month', 'later'. Helps manage scope and prevents distant-future tasks from cluttering immediate focus.",
    tips: "Create sections: 🔥 Now, 📅 This Week, 🗓️ This Month, 🔮 Later. Move items between buckets during regular reviews.",
  },
  "sequential-list": {
    name: "Sequential List",
    description:
      "Items arranged in a deliberate order reflecting priority, dependencies, or intended sequence of execution. Removes decision-making overhead during execution.",
    tips: "List tasks in exact order to be done (top to bottom). Use todos so you can filter them out using 'show completed' option.",
  },
  "context-lists": {
    name: "Context Lists",
    description:
      "Groupings based on shared situational factors like location, tools needed, energy level, or life area. Allows you to filter for what's actually doable in your current situation.",
    tips: "Create sections with contexts: 💻 Computer, 📞 Calls, 🏠 Home. Use keyboard shortcuts to jump between contexts quickly.",
  },
  "reference-library": {
    name: "Reference Library",
    description:
      "A collection of informational notes, documents, or resources organized by topic or theme. Explicitly non-actionable, designed for storage and retrieval of knowledge rather than task tracking.",
    tips: "Create '📚 Reference' with sections: Code Snippets, Reading Notes, Learnings & Insights, How-Tos & Procedures. Add tags to filter content types.",
  },
  "tag-cloud": {
    name: "Tag Cloud",
    description:
      "A flexible, multi-dimensional labeling system that allows items to belong to multiple categories simultaneously. Enables complex filtering and cross-sectional views.",
    tips: "Create a Tag Index with Topics (#psychology, #design), Content types (#article, #book), Themes (#decision-making), Sources (#book-atomic-habits).",
  },
  // Planning
  "commitment-limiter": {
    name: "Commitment Limiter",
    description:
      "An artificial constraint that caps how many items can be 'in progress' at once. Creates artificial scarcity to force prioritization.",
    tips: "Create a space for 'active tasks' with a strict limit (e.g., max 3). Tag active items with #now, #active, or #doing.",
  },
  "constraint-filter": {
    name: "Constraint Filter",
    description:
      "A reality-check layer that considers your actual available resources - time, energy, location, tools, or people. Prevents overcommitting by forcing realistic assessment.",
    tips: "Use multi-tag searches matching your current reality: '#task #home #30min #low-energy' shows tasks doable at home with low energy in 30 minutes.",
  },
  "priority-matrix": {
    name: "Priority Matrix",
    description:
      "A visual system plotting items against two dimensions (urgency/importance, effort/impact) to force explicit trade-offs. Reveals quick wins, strategic investments, or time wasters.",
    tips: "Use tags: 🔴 Urgent & Important (#q1), 🟡 Not Urgent & Important (#q2), 🟠 Urgent & Not Important (#q3), ⚪ Neither (#q4).",
  },
  "dependency-mapper": {
    name: "Dependency Mapper",
    description:
      "A visual way of showing which tasks are blocked, depend on others, or are blocking other work. Helps identify bottlenecks and parallel work opportunities.",
    tips: "Use indentation and notes to show dependencies. Tag with #blocked or #waiting. Create explicit dependency sections showing chains.",
  },
  // Delegating
  "waiting-for-list": {
    name: "Waiting For List",
    description:
      "A tracking system for items you've handed off to others. Has a date component so you know when to check in. Prevents delegated work from disappearing while keeping it off your active list.",
    tips: "Structure: 'Budget approval - Follow up 2025-01-20 #waiting @sarah'. Use tags for each person. Mirror items from original projects.",
  },
  "owner-labels": {
    name: "Owner Labels",
    description:
      "A clear designation showing who's responsible for an item. Makes accountability explicit and enables filtering by person.",
    tips: "Use person tags consistently: @sarah, @john, @me. Create searches like 'is:todo @john' to see all open items assigned to someone.",
  },
  "handover-template": {
    name: "Handover Template",
    description:
      "A standardized format for transferring work that includes context, specific tasks, expected outcomes, deadlines, and success criteria. Reduces miscommunication.",
    tips: "Include: Goal, Context, Tasks, Timeline, Resources. Add #check-in with dates for follow-up reminders.",
  },
  // Doing
  "time-blocks": {
    name: "Time Blocks",
    description:
      "Dedicated chunks of calendar time reserved for specific work. Creates protected space, reduces context switching, and makes time commitments concrete.",
    tips: "Structure with time ranges: '9-11: Deep work', '11-12: Admin'. Use calendar for reminders when blocks start. Use templates for quick daily setup.",
  },
  "calendar-view": {
    name: "Calendar View",
    description:
      "A date-based visualization showing scheduled commitments, deadlines, or time blocks. Essential for coordinating time-specific work and seeing capacity.",
    tips: "Use Workflowy's built-in calendar with week view and kanban format. Bring in your daily template with /template command.",
  },
  "todo-list": {
    name: "Sequential Todo List",
    description:
      "A curated selection of items committed to for the current day. Deliberately limited in scope to match realistic capacity.",
    tips: "Create '⭐ Today' at top of workspace. Each morning, move or mirror 3-7 items here. End of day: complete, delete, or archive items.",
  },
  kanban: {
    name: "Kanban Board",
    description:
      "Highly visual way of representing current state of a process and status of items in the flow. Makes work status immediately visible and reveals bottlenecks.",
    tips: "Create columns: 📝 To Do, 🏃 In Progress, 🛑 Pending, ✅ Done. Mirror tasks from their original projects to track without moving.",
  },
  "focus-timer": {
    name: "Focus Timer",
    description:
      "Structured work sessions with defined intervals for work and rest. Creates artificial urgency, prevents burnout, and helps calibrate time estimates.",
    tips: "Log sessions in Workflowy: 'Project draft 🍅🍅🍅'. Use external timer for actual timing. Search 'today 🍅' to see daily efforts.",
  },
  "batch-processor": {
    name: "Batch Processor",
    description:
      "A dedicated session for completing multiple similar small tasks in one sitting. Greatly reduces context-switching overhead.",
    tips: "Create categories: 📧 Quick Emails, 📞 Quick Calls, 💰 Expenses, ✏️ Small Edits. Tag items with batch type. Time-box sessions (~30 min max).",
  },
  // Reviewing
  checklist: {
    name: "Review Checklist",
    description:
      "A recurring agenda that prompts you to examine specific aspects of your system on a schedule (daily, weekly, monthly). Ensures maintenance happens regularly.",
    tips: "Weekly: Clear inboxes, review calendar, check #waiting items, review #active projects, choose priorities, archive completed items.",
  },
  "status-board": {
    name: "Project Status Board",
    description:
      "A high-level view showing all active projects and their current state. Prevents projects from stalling silently and helps identify what needs attention.",
    tips: "Mirror project containers into status categories: 🟢 On Track, 🟡 At Risk, 🔴 Blocked, 🛑 On Hold. Keep visible in your workspace.",
  },
  "aging-view": {
    name: "Aging View",
    description:
      "A view that filters incomplete items based on time that has passed. Surfaces work that's stuck, blocked, or quietly dying.",
    tips: "Use searches: 'is:todo created:14d' (stale 2 weeks), '#project -changed:7d' (untouched projects). Save as custom shortcuts.",
  },
  // Cleanup
  archive: {
    name: "Archive",
    description:
      "A designated end-state for completed, cancelled, or irrelevant items. Maintains a sense of closure while preserving history for potential reference.",
    tips: "Create '📦 Archive' with dated sections (Year > Quarter > Month). Move (not mirror) completed items here. Keep collapsed but searchable.",
  },
  log: {
    name: "Log",
    description:
      "A chronologically organized archive of completed items. Maintains historical record for accountability, reference, or reflection.",
    tips: "Create '📜 Log' at top level for easy exclusion from searches. Structure: Year > Month > Completed items.",
  },
  "refactor-pass": {
    name: "Refactor Pass",
    description:
      "A periodic maintenance session dedicated to consolidating, renaming, retagging, or reorganizing accumulated junk. Combats system decay.",
    tips: "Create checklist: Merge duplicate tags, rename unclear tasks, delete empty containers, consolidate notes, update templates. Schedule monthly.",
  },
};

// Component display names
const componentNames = {
  // Capture
  inbox: "Inbox",
  journal: "Journal/Agenda",
  aggregator: "Aggregator",
  templates: "Templates",
  // Triage
  "decision-gate": "Decision Gate",
  queue: "Queue",
  "relevance-filter": "Relevance Filter",
  "quick-action": "Quick Action Filter",
  "unclear-parking": "Unclear Items Parking",
  // Processing
  "task-expander": "Task Expander",
  "project-skeleton": "Project Skeleton",
  "metadata-enricher": "Metadata Enricher",
  // Organizing
  "nested-containers": "Nested Containers",
  "time-buckets": "Time Buckets",
  "sequential-list": "Sequential List",
  "context-lists": "Context Lists",
  "reference-library": "Reference Library",
  "tag-cloud": "Tag Cloud",
  // Planning
  "commitment-limiter": "Commitment Limiter",
  "constraint-filter": "Constraint Filter",
  "priority-matrix": "Priority Matrix",
  "dependency-mapper": "Dependency Mapper",
  // Delegating
  "waiting-for-list": "Waiting For List",
  "owner-labels": "Owner Labels",
  "handover-template": "Handover Template",
  // Doing
  "time-blocks": "Time Blocks",
  "calendar-view": "Calendar View",
  "todo-list": "Sequential Todo List",
  kanban: "Kanban Board",
  "focus-timer": "Focus Timer",
  "batch-processor": "Batch Processor",
  // Reviewing
  checklist: "Review Checklist",
  "status-board": "Project Status Board",
  "aging-view": "Aging View",
  // Cleanup
  archive: "Archive",
  log: "Log",
  "refactor-pass": "Refactor Pass",
};

// ============================================
// DOM Elements
// ============================================

const elements = {
  progressFill: document.getElementById("progressFill"),
  progressText: document.getElementById("progressText"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
  sidebar: document.getElementById("sidebar"),
  sidebarQuadrant: document.getElementById("sidebarQuadrant"),
  flowChain: document.getElementById("flowChain"),
  componentsSummary: document.getElementById("componentsSummary"),
  quadrantDetails: document.getElementById("quadrantDetails"),
  copyBtn: document.getElementById("copyBtn"),
  startOverBtn: document.getElementById("startOverBtn"),
  sidebarFooter: document.getElementById("sidebarFooter"),
  clearAllBtn: document.getElementById("clearAllBtn"),
};

// ============================================
// Step Navigation
// ============================================

function getVisibleSteps() {
  const steps = [];
  document.querySelectorAll(".step").forEach((step) => {
    const requires = step.dataset.requires;
    if (!requires || state.processes.includes(requires)) {
      steps.push(parseInt(step.dataset.step));
    }
  });
  return steps.sort((a, b) => a - b);
}

function getCurrentStepIndex() {
  const visibleSteps = getVisibleSteps();
  return visibleSteps.indexOf(state.currentStep);
}

function goToStep(stepNum) {
  // Hide all steps
  document.querySelectorAll(".step").forEach((step) => {
    step.classList.remove("active");
  });

  // Show current step
  const currentStepEl = document.querySelector(`.step[data-step="${stepNum}"]`);
  if (currentStepEl) {
    currentStepEl.classList.add("active");
  }

  state.currentStep = stepNum;
  updateProgress();
  updateNavButtons();
  updateSidebar();

  // Generate preview/export content on those steps
  if (stepNum === 13) {
    generateFlowPreview();
  }
  if (stepNum === 14) {
    generateExport();
  }

  // Scroll to top
  window.scrollTo(0, 0);
}

function nextStep() {
  const visibleSteps = getVisibleSteps();
  const currentIndex = getCurrentStepIndex();

  if (currentIndex < visibleSteps.length - 1) {
    goToStep(visibleSteps[currentIndex + 1]);
  }
}

function prevStep() {
  const visibleSteps = getVisibleSteps();
  const currentIndex = getCurrentStepIndex();

  if (currentIndex > 0) {
    goToStep(visibleSteps[currentIndex - 1]);
  }
}

function updateProgress() {
  const visibleSteps = getVisibleSteps();
  const currentIndex = getCurrentStepIndex();
  const progress = ((currentIndex + 1) / visibleSteps.length) * 100;

  elements.progressFill.style.width = `${progress}%`;
  elements.progressText.textContent = `Step ${currentIndex + 1} of ${visibleSteps.length}`;
}

function updateNavButtons() {
  const visibleSteps = getVisibleSteps();
  const currentIndex = getCurrentStepIndex();

  elements.prevBtn.disabled = currentIndex === 0;

  if (currentIndex === visibleSteps.length - 1) {
    elements.nextBtn.textContent = "Done";
    elements.nextBtn.disabled = true;
  } else if (currentIndex === 0) {
    elements.nextBtn.textContent = "Get Started →";
    elements.nextBtn.disabled = false;
  } else {
    elements.nextBtn.textContent = "Next →";
    elements.nextBtn.disabled = false;
  }
}

// ============================================
// Quadrant Selection
// ============================================

function selectQuadrant(quadrant) {
  state.quadrant = quadrant;
  const config = quadrantConfig[quadrant];

  // Update visual selection
  document.querySelectorAll(".quadrant-cell").forEach((cell) => {
    cell.classList.toggle("selected", cell.dataset.quadrant === quadrant);
  });

  // Show details
  elements.quadrantDetails.innerHTML = `
    <h4>${config.name} <span style="color: var(--color-text-muted); font-weight: normal;">(${config.subtitle})</span></h4>
    <p class="examples"><span class="label">Examples:</span> ${config.examples}</p>
    <p class="pain-points"><span class="label">Pain points:</span> ${config.painPoints}</p>
    <p class="core-need"><span class="label">Core need:</span> ${config.coreNeed}</p>
  `;
  elements.quadrantDetails.classList.add("visible");

  // Set default processes based on quadrant
  updateProcessDefaults(config);

  // Update sidebar
  elements.sidebarQuadrant.textContent = config.name;
  updateSidebar();
}

function updateProcessDefaults(config) {
  const checkboxes = document.querySelectorAll('input[name="process"]');

  checkboxes.forEach((checkbox) => {
    const process = checkbox.value;
    const badge = document.querySelector(`[data-badge="${process}"]`);

    if (
      config.processes.essential.includes(process) ||
      ["capture", "doing", "cleanup"].includes(process)
    ) {
      checkbox.checked = true;
      if (badge) {
        badge.textContent = "Essential";
        badge.className = "process-badge essential";
      }
    } else if (config.processes.recommended.includes(process)) {
      checkbox.checked = true;
      if (badge) {
        badge.textContent = "Recommended";
        badge.className = "process-badge recommended";
      }
    } else if (config.processes.optional.includes(process)) {
      checkbox.checked = false;
      if (badge) {
        badge.textContent = "Optional";
        badge.className = "process-badge optional";
      }
    } else {
      checkbox.checked = false;
      if (badge) {
        badge.textContent = "Skip";
        badge.className = "process-badge optional";
      }
    }
  });

  updateSelectedProcesses();
}

function updateSelectedProcesses() {
  const checkboxes = document.querySelectorAll('input[name="process"]:checked');
  state.processes = Array.from(checkboxes).map((cb) => cb.value);
  updateSidebar();
  updateProgress();
  updateNavButtons();
}

// ============================================
// Component Selection
// ============================================

function selectCapture(component) {
  // Toggle selection for capture (can have multiple)
  const index = state.components.capture.indexOf(component);
  if (index > -1) {
    state.components.capture.splice(index, 1);
  } else {
    state.components.capture.push(component);
  }

  updateCaptureDisplay();
  updateSidebar();
}

function updateCaptureDisplay() {
  const container = document.getElementById("captureComponents");

  // Update button states
  document.querySelectorAll("[data-capture]").forEach((btn) => {
    btn.classList.toggle(
      "selected",
      state.components.capture.includes(btn.dataset.capture),
    );
  });

  // Update display
  if (state.components.capture.length === 0) {
    container.innerHTML =
      '<span class="placeholder">Select an option above</span>';
  } else {
    container.innerHTML = state.components.capture
      .map(
        (c) => `<span class="selected-component">${componentNames[c]}</span>`,
      )
      .join("");
  }
}

function selectTriage(component) {
  // Primary triage component (mutually exclusive)
  const primaryComponents = ["decision-gate", "queue"];

  if (primaryComponents.includes(component)) {
    // Remove other primary components
    state.components.triage = state.components.triage.filter(
      (c) => !primaryComponents.includes(c),
    );
    state.components.triage.push(component);
  }

  updateTriageDisplay();
  updateSidebar();
}

function toggleTriageAdd(component) {
  const index = state.components.triage.indexOf(component);
  if (index > -1) {
    state.components.triage.splice(index, 1);
  } else {
    state.components.triage.push(component);
  }

  updateTriageDisplay();
  updateSidebar();
}

function updateTriageDisplay() {
  const container = document.getElementById("triageComponents");

  // Update button states
  document.querySelectorAll("[data-triage]").forEach((btn) => {
    btn.classList.toggle(
      "selected",
      state.components.triage.includes(btn.dataset.triage),
    );
  });
  document.querySelectorAll("[data-triage-add]").forEach((btn) => {
    btn.classList.toggle(
      "selected",
      state.components.triage.includes(btn.dataset.triageAdd),
    );
  });

  // Update display
  if (state.components.triage.length === 0) {
    container.innerHTML =
      '<span class="placeholder">Select options above</span>';
  } else {
    container.innerHTML = state.components.triage
      .map(
        (c) => `<span class="selected-component">${componentNames[c]}</span>`,
      )
      .join("");
  }
}

function updateProcessingComponents() {
  const checkboxes = document.querySelectorAll(
    'input[name="processing-component"]:checked',
  );
  state.components.processing = Array.from(checkboxes).map((cb) => cb.value);
  updateSidebar();
}

function selectOrganizing(component) {
  // Toggle selection (can select multiple)
  const index = state.components.organizing.indexOf(component);
  if (index > -1) {
    state.components.organizing.splice(index, 1);
  } else {
    state.components.organizing.push(component);
  }

  updateOrganizingDisplay();
  updateSidebar();
}

function updateOrganizingDisplay() {
  const container = document.getElementById("organizingComponents");

  // Update button states
  document.querySelectorAll("[data-organizing]").forEach((btn) => {
    btn.classList.toggle(
      "selected",
      state.components.organizing.includes(btn.dataset.organizing),
    );
  });

  // Update display
  if (state.components.organizing.length === 0) {
    container.innerHTML =
      '<span class="placeholder">Select an option above</span>';
  } else {
    container.innerHTML = state.components.organizing
      .map(
        (c) => `<span class="selected-component">${componentNames[c]}</span>`,
      )
      .join("");
  }
}

function selectPlanning(component) {
  // Single selection for planning
  state.components.planning = [component];

  updatePlanningDisplay();
  updateSidebar();
}

function updatePlanningDisplay() {
  const container = document.getElementById("planningComponents");

  // Update button states
  document.querySelectorAll("[data-planning]").forEach((btn) => {
    btn.classList.toggle(
      "selected",
      state.components.planning.includes(btn.dataset.planning),
    );
  });

  // Update display
  if (state.components.planning.length === 0) {
    container.innerHTML =
      '<span class="placeholder">Select your primary pain point above</span>';
  } else {
    container.innerHTML = state.components.planning
      .map(
        (c) => `<span class="selected-component">${componentNames[c]}</span>`,
      )
      .join("");
  }
}

function updateDelegatingComponents() {
  const checkboxes = document.querySelectorAll(
    'input[name="delegating-component"]:checked',
  );
  state.components.delegating = Array.from(checkboxes).map((cb) => cb.value);
  updateSidebar();
}

function selectDoingSchedule(hasSchedule) {
  const followup = document.getElementById("doingFollowup");

  if (hasSchedule === "yes") {
    followup.innerHTML = `
      <p class="question">Do you prefer text or visual format?</p>
      <div class="options">
        <button class="option-btn" data-doing="time-blocks">
          <span class="option-title">Text/linear format</span>
          <span class="option-result">→ Time Blocks</span>
        </button>
        <button class="option-btn" data-doing="calendar-view">
          <span class="option-title">Visual/spatial format</span>
          <span class="option-result">→ Calendar View</span>
        </button>
      </div>
    `;
  } else {
    followup.innerHTML = `
      <p class="question">How do you prefer to work?</p>
      <div class="options">
        <button class="option-btn" data-doing="todo-list">
          <span class="option-title">By priority order</span>
          <span class="option-result">→ Sequential Todo List</span>
        </button>
        <button class="option-btn" data-doing="kanban">
          <span class="option-title">Need to see progress/status</span>
          <span class="option-result">→ Kanban Board</span>
        </button>
      </div>
    `;
  }

  followup.style.display = "block";

  // Update button states
  document.querySelectorAll("[data-doing-schedule]").forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.doingSchedule === hasSchedule);
  });

  // Attach event listeners to new buttons
  followup.querySelectorAll("[data-doing]").forEach((btn) => {
    btn.addEventListener("click", () =>
      selectDoingComponent(btn.dataset.doing),
    );
  });
}

function selectDoingComponent(component) {
  // Remove other primary doing components
  const primaryComponents = [
    "time-blocks",
    "calendar-view",
    "todo-list",
    "kanban",
  ];
  state.components.doing = state.components.doing.filter(
    (c) => !primaryComponents.includes(c),
  );
  state.components.doing.push(component);

  updateDoingDisplay();
  updateSidebar();
}

function toggleDoingAdd(component) {
  const index = state.components.doing.indexOf(component);
  if (index > -1) {
    state.components.doing.splice(index, 1);
  } else {
    state.components.doing.push(component);
  }

  updateDoingDisplay();
  updateSidebar();
}

function updateDoingDisplay() {
  const container = document.getElementById("doingComponents");

  // Update button states
  document.querySelectorAll("[data-doing]").forEach((btn) => {
    btn.classList.toggle(
      "selected",
      state.components.doing.includes(btn.dataset.doing),
    );
  });
  document.querySelectorAll("[data-doing-add]").forEach((btn) => {
    btn.classList.toggle(
      "selected",
      state.components.doing.includes(btn.dataset.doingAdd),
    );
  });

  // Update display
  if (state.components.doing.length === 0) {
    container.innerHTML =
      '<span class="placeholder">Answer the questions above</span>';
  } else {
    container.innerHTML = state.components.doing
      .map(
        (c) => `<span class="selected-component">${componentNames[c]}</span>`,
      )
      .join("");
  }
}

function selectReviewing(type) {
  const followup = document.getElementById("reviewingFollowup");

  if (type === "checklist") {
    state.components.reviewing = ["checklist"];
    followup.style.display = "none";
  } else {
    state.components.reviewing = [];
    followup.style.display = "block";
  }

  // Update button states
  document.querySelectorAll("[data-reviewing]").forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.reviewing === type);
  });

  updateReviewingDisplay();
  updateSidebar();
}

function toggleReviewingAdd(component) {
  const index = state.components.reviewing.indexOf(component);
  if (index > -1) {
    state.components.reviewing.splice(index, 1);
  } else {
    state.components.reviewing.push(component);
  }

  updateReviewingDisplay();
  updateSidebar();
}

function updateReviewingDisplay() {
  const container = document.getElementById("reviewingComponents");

  // Update button states
  document.querySelectorAll("[data-reviewing-add]").forEach((btn) => {
    btn.classList.toggle(
      "selected",
      state.components.reviewing.includes(btn.dataset.reviewingAdd),
    );
  });

  // Update display
  if (state.components.reviewing.length === 0) {
    container.innerHTML =
      '<span class="placeholder">Answer the questions above</span>';
  } else {
    container.innerHTML = state.components.reviewing
      .map(
        (c) => `<span class="selected-component">${componentNames[c]}</span>`,
      )
      .join("");
  }
}

function updateCleanupComponents() {
  const checkboxes = document.querySelectorAll(
    'input[name="cleanup-component"]:checked',
  );
  state.components.cleanup = Array.from(checkboxes).map((cb) => cb.value);
  updateSidebar();
}

// ============================================
// Sidebar Updates
// ============================================

// Map processes to their step numbers
const processStepMap = {
  capture: 4,
  triage: 5,
  processing: 6,
  organizing: 7,
  planning: 8,
  delegating: 9,
  doing: 10,
  reviewing: 11,
  cleanup: 12,
};

function updateSidebar() {
  // Update flow chain
  const selectedProcesses = state.processes.filter((p) =>
    processOrder.includes(p),
  );
  selectedProcesses.sort(
    (a, b) => processOrder.indexOf(a) - processOrder.indexOf(b),
  );

  // Show/hide clear button based on whether quadrant is selected
  if (elements.sidebarFooter) {
    elements.sidebarFooter.style.display = state.quadrant ? "block" : "none";
  }

  if (selectedProcesses.length === 0 || !state.quadrant) {
    elements.flowChain.innerHTML =
      '<span class="flow-placeholder">Click "Get Started" to begin</span>';
    elements.componentsSummary.innerHTML = "";
    return;
  }

  // Build flow chain display with components under each process
  // Determine which process corresponds to current step
  const currentStepProcess = Object.entries(processStepMap).find(
    ([process, step]) => step === state.currentStep,
  )?.[0];

  let flowHTML = "";
  selectedProcesses.forEach((process, index) => {
    const components = state.components[process];
    const componentList =
      components && components.length > 0
        ? `<span class="flow-node-components">${components.map((c) => componentNames[c] || c).join(", ")}</span>`
        : "";
    const isActive = process === currentStepProcess;

    flowHTML += `<div class="flow-node-group ${isActive ? "active" : ""}" data-process="${process}">
      <span class="flow-node">${processNames[process]}</span>
      ${componentList}
    </div>`;

    if (index < selectedProcesses.length - 1) {
      flowHTML += '<span class="flow-arrow">↓</span>';
    }
  });
  elements.flowChain.innerHTML = flowHTML;

  // Add click handlers for sidebar process nodes
  elements.flowChain
    .querySelectorAll(".flow-node-group[data-process]")
    .forEach((node) => {
      node.addEventListener("click", () => {
        const process = node.dataset.process;
        const stepNum = processStepMap[process];
        if (stepNum) {
          goToStep(stepNum);
        }
      });
    });

  // Hide the separate components summary since it's now inline
  elements.componentsSummary.innerHTML = "";
}

// ============================================
// Flow Preview Generation
// ============================================

function generateFlowPreview() {
  const preview = document.getElementById("flowPreview");
  const tips = document.getElementById("flowTips");

  const selectedProcesses = state.processes.filter((p) =>
    processOrder.includes(p),
  );
  selectedProcesses.sort(
    (a, b) => processOrder.indexOf(a) - processOrder.indexOf(b),
  );

  // Process details
  let processDetails = "";
  selectedProcesses.forEach((process) => {
    const components = state.components[process];
    const hasComponents = components.length > 0;
    processDetails += `
      <div class="process-detail ${hasComponents ? "has-components" : ""}" data-process="${process}">
        <h4 class="process-header ${hasComponents ? "clickable" : ""}">
          ${processNames[process]}
          ${hasComponents ? '<span class="expand-icon">▶</span>' : ""}
        </h4>
        <div class="process-components">
          ${
            hasComponents
              ? components
                  .map(
                    (c) =>
                      `<span class="selected-component">${componentNames[c] || c}</span>`,
                  )
                  .join("")
              : '<span class="placeholder">No components selected</span>'
          }
        </div>
        ${
          hasComponents
            ? `
        <div class="component-details" style="display: none;">
          ${components
            .map((c) => {
              const desc = componentDescriptions[c];
              if (!desc) return "";
              return `
              <div class="component-info">
                <h5>${desc.name}</h5>
                <p class="component-description">${desc.description}</p>
                <p class="component-tips"><strong>Tips:</strong> ${desc.tips}</p>
              </div>
            `;
            })
            .join("")}
        </div>
        `
            : ""
        }
      </div>
    `;
  });

  preview.innerHTML = processDetails;

  // Add click handlers for expandable process details (whole card is clickable)
  document
    .querySelectorAll(".process-detail.has-components")
    .forEach((detail) => {
      detail.addEventListener("click", () => {
        const componentDetails = detail.querySelector(".component-details");
        const expandIcon = detail.querySelector(".expand-icon");

        if (componentDetails.style.display === "none") {
          componentDetails.style.display = "block";
          expandIcon.textContent = "▼";
          detail.classList.add("expanded");
        } else {
          componentDetails.style.display = "none";
          expandIcon.textContent = "▶";
          detail.classList.remove("expanded");
        }
      });
    });

  // Tips
  tips.innerHTML = generateTips();
}

function generateWorkflowyStructure() {
  const selectedProcesses = state.processes.filter((p) =>
    processOrder.includes(p),
  );
  selectedProcesses.sort(
    (a, b) => processOrder.indexOf(a) - processOrder.indexOf(b),
  );

  let structure = "";

  selectedProcesses.forEach((process) => {
    const components = state.components[process];

    switch (process) {
      case "capture":
        if (components.includes("aggregator")) {
          structure += "🔄 Aggregator\n";
          structure += "  - 📧 From Email\n";
          structure += "    - [drag emails here or use forwarding]\n";
          structure += "  - 💬 From Slack\n";
          structure += "    - [copy messages needing action]\n";
          structure += "  - 🗣️ From Meetings\n";
          structure += "    - [capture action items during/after meetings]\n";
          structure += "  - 📱 From Other\n";
          structure += "    - [texts, calls, walk-ups, etc.]\n";
        }
        if (components.includes("inbox") || components.length === 0) {
          structure += "📥 Inbox\n";
          structure += "  - [Everything lands here first - process daily]\n";
        }
        if (components.includes("journal")) {
          structure += "📔 Journal [Daily capture - thoughts, ideas, tasks]\n";
          const today = new Date().toISOString().split("T")[0];
          structure += `  - ${today}\n`;
          structure += "    - Morning: [ideas, observations as they arise]\n";
          structure += "    - Meeting note: [capture during meetings]\n";
          structure += "    - Task: [things that come up]\n";
          structure += "    - Insight: [realizations worth remembering]\n";
          structure +=
            "    - End of day: Processed → [note what moved where]\n";
        }
        if (components.includes("templates")) {
          structure += "📋 Ingress Templates\n";
          structure += "  - Meeting Notes Template\n";
          structure += "    - Date:\n";
          structure += "    - Attendees:\n";
          structure += "    - Decisions:\n";
          structure += "    - Action Items:\n";
          structure += "  - Project Template\n";
          structure += "    - Goal:\n";
          structure += "    - Success criteria:\n";
          structure += "    - Phases:\n";
        }
        break;

      case "triage":
        if (components.includes("quick-action")) {
          structure += "⚡ Quick Actions (< 2 min)\n";
          structure +=
            "  - [Do these immediately during triage, then delete]\n";
        }
        if (components.includes("decision-gate")) {
          structure += "🚪 Decision Gate\n";
          structure +=
            "  - ❓ Is this actually my responsibility? → Delegate or delete\n";
          structure +=
            "  - ❓ Does this need action? → If no, delete or reference\n";
          structure +=
            "  - ❓ Is the next step clear? → If yes, route to context/project\n";
        }
        if (components.includes("queue")) {
          structure +=
            "🔀 Queue #process [Items needing clarification before actionable]\n";
          structure +=
            '  - "Review the proposal" → What proposal? What does "review" mean?\n';
          structure +=
            '  - "Handle the Smith situation" → Needs breakdown into actual tasks\n';
          structure +=
            '  - "Improve onboarding" → Too vague, needs project skeleton\n';
        }
        if (components.includes("relevance-filter")) {
          structure += "🎯 Relevance Check\n";
          structure += "  - Does this align with my current goals?\n";
          structure += "  - Will this matter in 3 months?\n";
          structure +=
            "  - → Route to normal triage, delete, or #maybe-later\n";
        }
        if (components.includes("unclear-parking")) {
          structure += "❓ Unclear Items [Waiting for clarification]\n";
          structure += "  - [Item] - Need more context from Sarah\n";
          structure += "  - [Item] - Unclear if this is my responsibility\n";
          structure += "  - [Review weekly, follow up or delete]\n";
        }
        break;

      case "processing":
        if (components.includes("project-skeleton")) {
          structure +=
            "🔀 Processing Space [Turn vague items into actionable projects]\n";
          structure += '  - Raw capture: "Research competitor launch"\n';
          structure += "    - → Task expanded:\n";
          structure += "      - [ ] Find 3 reviews of competitor product\n";
          structure += "      - [ ] Summarize key features and positioning\n";
          structure += "      - [ ] Identify gaps we can exploit\n";
          structure += "      - [ ] Write 1-page competitive analysis\n";
          structure += "    - → Moved to: [Project name, phase]\n";
        }
        if (components.includes("task-expander")) {
          structure += "🔧 Task Expansion Template\n";
          structure += "  - What's the very next physical action?\n";
          structure += "  - What does done look like?\n";
          structure += "  - Time estimate: #15min #1hr #half-day\n";
          structure += "  - Context needed: #home #office #computer #phone\n";
          structure += "  - Energy required: #high-energy #low-energy\n";
          structure += "  - Blocked by: [dependencies]\n";
        }
        if (components.includes("metadata-enricher")) {
          structure += "🏷️ Tag Legend\n";
          structure += "  - Time: #5min #15min #30min #1hr #half-day\n";
          structure += "  - Energy: #high-energy #low-energy #brain-dead\n";
          structure += "  - Context: #home #office #computer #phone #errands\n";
          structure += "  - Status: #active #waiting #blocked #someday\n";
          structure += "  - Priority: #p1 #p2 #p3\n";
        }
        break;

      case "organizing":
        if (components.includes("nested-containers")) {
          structure += "📂 Active Projects [Fully processed items live here]\n";
          structure += "  - 🔴 Project Alpha: [Name] @owner\n";
          structure += "    - Project Skeleton:\n";
          structure += "      - Goal: [What success looks like]\n";
          structure += "      - Success criteria: [Measurable outcomes]\n";
          structure += "      - Key constraints: [Budget, time, resources]\n";
          structure += "    - Dependencies:\n";
          structure += "      - [Task A] → blocks → [Task B]\n";
          structure += "    - 📍 Phase 1: [Name] (CURRENT)\n";
          structure += "      - [x] Completed task\n";
          structure += "      - [ ] Current task → blocks Phase 2\n";
          structure += "    - 📍 Phase 2: [Name]\n";
          structure += "      - [ ] Waiting on Phase 1\n";
          structure += "  - 🟡 Project Beta: [Name]\n";
          structure += "    - [Similar structure]\n";
        }
        if (components.includes("time-buckets")) {
          structure += "🎯 Projects [Organized by time horizon]\n";
          structure += "  - 🔥 Now [Active focus - limit to 2-3 projects]\n";
          structure += "    - Project A\n";
          structure += "    - Project B\n";
          structure += "  - 📅 Next [Starting within 2-4 weeks]\n";
          structure += "    - Upcoming project\n";
          structure += "  - 🌙 Later [Someday, but committed]\n";
          structure += "    - Future initiative\n";
          structure += "  - 💭 Someday/Maybe [Ideas, not commitments]\n";
          structure += "    - Possible project idea\n";
        }
        if (components.includes("sequential-list")) {
          structure += "📋 Priority Order [Top to bottom execution]\n";
          structure += "  - [ ] 1. Most important - do first\n";
          structure += "  - [ ] 2. Second priority\n";
          structure += "  - [ ] 3. Third priority\n";
          structure += "  - [ ] 4. If time permits\n";
        }
        if (components.includes("context-lists")) {
          structure +=
            "📋 Contexts [Route items here by WHERE you can do them]\n";
          structure += "  - 💻 Computer #batch\n";
          structure += "    - Update expense report\n";
          structure += "    - Reply to vendor question\n";
          structure += "    - Schedule team meeting\n";
          structure += "  - 📞 Calls #batch\n";
          structure += "    - Call back: Sarah re: budget\n";
          structure += "    - Follow up: IT ticket #4521\n";
          structure += "  - 🏢 Office #batch\n";
          structure += "    - Sign documents in HR\n";
          structure += "    - Pick up package from mailroom\n";
          structure += "  - 🏠 Home #batch\n";
          structure += "    - [personal errands]\n";
        }
        if (components.includes("reference-library")) {
          structure += "📚 Reference [Non-actionable knowledge storage]\n";
          structure += "  - 💻 Code Snippets\n";
          structure += "  - 📖 Reading Notes\n";
          structure += "  - 🎓 Learnings & Insights\n";
          structure += "  - 🔧 How-Tos & Procedures\n";
        }
        if (components.includes("tag-cloud")) {
          structure += "🏷️ Tag Index [For cross-referencing]\n";
          structure += "  - Topics: #psychology #design #strategy\n";
          structure += "  - Content types: #article #book #video #podcast\n";
          structure +=
            "  - Themes: #decision-making #productivity #leadership\n";
        }
        break;

      case "planning":
        if (components.includes("priority-matrix")) {
          structure +=
            "🎯 Priority Matrix [Weekly: re-sort active work here]\n";
          structure += "  - 🔥 Q1: Urgent + Important [Do this week]\n";
          structure += "    - Critical deadline item\n";
          structure += "    - Client escalation\n";
          structure += "  - 🎯 Q2: Important, Not Urgent [Schedule time]\n";
          structure += "    - Strategic project work\n";
          structure += "    - Relationship building\n";
          structure +=
            "  - ⚡ Q3: Urgent, Not Important [Delegate if possible]\n";
          structure += "    - Admin requests\n";
          structure += "    - Non-critical meeting prep\n";
          structure += "  - 🗑️ Q4: Neither [Delete or defer indefinitely]\n";
          structure += '    - "Nice to have" ideas parking lot\n';
        }
        if (components.includes("commitment-limiter")) {
          structure += "🎚️ Commitment Limiter [Prevents overload]\n";
          structure += "  - Max active Now projects: 3 (currently: _ )\n";
          structure +=
            "  - Max hours committed this week: 25 (currently: _ )\n";
          structure +=
            "  - Deep work hours needed vs. available: _ needed / _ available\n";
          structure +=
            '  - → If over limits: Move something to "Next" or renegotiate\n';
        }
        if (components.includes("constraint-filter")) {
          structure += "📋 Constraint Filter [Match work to actual capacity]\n";
          structure += "  - Energy levels this week:\n";
          structure += "    - Mon/Tue: High (deep creative work)\n";
          structure += "    - Wed: Medium (meetings day - admin tasks)\n";
          structure += "    - Thu/Fri: Variable (buffer for overflow)\n";
          structure += "  - Time blocks available:\n";
          structure += "    - Mon: 9-12 (3 hrs deep), 2-4 (2 hrs medium)\n";
          structure += "    - Tue: 9-11 (2 hrs deep), 1-3 (2 hrs medium)\n";
          structure += "  - Context constraints:\n";
          structure += "    - Need quiet: Writing, analysis\n";
          structure += "    - Can do anywhere: Reading, email\n";
        }
        if (components.includes("dependency-mapper")) {
          structure += "⛓️ Dependencies [What blocks what]\n";
          structure += "  - Design approval → blocks → Development start\n";
          structure += "  - Customer interview → blocks → Requirements doc\n";
          structure += "  - Budget approval → blocks → Vendor selection\n";
        }
        break;

      case "delegating":
        if (components.includes("waiting-for-list")) {
          structure += "⏳ Waiting For #delegated [Check 2x weekly]\n";
          structure +=
            "  - @sarah: Wireframe draft (due: 11/25) - sent 11/18\n";
          structure +=
            "  - @legal: Contract review (due: 11/22) - sent 11/15, OVERDUE\n";
          structure +=
            "  - @vendor: Quote for services (due: 11/20) - sent 11/17\n";
          structure += "  - @IT: Access credentials (due: 11/19) - ESCALATE\n";
        }
        if (components.includes("owner-labels")) {
          structure += "👤 Owner Tags\n";
          structure += "  - Use consistently: @sarah @john @mike @me\n";
          structure +=
            '  - Search: "is:todo @john" to see all items assigned to someone\n';
        }
        if (components.includes("handover-template")) {
          structure += "📋 Handover Template\n";
          structure += "  - Goal: [What success looks like]\n";
          structure += "  - Context: [Background they need]\n";
          structure += "  - Specific Tasks:\n";
          structure += "    - [ ] Task 1\n";
          structure += "    - [ ] Task 2\n";
          structure += "  - Timeline: [When you need it]\n";
          structure += "  - Resources: [Links, docs, contacts]\n";
          structure += "  - Check-in date: [When to follow up]\n";
        }
        break;

      case "doing":
        if (components.includes("kanban")) {
          structure += "📊 Kanban [This week's execution view]\n";
          structure += "  - 📋 To Do [Committed for this week]\n";
          structure += "    - Write project brief\n";
          structure += "    - Review team submissions\n";
          structure += "  - 🔨 In Progress [Limit: 3 items max]\n";
          structure += "    - User research synthesis\n";
          structure += "    - Budget spreadsheet\n";
          structure += "  - 🚧 Blocked [Needs external input]\n";
          structure += "    - Contract negotiation - waiting on legal\n";
          structure += "  - ✅ Done This Week\n";
          structure += "    - Completed task\n";
        }
        if (components.includes("time-blocks")) {
          structure +=
            "⏰ Today's Plan [Built each morning from constraint filter]\n";
          structure += "  - Today's energy: [High/Medium/Low]\n";
          structure += "  - Today's context: [Where you'll be]\n";
          structure += "  - Time Blocks:\n";
          structure += "    - ☀️ 9:00-11:00 | Deep Work | [Specific task]\n";
          structure += "      - Focus: [What exactly to accomplish]\n";
          structure += "      - Success: [What done looks like]\n";
          structure += "    - 🌤️ 11:00-11:30 | Break | Walk, no screens\n";
          structure += "    - 🌤️ 11:30-12:30 | Medium Work | [Task]\n";
          structure += "    - 🍽️ 12:30-1:30 | Lunch\n";
          structure += "    - 🌤️ 1:30-3:30 | Medium Work | [Task]\n";
          structure +=
            "    - 🌅 3:30-4:00 | Wrap-up | Process journal, prep tomorrow\n";
        }
        if (components.includes("calendar-view")) {
          structure += "📅 Calendar Integration\n";
          structure += "  - Use Workflowy's built-in calendar view\n";
          structure += "  - Set date on tasks to see in calendar\n";
        }
        if (
          components.includes("todo-list") ||
          (!components.includes("kanban") &&
            !components.includes("time-blocks") &&
            !components.includes("calendar-view"))
        ) {
          structure += "⭐ Today [Pull 3-5 items max each morning]\n";
          structure += "  - [x] Completed task\n";
          structure += "  - [ ] Current focus\n";
          structure += "  - [ ] Next up (if time)\n";
        }
        if (components.includes("focus-timer")) {
          structure += "⏱️ Focus Sessions [Pomodoro tracking]\n";
          structure += "  - [date] Project: 🍅🍅🍅 (75 min deep work)\n";
          structure += "  - Search 'today 🍅' to see daily focus time\n";
        }
        if (components.includes("batch-processor")) {
          structure += "📦 Batch Tasks [Group similar small tasks]\n";
          structure += "  - 📧 Quick Emails (batch 30 min)\n";
          structure += "    - Reply to vendor\n";
          structure += "    - Confirm meeting\n";
          structure += "  - 📞 Quick Calls (batch 20 min)\n";
          structure += "    - Return call to Sarah\n";
          structure += "  - ✏️ Small Edits (batch 15 min)\n";
          structure += "    - Fix typo in doc\n";
        }
        break;

      case "reviewing":
        if (components.includes("checklist")) {
          structure += "🔄 Weekly Review [Friday 30-45 min]\n";
          structure += "  - Pre-Review:\n";
          structure += "    - [ ] Process any unprocessed journal entries\n";
          structure += "    - [ ] Clear Processing Space/Queue\n";
          structure += "  - Project Review:\n";
          structure +=
            "    - [ ] Each active project: on track / at risk / blocked?\n";
          structure += "    - [ ] Any projects to pause or kill?\n";
          structure += "    - [ ] New projects to add?\n";
          structure += "  - Delegation Check:\n";
          structure += "    - [ ] Waiting For: follow up on overdue items\n";
          structure += "    - [ ] Anything to escalate?\n";
          structure += "  - Pipeline Check:\n";
          structure += "    - [ ] Queue/Inbox empty? (if not, process now)\n";
          structure += "  - Next Week Prep:\n";
          structure += "    - [ ] What must happen next week?\n";
          structure += "    - [ ] Block calendar for key work\n";
          structure += "    - [ ] Identify potential blockers early\n";
        }
        if (components.includes("status-board")) {
          structure += "📊 Project Status Board [Weekly snapshot]\n";
          structure += "  - 📖 Project A\n";
          structure += "    - Status: 🟢 On track\n";
          structure += "    - This week: [Key accomplishment]\n";
          structure += "    - Blockers: None\n";
          structure += "    - Next milestone: [Date and deliverable]\n";
          structure += "  - 🔬 Project B\n";
          structure += "    - Status: 🟡 At risk\n";
          structure += "    - This week: [What happened]\n";
          structure += "    - Blockers: Waiting on [X]\n";
          structure += "    - Next milestone: [Date and deliverable]\n";
        }
        if (components.includes("aging-view")) {
          structure +=
            "👀 Aging View #review [Items older than 7 days - check weekly]\n";
          structure += "  - Workflowy search: last-changed:>7d\n";
          structure += "  - If stuck, ask: delete, delegate, or do NOW?\n";
        }
        // Add daily bookends for craft-plan quadrant
        if (
          state.quadrant === "craft-plan" &&
          components.includes("checklist")
        ) {
          structure += "🔄 Daily Bookends\n";
          structure += "  - Morning (10 min):\n";
          structure +=
            "    - [ ] Review Project Status - what's the priority?\n";
          structure += "    - [ ] Check constraint filter - energy? context?\n";
          structure += "    - [ ] Build Today's Plan with time blocks\n";
          structure += "  - Evening (5 min):\n";
          structure += "    - [ ] What got done? Move completed items\n";
          structure += "    - [ ] Any new journal entries to capture?\n";
          structure += "    - [ ] Quick glance at tomorrow's calendar\n";
        }
        // Add monthly review for keep-simple quadrant
        if (
          state.quadrant === "keep-simple" &&
          components.includes("checklist")
        ) {
          structure += "🔄 Monthly Review (5 min) [First of month]\n";
          structure += "  - Stuck items check:\n";
          structure += "    - [ ] Anything in Inbox > 2 weeks old?\n";
          structure += '    - [ ] Anything I keep moving to "tomorrow"?\n';
          structure +=
            "    - [ ] → If stuck: Do it now, delete it, or admit it's Someday/Maybe\n";
          structure += "  - Forgotten items:\n";
          structure += "    - [ ] Anything I meant to do but never captured?\n";
          structure +=
            "    - [ ] Any commitments I made that aren't in my system?\n";
          structure += "  - System health:\n";
          structure += "    - [ ] Is Inbox manageable or overwhelming?\n";
          structure += "    - [ ] Am I actually checking Today each morning?\n";
          structure +=
            "    - [ ] → If system isn't working, simplify further\n";
        }
        break;

      case "cleanup":
        if (components.includes("archive")) {
          structure += "📦 Archive [Move completed items here]\n";
          const year = new Date().getFullYear();
          const month = new Date().toLocaleString("default", {
            month: "short",
          });
          structure += `  - ${year}-${month}\n`;
          structure += "    - Completed project\n";
          structure += "    - Finished task\n";
          structure += `  - ${year - 1}\n`;
          structure += "    - [Older completed items]\n";
        }
        if (components.includes("log")) {
          structure += "📜 Log [Decisions and insights worth remembering]\n";
          const today = new Date().toISOString().split("T")[0];
          structure += `  - ${today}: [Decision or insight]\n`;
          structure += "  - [Previous date]: Changed approach to X because Y\n";
          structure +=
            "  - [Previous date]: Insight: Morning sessions more productive\n";
        }
        if (components.includes("refactor-pass")) {
          structure += "🔧 Monthly Refactor Checklist\n";
          structure += "  - [ ] Merge duplicate tags\n";
          structure += "  - [ ] Rename unclear tasks\n";
          structure += "  - [ ] Delete empty containers\n";
          structure += "  - [ ] Consolidate scattered notes\n";
          structure += "  - [ ] Update templates if workflows changed\n";
          structure += "  - [ ] Archive stale Someday/Maybe items\n";
        }
        break;
    }
  });

  return structure;
}

function generateTips() {
  let tips = "<ul>";

  // Quadrant-specific tips
  if (state.quadrant === "filter-fast") {
    tips +=
      "<li><strong>Speed is the feature.</strong> Don't over-process items—route and execute quickly.</li>";
    tips +=
      "<li><strong>Batch ruthlessly.</strong> Group all calls together, all emails together. Context switching kills efficiency.</li>";
    tips +=
      "<li><strong>Use the 2-minute rule.</strong> If it takes less than 2 minutes, do it immediately during triage instead of routing it.</li>";
    tips +=
      "<li><strong>Check your Aging View weekly.</strong> Items older than 7 days are silently dying—decide: delete, delegate, or do NOW.</li>";
    tips +=
      "<li><strong>Daily rhythm matters.</strong> Process Aggregator → Inbox in the morning. Pull from Contexts → Today. Execute in batches. Archive at end of day.</li>";
  } else if (state.quadrant === "sort-shape") {
    tips +=
      "<li><strong>Clarity upfront saves time later.</strong> Invest in processing—vague items create confusion downstream.</li>";
    tips +=
      "<li><strong>Use project skeletons religiously.</strong> Every project needs: Goal, Success criteria, Constraints, Phases.</li>";
    tips +=
      "<li><strong>Dependencies prevent surprises.</strong> Map what blocks what before you start. This reveals the critical path.</li>";
    tips +=
      "<li><strong>Waiting For needs dates.</strong> Format: @person: Item (due: date) - sent date. Check 2x weekly. Mark OVERDUE items.</li>";
    tips +=
      "<li><strong>Weekly review is non-negotiable.</strong> Friday 30 min: Project status, delegation check, pipeline clear, next week prep.</li>";
  } else if (state.quadrant === "keep-simple") {
    tips +=
      '<li><strong>Simplicity is the feature, not a bug.</strong> Resist the urge to add complexity. If it works, don\'t "improve" it.</li>';
    tips +=
      "<li><strong>Limit Today to 3-5 items.</strong> This prevents overwhelm that kills simple systems. Less is more.</li>";
    tips +=
      "<li><strong>Daily rhythm: 5 minutes total.</strong> Morning: glance at Inbox, pull to Today. During day: work the list. End: check off done.</li>";
    tips +=
      "<li><strong>Monthly review is just 5 minutes.</strong> Don't skip it. Check: stuck items, forgotten commitments, system health.</li>";
    tips +=
      "<li><strong>When in doubt, delete.</strong> A shorter list you actually use beats a comprehensive one you ignore.</li>";
  } else if (state.quadrant === "craft-plan") {
    tips +=
      "<li><strong>Think before doing.</strong> Processing turns vague ideas into clear next actions. Don't skip this step.</li>";
    tips +=
      "<li><strong>Journal without pressure.</strong> Capture everything under today's date. Process weekly, not in the moment.</li>";
    tips +=
      "<li><strong>Protect deep work with time blocks.</strong> Schedule it like a meeting. Include what you'll focus on and what success looks like.</li>";
    tips +=
      "<li><strong>Use the Constraint Filter honestly.</strong> Match work to your actual energy and context—not wishful thinking.</li>";
    tips +=
      "<li><strong>Commitment Limiter prevents burnout.</strong> Max 2-3 Now projects. If over limit, something moves to Next—no exceptions.</li>";
    tips +=
      "<li><strong>Log insights and decisions.</strong> Your future self will thank you when you need to remember why you changed direction.</li>";
  }

  // Component-specific tips
  if (state.components.doing.includes("focus-timer")) {
    tips +=
      "<li><strong>Pomodoro tip:</strong> Start with 25-minute sessions. Track with 🍅 emojis. Search 'today 🍅' to see your deep work.</li>";
  }

  if (state.components.organizing.includes("context-lists")) {
    tips +=
      "<li><strong>Context warning:</strong> Start with 3-4 contexts max (Computer, Calls, Office, Home). More creates decision paralysis.</li>";
  }

  if (state.components.delegating.includes("waiting-for-list")) {
    tips +=
      "<li><strong>Delegation tip:</strong> Always include sent date and due date. Mark OVERDUE items. Escalate items stuck more than a week.</li>";
  }

  if (state.components.reviewing.includes("status-board")) {
    tips +=
      "<li><strong>Status board tip:</strong> Update every Friday. Use 🟢 On Track, 🟡 At Risk, 🔴 Blocked. Address yellow before they turn red.</li>";
  }

  if (state.components.organizing.includes("time-buckets")) {
    tips +=
      "<li><strong>Time buckets tip:</strong> Limit Now to 2-3 projects max. If something new becomes urgent, move something out first.</li>";
  }

  if (state.components.capture.includes("journal")) {
    tips +=
      "<li><strong>Journal tip:</strong> Don't process in the moment. Just capture. Weekly processing turns chaos into clarity.</li>";
  }

  tips +=
    "<li><strong>First week rule:</strong> Use this flow for one full week before making changes. Premature optimization breaks systems.</li>";
  tips +=
    "<li><strong>Stuck items reveal problems:</strong> Notice where items pile up—that's where your flow has a gap or bottleneck.</li>";

  tips += "</ul>";
  return tips;
}

// ============================================
// Export Generation
// ============================================

function generateExport() {
  const exportContent = document.getElementById("exportContent");
  const includeGuide = document.getElementById("includeGuide").checked;

  let content = generateWorkflowyStructure();

  if (includeGuide) {
    content += generateComponentGuide();
  }

  exportContent.textContent = content;
}

function generateComponentGuide() {
  const selectedProcesses = state.processes.filter((p) =>
    processOrder.includes(p),
  );
  selectedProcesses.sort(
    (a, b) => processOrder.indexOf(a) - processOrder.indexOf(b),
  );

  let guide = "\n📖 Component Guide\n";

  selectedProcesses.forEach((process) => {
    const components = state.components[process];
    if (components.length === 0) return;

    guide += `  ${processNames[process]}\n`;

    components.forEach((componentKey) => {
      const desc = componentDescriptions[componentKey];
      if (!desc) return;

      guide += `    ${desc.name}\n`;
      guide += `      What: ${desc.description}\n`;
      guide += `      Tips: ${desc.tips}\n`;
    });
  });

  return guide;
}

function copyToClipboard() {
  const content = document.getElementById("exportContent").textContent;
  navigator.clipboard.writeText(content).then(() => {
    elements.copyBtn.textContent = "Copied!";
    elements.copyBtn.classList.add("copied");
    setTimeout(() => {
      elements.copyBtn.textContent = "Copy to Clipboard";
      elements.copyBtn.classList.remove("copied");
    }, 2000);
  });
}

function startOver() {
  // Reset state
  state.currentStep = 1;
  state.quadrant = null;
  state.processes = ["capture", "doing", "cleanup"];
  state.components = {
    capture: [],
    triage: [],
    processing: [],
    organizing: [],
    planning: [],
    delegating: [],
    doing: [],
    reviewing: [],
    cleanup: ["archive"],
  };

  // Reset UI
  document
    .querySelectorAll(".quadrant-cell")
    .forEach((cell) => cell.classList.remove("selected"));
  elements.quadrantDetails.classList.remove("visible");
  elements.sidebarQuadrant.textContent = "—";

  // Reset checkboxes
  document.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    if (cb.name === "cleanup-component" && cb.value === "archive") {
      cb.checked = true;
    } else if (
      cb.name === "process" &&
      ["capture", "doing", "cleanup"].includes(cb.value)
    ) {
      cb.checked = true;
    } else {
      cb.checked = false;
    }
  });

  // Reset buttons
  document
    .querySelectorAll(".option-btn, .spectrum-option, .diagnostic-card")
    .forEach((btn) => {
      btn.classList.remove("selected");
    });

  // Clear localStorage
  localStorage.removeItem("flowBuilderState");

  goToStep(1);
}

// ============================================
// Local Storage
// ============================================

function saveState() {
  localStorage.setItem("flowBuilderState", JSON.stringify(state));
}

function loadState() {
  const saved = localStorage.getItem("flowBuilderState");
  if (saved) {
    const parsed = JSON.parse(saved);
    Object.assign(state, parsed);

    // Restore UI state
    if (state.quadrant) {
      selectQuadrant(state.quadrant);
    }

    // Restore process checkboxes
    document.querySelectorAll('input[name="process"]').forEach((cb) => {
      cb.checked = state.processes.includes(cb.value);
    });

    // Restore component selections (simplified - full restore would need more code)
    updateCaptureDisplay();
    updateTriageDisplay();
    updateOrganizingDisplay();
    updatePlanningDisplay();
    updateDoingDisplay();
    updateReviewingDisplay();

    goToStep(state.currentStep);
  }
}

// ============================================
// Event Listeners
// ============================================

function initEventListeners() {
  // Navigation
  elements.prevBtn.addEventListener("click", prevStep);
  elements.nextBtn.addEventListener("click", nextStep);

  // Quadrant selection
  document.querySelectorAll(".quadrant-cell").forEach((cell) => {
    cell.addEventListener("click", () => selectQuadrant(cell.dataset.quadrant));
  });

  // Process selection
  document.querySelectorAll('input[name="process"]').forEach((cb) => {
    cb.addEventListener("change", updateSelectedProcesses);
  });

  // Capture components
  document.querySelectorAll("[data-capture]").forEach((btn) => {
    btn.addEventListener("click", () => selectCapture(btn.dataset.capture));
  });

  // Triage components
  document.querySelectorAll("[data-triage]").forEach((btn) => {
    btn.addEventListener("click", () => selectTriage(btn.dataset.triage));
  });
  document.querySelectorAll("[data-triage-add]").forEach((btn) => {
    btn.addEventListener("click", () => toggleTriageAdd(btn.dataset.triageAdd));
  });

  // Processing components
  document
    .querySelectorAll('input[name="processing-component"]')
    .forEach((cb) => {
      cb.addEventListener("change", updateProcessingComponents);
    });

  // Organizing components
  document.querySelectorAll("[data-organizing]").forEach((btn) => {
    btn.addEventListener("click", () =>
      selectOrganizing(btn.dataset.organizing),
    );
  });

  // Planning components
  document.querySelectorAll("[data-planning]").forEach((btn) => {
    btn.addEventListener("click", () => selectPlanning(btn.dataset.planning));
  });

  // Delegating components
  document
    .querySelectorAll('input[name="delegating-component"]')
    .forEach((cb) => {
      cb.addEventListener("change", updateDelegatingComponents);
    });

  // Doing components
  document.querySelectorAll("[data-doing-schedule]").forEach((btn) => {
    btn.addEventListener("click", () =>
      selectDoingSchedule(btn.dataset.doingSchedule),
    );
  });
  document.querySelectorAll("[data-doing-add]").forEach((btn) => {
    btn.addEventListener("click", () => toggleDoingAdd(btn.dataset.doingAdd));
  });

  // Reviewing components
  document.querySelectorAll("[data-reviewing]").forEach((btn) => {
    btn.addEventListener("click", () => selectReviewing(btn.dataset.reviewing));
  });
  document.querySelectorAll("[data-reviewing-add]").forEach((btn) => {
    btn.addEventListener("click", () =>
      toggleReviewingAdd(btn.dataset.reviewingAdd),
    );
  });

  // Cleanup components
  document.querySelectorAll('input[name="cleanup-component"]').forEach((cb) => {
    cb.addEventListener("change", updateCleanupComponents);
  });

  // Export
  elements.copyBtn.addEventListener("click", copyToClipboard);
  elements.startOverBtn.addEventListener("click", startOver);

  // Export guide toggle
  const includeGuideToggle = document.getElementById("includeGuide");
  if (includeGuideToggle) {
    includeGuideToggle.addEventListener("change", generateExport);
  }

  // Clear all button in sidebar
  if (elements.clearAllBtn) {
    elements.clearAllBtn.addEventListener("click", startOver);
  }

  // Save state on changes
  document.addEventListener("click", () => {
    setTimeout(saveState, 100);
  });
}

// ============================================
// Initialize
// ============================================

function init() {
  initEventListeners();
  loadState();

  // If no saved state, show first step
  if (!state.quadrant) {
    goToStep(1);
  }
}

// Start the app
document.addEventListener("DOMContentLoaded", init);
