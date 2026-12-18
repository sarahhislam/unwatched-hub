// --- TAB NAVIGATION ---
const navBtns = document.querySelectorAll(".nav-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

function switchTab(tabName) {
  navBtns.forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.tab === tabName)
  );
  tabPanels.forEach((panel) =>
    panel.classList.toggle("active", panel.id === `tab-${tabName}`)
  );
}

navBtns.forEach((btn) =>
  btn.addEventListener("click", () => switchTab(btn.dataset.tab))
);

document.querySelectorAll("[data-tab-trigger]").forEach((el) =>
  el.addEventListener("click", (e) => {
    e.preventDefault();
    switchTab(el.dataset.tabTrigger);
    window.scrollTo({ top: 0, behavior: "smooth" });
  })
);

// --- ROLE-BASED ONBOARDING CHECKLIST (localStorage) ---
const ROLE_DATA = {
  organizer: {
    title: "Campus Organizer Track",
    tasks: [
      "Read the one-page UNWATCHED onboarding brief",
      "Book a 1-on-1 intro call via Google Calendar",
      "Join Signal for team strategy & set up Proton Mail",
      "Map 2–3 potential student or community ally groups on your campus"
    ]
  },
  foia: {
    title: "FOIA & Public Records Track",
    tasks: [
      "Check the Records tab to avoid duplicating existing city requests",
      "Set up a Proton email for handling sensitive records",
      "Submit your first ALPR/Flock contract request using the starter template",
      "Log request dates and responses in the shared Airtable tracker"
    ]
  },
  data: {
    title: "Data Analytics Track",
    tasks: [
      "Review incoming FOIA/ALPR contract spreadsheets and audit logs",
      "Help clean and standardize city contract fields (dates, cameras, value)",
      "Spot renewal timelines or unusual third-party sharing patterns",
      "Turn findings into a simple chart or takeaway for campaigns & writers"
    ]
  },
  media: {
    title: "Social, Design & Writing Track",
    tasks: [
      "Follow @unwatchedorg on Instagram, TikTok, and Substack",
      "Pick a lane: Social Media Manager, Graphic Designer, or Author/Writer",
      "Turn one campaign update or FOIA finding into a carousel, video, or essay",
      "Drop assets into the shared folder & coordinate timing with your lead"
    ]
  },
  policy: {
    title: "Policy & Legal Track",
    tasks: [
      "Review local no-sharing ordinance or suspension language",
      "Summarize key renewal dates and city council agendas",
      "Flag vendor contract clauses on data retention and third-party access",
      "Prep a 2-minute public comment script for the next hearing"
    ]
  }
};

let currentRole = "organizer";
const rolePills = document.querySelectorAll(".role-pill");
const roleTitleEl = document.getElementById("role-title");
const checklistEl = document.getElementById("checklist-items");
const progressLabel = document.getElementById("progress-label");
const progressFill = document.getElementById("progress-fill");

function getSavedState() {
  try {
    return JSON.parse(localStorage.getItem("unwatched_onboarding") || "{}");
  } catch {
    return {};
  }
}

function saveState(state) {
  localStorage.setItem("unwatched_onboarding", JSON.stringify(state));
}

function renderChecklist(role) {
  currentRole = role;
  const data = ROLE_DATA[role];
  const state = getSavedState();
  const checkedMap = state[role] || {};

  roleTitleEl.textContent = data.title;
  checklistEl.innerHTML = "";

  let done = 0;
  data.tasks.forEach((task, idx) => {
    const isChecked = !!checkedMap[idx];
    if (isChecked) done++;

    const li = document.createElement("li");
    li.innerHTML = `
      <label>
        <input type="checkbox" ${isChecked ? "checked" : ""} data-idx="${idx}" />
        <span>${task}</span>
      </label>
    `;
    checklistEl.appendChild(li);
  });

  const pct = Math.round((done / data.tasks.length) * 100);
  progressLabel.textContent = `${pct}% complete`;
  progressFill.style.width = `${pct}%`;

  checklistEl.querySelectorAll("input[type='checkbox']").forEach((cb) => {
    cb.addEventListener("change", () => {
      const updated = getSavedState();
      updated[role] = updated[role] || {};
      updated[role][cb.dataset.idx] = cb.checked;
      saveState(updated);
      renderChecklist(role);
    });
  });
}

rolePills.forEach((pill) => {
  pill.addEventListener("click", () => {
    rolePills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    renderChecklist(pill.dataset.role);
  });
});

renderChecklist(currentRole);

// --- RECORDS SEARCH TABLE ---
const RECORDS_SAMPLE = [
  { city: "Detroit, MI (Wayne State)", vendor: "Flock Safety", status: "Active Chapter", focus: "Get Flock out — no-sharing ordinance & oversight" },
  { city: "Inkster, MI", vendor: "Flock Safety", status: "FOIA / Town Hall", focus: "Get Flock out — community accountability & contract review" },
  { city: "Miami, FL (UM / FIU)", vendor: "Flock Safety", status: "Active Chapter", focus: "Get Flock out — keeping suspensions permanent" },
  { city: "Ann Arbor, MI (U-Mich • Lead: Grace)", vendor: "Flock Safety / Campus PD", status: "Active Campus", focus: "Campus surveillance audit, student privacy policy & FOIA transparency" },
  { city: "Allendale, MI (Grand Valley State)", vendor: "Flock Safety", status: "Active Campus", focus: "Get Flock out — campus & local ALPR mapping" },
  { city: "Dallas, TX", vendor: "Flock Safety", status: "FOIA / TPIA Requested", focus: "ALPR contract, renewal timeline & data-sharing audit" },
  { city: "Houston, TX", vendor: "Flock Safety", status: "FOIA / TPIA Requested", focus: "ALPR contract, renewal timeline & data-sharing audit" },
  { city: "San Diego, CA", vendor: "Flock Safety", status: "FOIA / CPRA Requested", focus: "ALPR contract, renewal timeline & data-sharing audit" },
  { city: "Los Angeles, CA", vendor: "Flock Safety", status: "FOIA / CPRA Requested", focus: "ALPR contract, renewal timeline & data-sharing audit" },
  { city: "San Jose, CA", vendor: "Flock Safety", status: "FOIA / CPRA Requested", focus: "ALPR contract, renewal timeline & data-sharing audit" },
  { city: "New York, NY", vendor: "Flock Safety", status: "FOIA / FOIL Requested", focus: "ALPR contract, renewal timeline & data-sharing audit" },
  { city: "Chicago, IL (UChicago)", vendor: "Flock Safety", status: "FOIA / Expanding", focus: "ALPR contract review & campus outreach" },
  { city: "Atlanta, GA", vendor: "Flock Safety", status: "FOIA Requested", focus: "ALPR contract, renewal timeline & data-sharing audit" },
  { city: "Indianapolis, IN", vendor: "Flock Safety", status: "FOIA Requested", focus: "ALPR contract, renewal timeline & data-sharing audit" },
  { city: "East Lansing, MI (MSU)", vendor: "Flock Safety", status: "Expanding", focus: "Get Flock out — chapter outreach & records check" },
  { city: "Boulder, CO (CU Boulder)", vendor: "Flock Safety", status: "Expanding", focus: "Get Flock out — chapter outreach & records check" },
  { city: "Richmond, VA (Univ. of Richmond)", vendor: "Flock Safety", status: "Expanding", focus: "Get Flock out — chapter outreach & records check" },
  { city: "Providence, RI (Brown Univ.)", vendor: "Flock Safety", status: "Expanding", focus: "Get Flock out — chapter outreach & records check" },
  { city: "Oxford, OH (Miami of Ohio)", vendor: "Flock Safety", status: "Expanding", focus: "Get Flock out — chapter outreach & records check" }
];

const recordsTbody = document.getElementById("records-tbody");
const citySearch = document.getElementById("city-search");

function renderRecords(filter = "") {
  const q = filter.trim().toLowerCase();
  const rows = RECORDS_SAMPLE.filter(
    (r) =>
      r.city.toLowerCase().includes(q) ||
      r.vendor.toLowerCase().includes(q) ||
      r.status.toLowerCase().includes(q) ||
      r.focus.toLowerCase().includes(q)
  );

  recordsTbody.innerHTML = rows.length
    ? rows
        .map(
          (r) => `
      <tr>
        <td><strong>${r.city}</strong></td>
        <td>${r.vendor}</td>
        <td>${r.status}</td>
        <td>${r.focus}</td>
      </tr>`
        )
        .join("")
    : `<tr><td colspan="4" class="muted">No matching cities yet. Add more from your Airtable export!</td></tr>`;
}

citySearch.addEventListener("input", (e) => renderRecords(e.target.value));
renderRecords();

// --- COPY FOIA TEMPLATE ---
const copyBtn = document.getElementById("copy-foia-btn");
const foiaTemplate = document.getElementById("foia-template");

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(foiaTemplate.textContent);
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = "Copy Template"), 1800);
  } catch {
    copyBtn.textContent = "Copy manually";
  }
});