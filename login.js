const $ = (id) => document.getElementById(id);

let authMode = "login";
let selectedRole = "buyer";

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3200);
}

function updateAuthUI() {
  const isSignup = authMode === "signup";
  const roleName = selectedRole === "farmer" ? "Farmer" : "Buyer";

  $("authTitle").textContent = isSignup ? "Create account" : "Login";
  $("authSubtitle").textContent = isSignup
    ? `Sign up as ${roleName.toLowerCase()} to start trading on KAJIAH.`
    : `Login as ${roleName.toLowerCase()} to continue.`;

  $("nameField").hidden = !isSignup;
  $("phoneField").hidden = !isSignup;
  $("locationField").hidden = !isSignup;
  $("confirmPasswordField").hidden = !isSignup;

  $("authName").required = isSignup;
  $("authPhone").required = isSignup;
  $("authLocation").required = isSignup;
  $("authConfirmPassword").required = isSignup;

  $("authButton").textContent = isSignup
    ? `Sign up as ${roleName}`
    : `Login as ${roleName}`;

  $("authSwitchText").innerHTML = isSignup
    ? `Already get account? <button type="button" id="switchAuthBtn">Login</button>`
    : `New member? <button type="button" id="switchAuthBtn">Create account</button>`;

  $("switchAuthBtn").addEventListener("click", () => {
    setAuthMode(isSignup ? "login" : "signup");
  });
}

function setAuthMode(mode) {
  authMode = mode;
  document.querySelectorAll(".auth-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.mode === mode);
  });
  updateAuthUI();
}

document.querySelectorAll(".auth-tab").forEach((tab) => {
  tab.addEventListener("click", () => setAuthMode(tab.dataset.mode));
});

document.querySelectorAll(".role-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".role-tab").forEach((item) => {
      item.classList.remove("active");
    });
    tab.classList.add("active");
    selectedRole = tab.dataset.role;
    updateAuthUI();
  });
});

$("authForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const email = $("authEmail").value.trim().toLowerCase();
  const password = $("authPassword").value;
  const users = JSON.parse(localStorage.getItem("kajiahUsers") || "[]");

  if (authMode === "signup") {
    if (password !== $("authConfirmPassword").value) {
      showToast("Passwords no match.");
      return;
    }

    const exists = users.some((user) =>
      user.email === email && user.role === selectedRole
    );

    if (exists) {
      showToast("Account don already exist. Login instead.");
      setAuthMode("login");
      return;
    }

    const newUser = {
      name: $("authName").value.trim(),
      phone: $("authPhone").value.trim(),
      location: $("authLocation").value.trim(),
      email,
      password,
      role: selectedRole,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem("kajiahUsers", JSON.stringify(users));
    localStorage.setItem("kajiahUser", JSON.stringify(newUser));

    showToast(`Welcome to KAJIAH, ${newUser.name}.`);
  } else {
    const user = users.find((item) =>
      item.email === email &&
      item.password === password &&
      item.role === selectedRole
    );

    if (!user) {
      showToast("Account no found. Check details or sign up first.");
      return;
    }

    localStorage.setItem("kajiahUser", JSON.stringify(user));
    showToast(`Welcome back, ${user.name}.`);
  }

  setTimeout(() => {
    window.location.href = selectedRole === "farmer"
      ? "sell.html"
      : "index.html#marketplace";
  }, 800);
});

updateAuthUI();