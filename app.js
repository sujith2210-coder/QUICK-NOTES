// Calls your Flask API and returns { ok, status, data }. It never throws, so one place handles every error.
async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { error: "Cannot reach the server. Is it running?" } };
  }
}

// Picks a readable message from an error reply such as {"error": "..."} or {"errors": {"name": "..."}}.
function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  if (data && data.errors && typeof data.errors === "object") return Object.values(data.errors).join(" ");
  return "Something went wrong. Please try again.";
}

// Quick Notes page: loads notes, saves new ones and re-renders the list without a page reload.
const form = document.getElementById("note-form");
const textBox = document.getElementById("note-text");
const saveButton = document.getElementById("save");
const message = document.getElementById("message");
const list = document.getElementById("notes");
const empty = document.getElementById("empty");

function showMessage(text, isError) {
  message.textContent = text;
  message.className = isError ? "error" : "muted";
}

function renderNotes(notes) {
  list.replaceChildren();
  empty.hidden = notes.length > 0;
  for (const note of notes) {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = note.text;                 // textContent, never innerHTML: safe against injected HTML
    const when = document.createElement("small");
    when.textContent = note.created_at + " (UTC)";
    li.append(text, when);
    list.appendChild(li);
  }
}

async function loadNotes() {
  const result = await api("GET", "/notes");
  if (result.ok && Array.isArray(result.data)) {
    renderNotes(result.data);
  } else {
    showMessage(errorText(result.data), true);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();            // stops the browser from reloading the page
  saveButton.disabled = true;
  const result = await api("POST", "/notes", { text: textBox.value });
  if (result.ok) {
    textBox.value = "";
    showMessage("Saved", false);
    await loadNotes();
  } else {
    showMessage(errorText(result.data), true);
  }
  saveButton.disabled = false;
});

loadNotes();
