const API = "http://localhost:5050/api";

let currentEditId = null;

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const errorEl = document.getElementById("loginError");
  const btn = document.getElementById("loginBtn");

  btn.disabled = true;
  btn.textContent = "SIGNING IN...";
  errorEl.textContent = "";

  try {
    const res = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (res.ok) {
      document.getElementById("loginCard").style.display = "none";
      document.getElementById("dashboard").style.display = "block";
      document.getElementById("userDisplay").textContent = `[ ${data.user.username} ] [ ${data.user.role} ]`;
      loadRecords();
    } else {
      errorEl.textContent = data.error || "Login failed";
    }
  } catch {
    errorEl.textContent = "Connection error. Is the backend running?";
  } finally {
    btn.disabled = false;
    btn.textContent = "SIGN IN";
  }
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" });
  document.getElementById("dashboard").style.display = "none";
  document.getElementById("loginCard").style.display = "block";
  document.getElementById("loginForm").reset();
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    document.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
    const section = link.dataset.section;
    document.getElementById("recordsSection").style.display = section === "records" ? "block" : "none";
    document.getElementById("profileSection").style.display = section === "profile" ? "block" : "none";
    if (section === "records") loadRecords();
    if (section === "profile") loadProfile();
  });
});

document.getElementById("newRecordBtn").addEventListener("click", () => openModal());
document.getElementById("modalCancel").addEventListener("click", closeModal);
document.getElementById("recordForm").addEventListener("submit", saveRecord);

function openModal(record = null) {
  currentEditId = record ? record.id : null;
  document.getElementById("modalTitle").textContent = record ? "Edit Record" : "New Record";
  document.getElementById("recTitle").value = record ? record.title : "";
  document.getElementById("recDesc").value = record ? record.description : "";
  document.getElementById("recStatus").value = record ? record.status : "active";
  document.getElementById("modalOverlay").style.display = "flex";
}

function closeModal() {
  document.getElementById("modalOverlay").style.display = "none";
  document.getElementById("recordForm").reset();
  currentEditId = null;
}

async function saveRecord(e) {
  e.preventDefault();
  const title = document.getElementById("recTitle").value;
  const description = document.getElementById("recDesc").value;
  const status = document.getElementById("recStatus").value;

  const url = currentEditId ? `${API}/records/${currentEditId}` : `${API}/records`;
  const method = currentEditId ? "PUT" : "POST";

  await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ title, description, status }),
  });
  closeModal();
  loadRecords();
}

async function loadRecords() {
  const list = document.getElementById("recordsList");
  try {
    const res = await fetch(`${API}/records`, { credentials: "include" });
    if (res.status === 401) { logoutClean(); return; }
    const data = await res.json();
    if (!data.records || data.records.length === 0) {
      list.innerHTML = '<div class="empty-state">No records found. Create one to begin.</div>';
      return;
    }
    list.innerHTML = data.records
      .map(
        (r) => `
      <div class="record-card">
        <div class="record-info">
          <h4>${esc(r.title)}</h4>
          <p>${esc(r.description || "—")}</p>
        </div>
        <div class="record-meta">
          <span class="status-badge ${r.status}">${r.status}</span>
          <span class="record-date">${new Date(r.created_at).toLocaleDateString()}</span>
          <div class="record-actions">
            <button class="btn-edit" onclick='editRecord(${JSON.stringify(r)})'>EDIT</button>
            <button class="btn-delete" onclick='deleteRecord(${r.id})'>DEL</button>
          </div>
        </div>
      </div>`
      )
      .join("");
  } catch {
    list.innerHTML = '<div class="empty-state">Failed to load records.</div>';
  }
}

async function loadProfile() {
  const info = document.getElementById("profileInfo");
  try {
    const res = await fetch(`${API}/auth/me`, { credentials: "include" });
    const data = await res.json();
    info.innerHTML = `
      <p><strong>Username:</strong> ${esc(data.user.username)}</p>
      <p><strong>Email:</strong> ${esc(data.user.email)}</p>
      <p><strong>Role:</strong> ${esc(data.user.role)}</p>
    `;
  } catch {
    info.innerHTML = "<p>Failed to load profile.</p>";
  }
}

async function deleteRecord(id) {
  if (!confirm("Delete this record?")) return;
  await fetch(`${API}/records/${id}`, { method: "DELETE", credentials: "include" });
  loadRecords();
}

function editRecord(record) {
  openModal(record);
}

function logoutClean() {
  document.getElementById("dashboard").style.display = "none";
  document.getElementById("loginCard").style.display = "block";
}

function esc(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
