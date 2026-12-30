const complaintForm = document.getElementById("complaint-form");
const formMessage = document.getElementById("form-message");

function readComplaintDetails(form) {
  const fields = form.elements;
  const room = fields.namedItem("room") || fields.namedItem("roomNumber");
  const requiredMessages = room
    ? { [room.name || room.id]: "Enter a room number." }
    : { title: "Enter an issue title.", location: "Enter the location of the issue." };
  requiredMessages.category = "Choose a category.";
  requiredMessages.description = "Describe what happened.";

  const details = {};
  for (const [name, prompt] of Object.entries(requiredMessages)) {
    const field = fields.namedItem(name);
    const value = field.value.trim();
    let error = "";

    if (!value) {
      error = prompt;
    } else if (field.maxLength > 0 && value.length > field.maxLength) {
      error = `Use at most ${field.maxLength} characters.`;
    }

    field.setCustomValidity(error);
    if (!field.reportValidity()) return null;
    details[name] = value;
  }

  if (room) {
    details.location = room.value.trim();
    details.title = `Room ${details.location}`;
  }
  return details;
}

// Check the trimmed values in form order before showing the first invalid field.
complaintForm.noValidate = true;
complaintForm.addEventListener("input", (event) => {
  event.target.setCustomValidity("");
  formMessage.textContent = "";
});

complaintForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const details = readComplaintDetails(complaintForm);
  if (!details) return;

  const complaint = {
    id: crypto.randomUUID(),
    ...details,
    status: STATUSES[0],
    createdAt: new Date().toISOString()
  };

  try {
    saveComplaints([complaint, ...getComplaints()]);
  } catch {
    formMessage.textContent = "Could not save the complaint. Check your browser storage and try again.";
    return;
  }

  complaintForm.reset();
  formMessage.textContent = "Complaint submitted.";

  // Saving already refreshes the list. Clear active filters to reveal the new report.
  const search = document.getElementById("search-room");
  const filter = document.getElementById("filter-status");
  if (search.value || filter.value !== "all") {
    search.value = "";
    filter.value = "all";
    renderComplaints();
  }
});
