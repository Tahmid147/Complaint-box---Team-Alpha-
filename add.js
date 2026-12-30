document.getElementById("complaint-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const title = String(data.get("title") || "").trim();
  const location = String(data.get("location") || "").trim();
  const category = String(data.get("category") || "").trim();
  const description = String(data.get("description") || "").trim();
  const message = document.getElementById("form-message");

  if (!title || !location || !category || !description) {
    message.textContent = "Complete every field before submitting.";
    return;
  }

  const complaint = {
    id: crypto.randomUUID(),
    title,
    location,
    category,
    description,
    status: "Submitted",
    createdAt: new Date().toISOString()
  };
  try {
    saveComplaints([complaint, ...getComplaints()]);
    form.reset();
    message.textContent = "Complaint submitted.";
    document.getElementById("search").value = "";
    document.getElementById("filter").value = "all";
    renderComplaints();
  } catch {
    message.textContent = "Could not save the complaint. Check that browser storage is available.";
  }
});
