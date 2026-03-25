const meetingNotesEl = document.getElementById("meetingNotes");
const analyzeBtnEl = document.getElementById("analyzeBtn");
const summaryTextEl = document.getElementById("summaryText");
const learningsListEl = document.getElementById("learningsList");
const improvementListEl = document.getElementById("improvementList");

function getMeetingLines(rawText) {
  return rawText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function splitTitleAndDetail(line) {
  const separatorIndex = line.indexOf(":");
  if (separatorIndex === -1) {
    return { title: "Meeting", detail: line };
  }

  const title = line.slice(0, separatorIndex).trim();
  const detail = line.slice(separatorIndex + 1).trim();
  return {
    title: title || "Meeting",
    detail: detail || line
  };
}

function buildSummary(lines) {
  if (lines.length === 0) {
    return "No meeting notes were provided for this week.";
  }

  const keySignals = [
    "decided",
    "agreed",
    "learned",
    "blocker",
    "requested",
    "action",
    "owner",
    "scope",
    "follow-up"
  ];

  const signalCount = lines.reduce((count, line) => {
    const lowered = line.toLowerCase();
    const hasSignal = keySignals.some((signal) => lowered.includes(signal));
    return hasSignal ? count + 1 : count;
  }, 0);

  const effectiveNotes = Math.min(lines.length, 3);
  const firstItems = lines
    .slice(0, effectiveNotes)
    .map((line) => splitTitleAndDetail(line).detail);

  return `You captured ${lines.length} meeting updates this week, with ${signalCount} notes containing concrete decisions, blockers, requests, or ownership details. Key themes included: ${firstItems.join(
    " "
  )}`;
}

function buildTopLearnings(lines) {
  const prioritized = [];
  const fallback = [];

  for (const line of lines) {
    const lowered = line.toLowerCase();
    const { detail } = splitTitleAndDetail(line);

    if (
      lowered.includes("decided") ||
      lowered.includes("agreed") ||
      lowered.includes("learned") ||
      lowered.includes("requested")
    ) {
      prioritized.push(detail);
    } else {
      fallback.push(detail);
    }
  }

  const combined = [...prioritized, ...fallback].slice(0, 3);

  if (combined.length === 0) {
    return [
      "No clear learnings were detected yet.",
      "Add decisions or outcomes to your notes.",
      "Capture one action item per meeting."
    ];
  }

  while (combined.length < 3) {
    combined.push("Add more meeting details to generate stronger learnings.");
  }

  return combined;
}

function buildImprovementAreas(lines) {
  const notes = lines.map((line) => line.toLowerCase());
  const improvements = [];

  const hasOwnershipGap = notes.some(
    (line) => line.includes("unclear owner") || line.includes("slip")
  );
  if (hasOwnershipGap) {
    improvements.push(
      "Assign a single owner and explicit due date for every follow-up before closing each meeting."
    );
  }

  const hasBlockers = notes.some((line) => line.includes("blocker"));
  if (hasBlockers) {
    improvements.push(
      "Reserve a blocker-resolution segment with escalation steps so blockers are either resolved or escalated within the same day."
    );
  }

  const hasRequests = notes.some((line) => line.includes("requested"));
  if (hasRequests) {
    improvements.push(
      "For incoming requests, confirm priority and success criteria in the meeting to avoid ambiguous next steps."
    );
  }

  const hasPlanningSignals = notes.some(
    (line) => line.includes("planning") || line.includes("scope")
  );
  if (hasPlanningSignals) {
    improvements.push(
      "Start planning meetings with a written objective and scope boundary, then end with a brief recap of commitments."
    );
  }

  while (improvements.length < 3) {
    improvements.push(
      "Close each meeting with a 60-second recap: decisions made, owners, and deadlines."
    );
  }

  return improvements.slice(0, 3);
}

function renderList(listEl, items, ordered = false) {
  listEl.innerHTML = "";

  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    listEl.appendChild(li);
  });

  if (ordered) {
    listEl.setAttribute("aria-live", "polite");
  }
}

function analyzeMeetings() {
  const lines = getMeetingLines(meetingNotesEl.value);

  summaryTextEl.textContent = buildSummary(lines);
  renderList(learningsListEl, buildTopLearnings(lines), true);
  renderList(improvementListEl, buildImprovementAreas(lines));
}

analyzeBtnEl.addEventListener("click", analyzeMeetings);

// Run once so the sample notes immediately produce output.
analyzeMeetings();
