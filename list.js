const STORAGE_KEY = "complaint-box-v1";
const STATUSES = ["Submitted", "In Progress", "Resolved"];

function getComplaints() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveComplaints(complaints) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  window.dispatchEvent(new Event("complaints-changed"));
}

function renderComplaints() {
  const list = document.getElementById("complaint-list");
  const query = document.getElementById("search").value.trim().toLocaleLowerCase();
  const filter = document.getElementById("filter").value;
  const complaints = getComplaints().filter((complaint) => {
    const matchesStatus = filter === "all" || complaint.status === filter;
    const searchable = [complaint.title, complaint.location, complaint.category, complaint.description]
      .map((value) => String(value || "")).join(" ").toLocaleLowerCase();
    return matchesStatus && searchable.includes(query);
  });

  list.replaceChildren();
  document.getElementById("count").textContent = `${complaints.length} complaint${complaints.length === 1 ? "" : "s"} shown`;
  if (complaints.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = query || filter !== "all" ? "No complaints match your search." : "No complaints yet. Submit the first report.";
    list.append(empty);
    return;
  }

  for (const complaint of complaints) {
    const card = document.createElement("article");
    const top = document.createElement("div");
    top.className = "card-top";
    const title = document.createElement("h3");
    title.textContent = complaint.title;
    const badge = document.createElement("span");
    badge.className = `badge${complaint.status === "In Progress" ? " progress" : complaint.status === "Resolved" ? " resolved" : ""}`;
    badge.textContent = complaint.status;
    top.append(title, badge);

    const meta = document.createElement("p");
    meta.className = "meta";
    const date = new Date(complaint.createdAt);
    const dateText = Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString();
    meta.textContent = `${complaint.category} · ${complaint.location} · ${dateText}`;
    const description = document.createElement("p");
    description.className = "description";
    description.textContent = complaint.description;

    const controls = document.createElement("div");
    controls.className = "status-control";
    const label = document.createElement("label");
    const select = document.createElement("select");
    const selectId = `status-${complaint.id}`;
    select.id = selectId;
    select.dataset.complaintId = complaint.id;
    label.htmlFor = selectId;
    label.textContent = "Status";
    for (const status of STATUSES) {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      select.append(option);
    }
    select.value = complaint.status;
    controls.append(label, select);
    card.append(top, meta, description, controls);
    list.append(card);
  }
}

window.addEventListener("complaints-changed", renderComplaints);
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) renderComplaints();
});
document.getElementById("search").addEventListener("input", renderComplaints);
document.getElementById("filter").addEventListener("change", renderComplaints);
renderComplaints();
