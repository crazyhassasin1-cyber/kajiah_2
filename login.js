const $ = (id) => document.getElementById(id);

let mode = new URLSearchParams(window.location.search).get("mode") || "login";
let role = "buyer";

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

function updateAuthUI() {
  const isSignup = mode === "signup";
  const roleName = role === "farmer" ? "Farmer" : "Buyer";

  document.querySelectorAll(".auth-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.mode === mode);
  });

  document.querySelectorAll(".role-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.role === role);
  });

  $("authTitle").textContent = isSignup ? "Sign up" : "Login";
  $("authSubtitle").textContent = isSignup
    ? `Create ${roleName.toLowerCase()} account for KAJIAH.`
    : `Login as ${roleName.toLowerCase()}.`;

  $("nameField").hidden = !isSignup;
  $("phoneField").hidden = !isSignup;
  $("locationField").hidden = !isSignup;
  $("confirmPasswordField").hidden = !isSignup;

  $("authName").required = isSignup;
  $("authPhone").required = isSignup;
  $("authLocation").required = isSignup;
  $("authConfirmPassword").required = isSignup;

  $("authButton").textContent = isSignup
    ? `Create ${roleName} account`
    : `Login as ${roleName}`;

  $("authSwitchText").innerHTML = isSignup
    ? `Already get account? <button type="button" id="switchAuthBtn">Login</button>`
    : `New member? <button type="button" id="switchAuthBtn">Create account</button>`;

  $("switchAuthBtn").addEventListener("click", () => {
    mode = isSignup ? "login" : "signup";
    updateAuthUI();
  });
}

document.querySelectorAll(".auth-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    mode = tab.dataset.mode;
    updateAuthUI();
  });
});

document.querySelectorAll(".role-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    role = tab.dataset.role;
    updateAuthUI();
  });
});

$("authForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const email = $("authEmail").value.trim();
  const password = $("authPassword").value;

  if (mode === "signup" && password !== $("authConfirmPassword").value) {
    showToast("Password no match. Check am again.");
    return;
  }

  const oldUser = JSON.parse(localStorage.getItem("kajiahUser") || "null");

  const user = {
    name: mode === "signup"
      ? $("authName").value.trim()
      : oldUser?.name || email.split("@")[0],
    phone: mode === "signup" ? $("authPhone").value.trim() : oldUser?.phone || "",
    location: mode === "signup" ? $("authLocation").value.trim() : oldUser?.location || "",
    email,
    role
  };

  localStorage.setItem("kajiahUser", JSON.stringify(user));
  showToast(mode === "signup" ? "Account created. Welcome to KAJIAH." : "Login successful.");

  setTimeout(() => {
    window.location.href = "profile.html";
  }, 500);
});

updateAuthUI();