(() => {
  "use strict";

  const statuses = Object.freeze(["New", "Working", "Solved"]);
  const list = document.getElementById("complaint-list");
  const modal = document.getElementById("edit-modal");
  const form = document.getElementById("edit-form");
  const idField = document.getElementById("edit-complaint-id");
  const roomField = document.getElementById("edit-room-number");
  const categoryField = document.getElementById("edit-category");
  const descriptionField = document.getElementById("edit-description");
  const error = document.getElementById("edit-error");
  const categories = new Set(["Electrical", "Equipment", "Furniture"]);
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
    return getComplaints();
  }

  function writeComplaints(complaints) {
    saveComplaints(complaints);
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
      roomField.value = String(complaint.roomNumber || complaint.location || "");
      categoryField.value = String(complaint.category || "");
      descriptionField.value = String(complaint.description || "");
      error.textContent = "";
      if (!modal.open) modal.showModal();
      roomField.focus();
      return true;
    } catch {
      showError("Could not open this complaint. Check that browser storage is available.");
      return false;
    }
  }

  function saveChanges(id, details) {
    const roomNumber = String(details.roomNumber || "").trim();
    const category = String(details.category || "").trim();
    const description = String(details.description || "").trim();
    if (!roomNumber) {
      showError("Enter a room number before saving.", true);
      roomField.focus();
      return false;
    }
    if (roomNumber.length > 40) {
      showError("Keep the room number under 40 characters.", true);
      roomField.focus();
      return false;
    }
    if (!categories.has(category)) {
      showError("Choose a category before saving.", true);
      categoryField.focus();
      return false;
    }
    if (!description) {
      showError("Enter a description before saving.", true);
      descriptionField.focus();
      return false;
    }
    if (description.length > 1000) {
      showError("Keep the description under 1,000 characters.", true);
      descriptionField.focus();
      return false;
    }
    try {
      const complaints = readComplaints();
      const complaint = findComplaint(complaints, id);
      if (!complaint) {
        showError("This complaint could not be found.", true);
        return false;
      }
      complaint.roomNumber = roomNumber;
      complaint.location = roomNumber;
      complaint.title = /^room\b/i.test(roomNumber) ? roomNumber : `Room ${roomNumber}`;
      complaint.category = category;
      complaint.description = description;
      writeComplaints(complaints);
      closeEdit();
      return true;
    } catch {
      showError("Could not save the complaint. Check that browser storage is available.", true);
      return false;
    }
  }

  function saveDescription(id, description) {
    try {
      const complaint = findComplaint(readComplaints(), id);
      if (!complaint) {
        showError("This complaint could not be found.", true);
        return false;
      }
      return saveChanges(id, {
        roomNumber: complaint.roomNumber,
        category: complaint.category,
        description
      });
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

  list.addEventListener("click", (event) => {
    const button = event.target.closest?.('button[data-action][data-id]');
    if (!button || !list.contains(button)) return;
    const { action, id } = button.dataset;
    if (action === "advance") advance(id);
    else if (action === "edit") edit(id);
    else if (action === "delete") deleteComplaint(id);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    saveChanges(idField.value, {
      roomNumber: roomField.value,
      category: categoryField.value,
      description: descriptionField.value
    });
  });
  form.addEventListener("input", () => { error.textContent = ""; });
  form.addEventListener("change", () => { error.textContent = ""; });
  document.getElementById("edit-cancel-btn").addEventListener("click", closeEdit);
  modal.addEventListener("close", () => {
    form.reset();
    error.textContent = "";
  });

  window.ComplaintActions = Object.freeze({
    edit,
    saveChanges,
    saveDescription,
    delete: deleteComplaint,
    advance,
    closeEdit
  });
})();
