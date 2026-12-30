(() => {
  "use strict";

  const storageKey = "complaint-box-v1";
  const statuses = Object.freeze(["New", "Working", "Solved"]);
  const list = document.getElementById("complaint-list");
  const modal = document.getElementById("edit-modal");
  const form = document.getElementById("edit-form");
  const idField = document.getElementById("edit-complaint-id");
  const descriptionField = document.getElementById("edit-description");
  const error = document.getElementById("edit-error");
  const complaintForm = document.getElementById("complaint-form");
  const formError = document.getElementById("form-error");
  const formMessage = document.getElementById("form-message");

  function styleFormMessage() {
    const message = formMessage.textContent.trim();
    if (message) formMessage.dataset.tone = message.startsWith("Could not") ? "error" : "success";
    else delete formMessage.dataset.tone;
  }

  new MutationObserver(styleFormMessage).observe(formMessage, { childList: true, characterData: true, subtree: true });
  complaintForm.addEventListener("invalid", (event) => {
    formError.textContent = event.target.validationMessage || "Check this field and try again.";
  }, true);
  complaintForm.addEventListener("input", () => { formError.textContent = ""; }, true);
  complaintForm.addEventListener("change", () => { formError.textContent = ""; }, true);
  complaintForm.addEventListener("submit", () => { formError.textContent = ""; });

  function readComplaints() {
    const value = localStorage.getItem(storageKey);
    const complaints = value === null ? [] : JSON.parse(value);
    if (!Array.isArray(complaints)) throw new Error("Complaint data is unavailable.");
    return complaints;
  }

  function writeComplaints(complaints) {
    localStorage.setItem(storageKey, JSON.stringify(complaints));
    window.dispatchEvent(new Event("complaints-changed"));
  }

  function findComplaint(complaints, id) {
    return complaints.find((complaint) => String(complaint.id) === String(id));
  }

  function showError(message, inModal = false) {
    if (inModal) error.textContent = message;
    else window.alert(message);
  }

  function closeEdit() {
    if (modal.open) modal.close();
    form.reset();
    error.textContent = "";
  }

  function edit(id) {
    try {
      const complaint = findComplaint(readComplaints(), id);
      if (!complaint) return false;
      idField.value = String(complaint.id);
      descriptionField.value = String(complaint.description || "");
      error.textContent = "";
      if (!modal.open) modal.showModal();
      descriptionField.focus();
      return true;
    } catch {
      showError("Could not open this complaint. Check that browser storage is available.");
      return false;
    }
  }

  function saveDescription(id, description) {
    const cleaned = String(description || "").trim();
    if (!cleaned) {
      showError("Enter a description before saving.", true);
      descriptionField.focus();
      return false;
    }
    if (cleaned.length > 1000) {
      showError("Keep the description under 1,000 characters.", true);
      return false;
    }
    try {
      const complaints = readComplaints();
      const complaint = findComplaint(complaints, id);
      if (!complaint) {
        showError("This complaint could not be found.", true);
        return false;
      }
      complaint.description = cleaned;
      writeComplaints(complaints);
      closeEdit();
      return true;
    } catch {
      showError("Could not save the description. Check that browser storage is available.", true);
      return false;
    }
  }

  function deleteComplaint(id) {
    let complaints;
    try {
      complaints = readComplaints();
    } catch {
      showError("Could not read complaints. Check that browser storage is available.");
      return false;
    }
    const index = complaints.findIndex((complaint) => String(complaint.id) === String(id));
    if (index < 0 || !window.confirm("Delete this complaint? This cannot be undone.")) return false;
    try {
      complaints.splice(index, 1);
      writeComplaints(complaints);
      if (idField.value === String(id)) closeEdit();
      return true;
    } catch {
      showError("Could not delete the complaint. Check that browser storage is available.");
      return false;
    }
  }

  function advance(id) {
    try {
      const complaints = readComplaints();
      const complaint = findComplaint(complaints, id);
      if (!complaint) return false;
      const currentIndex = statuses.indexOf(complaint.status);
      if (currentIndex < 0 || currentIndex === statuses.length - 1) return false;
      complaint.status = statuses[currentIndex + 1];
      writeComplaints(complaints);
      return true;
    } catch {
      showError("Could not update the status. Check that browser storage is available.");
      return false;
    }
  }

  // The current list script still exposes its earlier status array. Keep its
  // helpers usable by add.js while moving existing saved reports to this flow.
  function alignStatusVocabulary() {
    if (typeof STATUSES !== "undefined" && Array.isArray(STATUSES) && !Object.isFrozen(STATUSES)) {
      STATUSES.splice(0, STATUSES.length, ...statuses);
    }

    try {
      const complaints = readComplaints();
      const previousStatuses = { Submitted: "New", "In Progress": "Working", Resolved: "Solved" };
      let changed = false;
      for (const complaint of complaints) {
        if (Object.hasOwn(previousStatuses, complaint.status)) {
          complaint.status = previousStatuses[complaint.status];
          changed = true;
        }
      }
      if (changed) writeComplaints(complaints);
      else if (typeof renderComplaints === "function") renderComplaints();
    } catch {
      // Leave unreadable storage untouched so it can be recovered manually.
    }
    enhanceCards();
  }

  // Give cards rendered by the current list script the requested actions.
  // A future list renderer that supplies its own action buttons is left alone.
  function enhanceCards() {
    let complaints;
    try {
      complaints = readComplaints();
    } catch {
      return;
    }

    for (const card of list.querySelectorAll("article")) {
      const legacySelect = card.querySelector("select[data-complaint-id]");
      const existingAction = card.querySelector("button[data-action][data-id]");
      const id = existingAction?.dataset.id ?? legacySelect?.dataset.complaintId;
      const complaint = id === undefined ? null : findComplaint(complaints, id);
      if (!complaint) continue;

      const badge = card.querySelector(".badge, .status-badge");
      if (badge && badge.dataset.status !== complaint.status) badge.dataset.status = complaint.status;
      if (!legacySelect || existingAction) continue;

      legacySelect.parentElement.hidden = true;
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
        if (action === "advance" && complaint.status === "Solved") button.disabled = true;
        actions.append(button);
      }
      card.append(actions);
    }
  }

  new MutationObserver(enhanceCards).observe(list, { childList: true, subtree: true });
  window.addEventListener("DOMContentLoaded", alignStatusVocabulary);

  // The old list's status select accepts arbitrary jumps. Intercept it so
  // only its immediate next status can ever be saved.
  list.addEventListener("change", (event) => {
    const select = event.target;
    if (!select.matches?.("select[data-complaint-id]")) return;
    event.stopImmediatePropagation();
    try {
      const complaint = findComplaint(readComplaints(), select.dataset.complaintId);
      if (!complaint) return;
      const next = statuses[statuses.indexOf(complaint.status) + 1];
      if (select.value === next) advance(complaint.id);
      else select.value = complaint.status;
    } catch {
      showError("Could not update the status. Check that browser storage is available.");
    }
  }, true);

  list.addEventListener("click", (event) => {
    const button = event.target.closest('button[data-action][data-id]');
    if (!button || !list.contains(button)) return;
    const { action, id } = button.dataset;
    if (action === "advance") advance(id);
    else if (action === "edit") edit(id);
    else if (action === "delete") deleteComplaint(id);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    saveDescription(idField.value, descriptionField.value);
  });
  document.getElementById("edit-cancel-btn").addEventListener("click", closeEdit);
  modal.addEventListener("close", () => {
    form.reset();
    error.textContent = "";
  });

  window.ComplaintActions = Object.freeze({
    edit,
    saveDescription,
    delete: deleteComplaint,
    advance,
    closeEdit
  });
})();
