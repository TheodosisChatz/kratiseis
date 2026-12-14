"use strict";

const form = document.querySelector("[data-account-form]");
const statusMessage = document.getElementById("account-status");
const errorMessage = document.getElementById("account-error");
const logoutButton = document.getElementById("account-logout");
const page = document.body.dataset.accountPage;

async function sendAccountRequest(url, method, body) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error("Ο server δεν απαντά. Δοκιμάστε ξανά σε λίγο.");
  }

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Ο server επέστρεψε μη έγκυρη απάντηση.");
  }
  return { ok: response.ok, status: response.status, data };
}

if (form && statusMessage && errorMessage && logoutButton) {
  sendAccountRequest("/api/me", "GET")
    .then((result) => {
      if (result.ok) {
        statusMessage.textContent = `Συνδεδεμένος ως ${result.data.name}.`;
        logoutButton.hidden = false;
      } else if (result.status !== 401) {
        errorMessage.textContent = result.data.error || "Δεν ήταν δυνατός ο έλεγχος του λογαριασμού.";
      }
    })
    .catch((error) => {
      errorMessage.textContent = error.message;
    });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorMessage.textContent = "";
    if (!form.reportValidity()) return;

    const endpoint = page === "register" ? "/api/register" : "/api/login";
    const body = Object.fromEntries(new FormData(form).entries());
    try {
      const result = await sendAccountRequest(endpoint, "POST", body);
      if (!result.ok) {
        errorMessage.textContent = result.data.error || "Η ενέργεια δεν ολοκληρώθηκε.";
        return;
      }
      window.location.assign("index.html");
    } catch (error) {
      errorMessage.textContent = error.message;
    }
  });

  logoutButton.addEventListener("click", async () => {
    errorMessage.textContent = "";
    try {
      const result = await sendAccountRequest("/api/logout", "POST");
      if (!result.ok) {
        errorMessage.textContent = result.data.error || "Η αποσύνδεση δεν ολοκληρώθηκε.";
        return;
      }
      window.location.reload();
    } catch (error) {
      errorMessage.textContent = error.message;
    }
  });
}
