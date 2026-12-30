document.getElementById("complaint-list").addEventListener("change", (event) => {
  const select = event.target;
  if (!(select instanceof HTMLSelectElement) || !select.dataset.complaintId) return;
  if (!STATUSES.includes(select.value)) return;

  const complaints = getComplaints();
  const complaint = complaints.find((item) => item.id === select.dataset.complaintId);
  if (!complaint) {
    renderComplaints();
    return;
  }
  const previousStatus = complaint.status;
  complaint.status = select.value;
  try {
    saveComplaints(complaints);
  } catch {
    complaint.status = previousStatus;
    renderComplaints();
    window.alert("Could not save the status. Check that browser storage is available.");
  }
});
