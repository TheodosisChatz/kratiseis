"use strict";

const pageName = window.location.pathname.split("/").pop() || "index.html";
const nextPage = pageName + window.location.search;

function loginLink() {
  return `login.html?${new URLSearchParams({ next: nextPage }).toString()}`;
}

const currentUser = fetch("/api/me")
  .then((response) => response.ok ? response.json() : null)
  .then((user) => user && typeof user.name === "string" ? user : null)
  .catch(() => null);

function setAccountMenu(user) {
  const accountItem = document.getElementById("account");
  if (!accountItem) return;

  accountItem.textContent = "";
  if (!user) {
    const link = document.createElement("a");
    link.href = loginLink();
    link.textContent = "Σύνδεση";
    accountItem.appendChild(link);
    return;
  }

  const name = document.createElement("span");
  name.textContent = user.name;
  accountItem.appendChild(name);

  const logoutButton = document.createElement("button");
  logoutButton.type = "button";
  logoutButton.className = "koumpi";
  logoutButton.textContent = "Αποσύνδεση";
  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    try {
      const response = await fetch("/api/logout", { method: "POST" });
      if (!response.ok) throw new Error("Η αποσύνδεση δεν ολοκληρώθηκε.");
      window.location.assign("index.html");
    } catch (error) {
      logoutButton.disabled = false;
      const message = document.createElement("span");
      message.setAttribute("role", "alert");
      message.textContent = error.message || "Ο server δεν απαντά.";
      accountItem.appendChild(message);
    }
  });
  accountItem.appendChild(logoutButton);
}

currentUser.then(setAccountMenu);

function authDestination() {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next) return "index.html";

  let destination;
  try {
    destination = new URL(next, `${window.location.origin}/`);
  } catch {
    return "index.html";
  }

  const allowedPages = new Set(["/index.html", "/kratisi.html", "/kratiseis.html"]);
  if (destination.origin !== window.location.origin || !allowedPages.has(destination.pathname)) {
    return "index.html";
  }
  return `${destination.pathname}${destination.search}${destination.hash}`;
}

const accountForm = document.getElementById("account-form");
const accountError = document.getElementById("account-error");

if (accountForm && accountError) {
  const page = document.body.dataset.accountPage;
  const endpoint = page === "register" ? "/api/register" : "/api/login";
  const switchLink = document.getElementById("account-switch");
  const next = new URLSearchParams(window.location.search).get("next");
  if (switchLink && next) {
    const otherPage = page === "register" ? "login.html" : "register.html";
    switchLink.href = `${otherPage}?${new URLSearchParams({ next }).toString()}`;
  }

  accountForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    accountError.textContent = "";
    if (!accountForm.reportValidity()) return;

    const body = Object.fromEntries(new FormData(accountForm).entries());
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        accountError.textContent = data.error || "Η ενέργεια δεν ολοκληρώθηκε.";
        return;
      }
      window.location.assign(authDestination());
    } catch {
      accountError.textContent = "Ο server δεν απαντά ή επέστρεψε μη έγκυρη απάντηση.";
    }
  });
}
