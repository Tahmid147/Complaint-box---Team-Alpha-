const STORAGE_KEY = "complaint-box-v1";
const STATUSES = Object.freeze(["New", "Working", "Solved"]);
const LEGACY_STATUSES = Object.freeze({
  Submitted: "New",
  "In Progress": "Working",
  Resolved: "Solved"
});

function getComplaints() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(stored)) return [];
    return stored
      .filter((complaint) => complaint && typeof complaint === "object" && !Array.isArray(complaint))
      .map((complaint) => ({
        ...complaint,
        roomNumber: complaint.roomNumber ?? complaint.room ?? complaint.location ?? "",
        status: (Object.hasOwn(LEGACY_STATUSES, complaint.status) ? LEGACY_STATUSES[complaint.status] : null) ??
          (STATUSES.includes(complaint.status) ? complaint.status : "New")
      }));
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
  const query = document.getElementById("search-room").value.trim().toLocaleLowerCase();
  const filter = document.getElementById("filter-status").value;
  const complaints = getComplaints().filter((complaint) => {
    const room = String(complaint.roomNumber).toLocaleLowerCase();
    return room.includes(query) && (filter === "all" || complaint.status === filter);
  });

  list.replaceChildren();
  document.getElementById("count").textContent = `${complaints.length} complaint${complaints.length === 1 ? "" : "s"} shown`;
  if (complaints.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = query || filter !== "all"
      ? "No complaints match this room or status."
      : "No complaints yet. Submit the first report.";
    list.append(empty);
    return;
  }

  for (const complaint of complaints) {
    const card = document.createElement("article");
    const top = document.createElement("div");
    top.className = "card-top";

    const title = document.createElement("h3");
    const roomLabel = String(complaint.roomNumber).trim();
    title.textContent = roomLabel
      ? (/^room\b/i.test(roomLabel) ? roomLabel : `Room ${roomLabel}`)
      : "Room not specified";
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.dataset.status = complaint.status;
    badge.textContent = complaint.status;
    top.append(title, badge);

    const meta = document.createElement("p");
    meta.className = "meta";
    const date = new Date(complaint.createdAt);
    const dateText = Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString();
    meta.textContent = `${complaint.category || "Uncategorized"} · ${dateText}`;

    const description = document.createElement("p");
    description.className = "description";
    description.textContent = complaint.description || "No description provided.";

    const actions = document.createElement("div");
    actions.className = "card-actions";
    for (const [action, label] of [
      ["advance", complaint.status === "New" ? "Start work" : complaint.status === "Working" ? "Mark solved" : "Solved"],
      ["edit", "Edit"],
      ["delete", "Delete"]
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.action = action;
      button.dataset.id = String(complaint.id);
      button.textContent = label;
      if (complaint.id == null || (action === "advance" && complaint.status === "Solved")) {
        button.disabled = true;
      }
      actions.append(button);
    }

    card.append(top, meta, description, actions);
    list.append(card);
  }
}

window.addEventListener("complaints-changed", renderComplaints);
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) renderComplaints();
});
const searchRoom = document.getElementById("search-room");
const filterStatus = document.getElementById("filter-status");
searchRoom.addEventListener("input", renderComplaints);
filterStatus.addEventListener("change", renderComplaints);
searchRoom.value = "";
filterStatus.value = "all";
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    searchRoom.value = "";
    filterStatus.value = "all";
    renderComplaints();
  }
});
renderComplaints();
