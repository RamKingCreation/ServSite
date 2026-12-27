/* Security helper: escape untrusted text before inserting into HTML */
function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const container = document.getElementById("container");
const registerBtn = document.getElementById("register");
const loginBtn = document.getElementById("login");
const mobileTabSignIn = document.getElementById("mobileTabSignIn");
const mobileTabSignUp = document.getElementById("mobileTabSignUp");

function setAuthMode(isSignUp) {
  container.classList.toggle("active", isSignUp);
  if (mobileTabSignIn) mobileTabSignIn.classList.toggle("active", !isSignUp);
  if (mobileTabSignUp) mobileTabSignUp.classList.toggle("active", isSignUp);
}

// ==============================
// NAVBAR HAMBURGER & SEARCH FIX (MOBILE)
// ==============================
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");
const mobileSearch = document.getElementById("mobileSearch");
const searchBox = document.getElementById("searchBox");

if (hamburger && navLinks) {
  const toggleMenu = (e) => {
    e.stopPropagation();
    hamburger.classList.toggle("active");
    navLinks.classList.toggle("active");
  };
  hamburger.addEventListener("click", toggleMenu);
  hamburger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleMenu(e);
    }
  });
  document.addEventListener("click", (e) => {
    if (!navLinks.contains(e.target) && !hamburger.contains(e.target)) {
      hamburger.classList.remove("active");
      navLinks.classList.remove("active");
    }
  });
}

const searchContainer = document.getElementById("searchContainer");

if (mobileSearch && searchContainer) {
  mobileSearch.addEventListener("click", (e) => {
    e.stopPropagation();
    searchContainer.classList.toggle("search-active");
  });

  document.addEventListener("click", (e) => {
    if (!searchContainer.contains(e.target) && e.target !== mobileSearch) {
      searchContainer.classList.remove("search-active");
    }
  });
}

// ==============================
// PROVIDER SERVICE DROPDOWN LOGIC
// ==============================
const userRole = document.getElementById("userRole");
const providerWrapper = document.getElementById("providerServicesWrapper");
const providerServiceSelect = document.getElementById("providerService");

userRole?.addEventListener("change", () => {
  if (userRole.value === "provider") {
    providerWrapper.style.display = "block";
    if (providerServiceSelect) providerServiceSelect.required = true;
  } else {
    providerWrapper.style.display = "none";
    if (providerServiceSelect) providerServiceSelect.required = false;
  }
});

// SHOW / HIDE PASSWORD
const toggles = document.querySelectorAll(".togglePassword");
toggles.forEach((icon) => {
  icon.addEventListener("click", () => {
    const input = document.getElementById(icon.getAttribute("data-target"));
    if (!input) return;
    if (input.type === "password") {
      input.type = "text";
      icon.classList.remove("fa-eye");
      icon.classList.add("fa-eye-slash");
    } else {
      input.type = "password";
      icon.classList.remove("fa-eye-slash");
      icon.classList.add("fa-eye");
    }
  });
});

registerBtn?.addEventListener("click", () => setAuthMode(true));
loginBtn?.addEventListener("click", () => setAuthMode(false));
mobileTabSignUp?.addEventListener("click", () => setAuthMode(true));
mobileTabSignIn?.addEventListener("click", () => setAuthMode(false));

// ==============================
// MOBILE LAYOUT SWITCH CONTROLLER
// ==============================
document.addEventListener("DOMContentLoaded", () => {
  const signInForm = document.querySelector(".form-container.sign-in form");
  const signUpForm = document.querySelector(".form-container.sign-up form");

  if (signInForm && signUpForm) {
    const toSignUpLink = document.createElement("div");
    toSignUpLink.className = "mobile-switch-btn";
    toSignUpLink.innerHTML = `<span>Don't have an account?</span> <strong>Sign Up →</strong>`;
    toSignUpLink.addEventListener("click", () => setAuthMode(true));
    signInForm.appendChild(toSignUpLink);

    const toSignInLink = document.createElement("div");
    toSignInLink.className = "mobile-switch-btn";
    toSignInLink.innerHTML = `<span>Already have an account?</span> <strong>Sign In →</strong>`;
    toSignInLink.addEventListener("click", () => setAuthMode(false));
    signUpForm.appendChild(toSignInLink);
  }
});

// --- REAL-TIME PASSWORD STRENGTH CHECKER ---
const signupPassword = document.getElementById("signupPassword");
const strengthBar = document.getElementById("strengthBar");
const strengthText = document.getElementById("strengthText");

signupPassword?.addEventListener("input", () => {
  const val = signupPassword.value;
  let score = 0;

  if (val.length === 0) {
    strengthBar.style.width = "0%";
    strengthBar.style.backgroundColor = "#ddd";
    strengthText.innerText = "";
    return;
  }

  if (val.length >= 6) score++;
  if (/[a-zA-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^a-zA-Z0-9]/.test(val)) score++;

  if (score <= 2) {
    strengthBar.style.width = "33%";
    strengthBar.style.backgroundColor = "#ff4d4d";
    strengthText.innerText = "Weak";
    strengthText.style.color = "#ff4d4d";
  } else if (score === 3) {
    strengthBar.style.width = "66%";
    strengthBar.style.backgroundColor = "#ffa500";
    strengthText.innerText = "Average";
    strengthText.style.color = "#ffa500";
  } else if (score === 4) {
    strengthBar.style.width = "100%";
    strengthBar.style.backgroundColor = "#2ecc71";
    strengthText.innerText = "Strong";
    strengthText.style.color = "#2ecc71";
  }
});

// --- SIGNUP FORM SUBMISSION (Saving user data, NO default image) ---
document.getElementById("signupForm")?.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value.trim();
  const selectedRole = document.getElementById("userRole").value;
  const providerType = document.getElementById("providerService")?.value || "";

  if (!name || !email || !password || !selectedRole) {
    alert("Please fill all required fields.");
    return;
  }
  if (selectedRole === "provider" && !providerType) {
    alert("Please select your Provider Type.");
    return;
  }

  let users = JSON.parse(localStorage.getItem("servsite_users")) || [];
  const existingUser = users.find((u) => (u.email || "").toLowerCase() === email);
  if (existingUser) {
    alert("This email is already registered! Please sign in.");
    return;
  }

  const newUser = {
    name,
    email,
    phone: "",
    password,
    role: selectedRole,
    profession: selectedRole === "provider" ? providerType : "",
    profileImg: null,
  };

  users.push(newUser);
  localStorage.setItem("servsite_users", JSON.stringify(users));
  localStorage.setItem("servsite_current_user", JSON.stringify(newUser));

  if (selectedRole === "provider") {
    alert(`Success! ${providerType} account created successfully.`);
    window.location.href = "provider.html";
  } else {
    alert("Account created successfully!");
    window.location.href = "customer.html";
  }
});

// --- LOGIN FORM SUBMISSION (Matching registered user + role redirect) ---
document.getElementById("loginForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value.trim();

  let users = JSON.parse(localStorage.getItem("servsite_users")) || [];
  const foundUser = users.find(
    (u) => (u.email || "").toLowerCase() === email && u.password === password
  );

  if (foundUser) {
    localStorage.setItem("servsite_current_user", JSON.stringify(foundUser));
    alert(`Welcome back, ${foundUser.name}!`);
    if ((foundUser.role || "").toLowerCase() === "provider") {
      window.location.href = "provider.html";
    } else {
      window.location.href = "customer.html";
    }
  } else {
    alert("Invalid email or password! Please check your details or sign up first.");
  }
});

// ==============================
// SOCIAL LOGIN HANDLER (Google / Facebook / LinkedIn)
// ==============================
const socialModalOverlay = document.getElementById("socialModalOverlay");
const closeSocialModal = document.getElementById("closeSocialModal");
const socialModalBadge = document.getElementById("socialModalBadge");
const socialModalTitle = document.getElementById("socialModalTitle");
const socialAuthForm = document.getElementById("socialAuthForm");
const socialRoleSelect = document.getElementById("socialRole");
const socialProviderType = document.getElementById("socialProviderType");

// Paste your Google Cloud OAuth Client ID here to open real device Gmail picker
// Set your Google OAuth Client ID here for production.
const GOOGLE_CLIENT_ID = "";

let activeSocialProvider = "Google";
const savedAccountsList = document.getElementById("savedAccountsList");

const PROVIDER_ICONS = {
  Google: "fa-brands fa-google",
  Facebook: "fa-brands fa-facebook-f",
  LinkedIn: "fa-brands fa-linkedin-in",
};

function decodeJwtPayload(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(decodeURIComponent(escape(atob(base64))));
  } catch {
    return null;
  }
}

function loginOrRegisterSocialUser({ name, email, role, profession, provider }) {
  const cleanEmail = email.trim().toLowerCase();
  let users = JSON.parse(localStorage.getItem("servsite_users")) || [];
  let user = users.find((u) => (u.email || "").toLowerCase() === cleanEmail);

  if (!user) {
    user = {
      name: name.trim(),
      email: cleanEmail,
      phone: "",
      password: "",
      authProvider: provider,
      role,
      profession: role === "provider" ? profession : "",
      profileImg: null,
    };
    users.push(user);
    localStorage.setItem("servsite_users", JSON.stringify(users));
  }

  localStorage.setItem("servsite_current_user", JSON.stringify(user));
  socialModalOverlay?.classList.remove("active");

  if ((user.role || "").toLowerCase() === "provider") {
    window.location.href = "provider.html";
  } else {
    window.location.href = "customer.html";
  }
}

function renderSavedAccountsPicker() {
  if (!savedAccountsList) return;
  const users = JSON.parse(localStorage.getItem("servsite_users")) || [];
  if (users.length === 0) {
    savedAccountsList.innerHTML = "";
    return;
  }

  savedAccountsList.innerHTML = users
    .map(
      (u, idx) => `
      <button type="button" class="saved-account-item" data-idx="${idx}">
        <span class="saved-account-avatar">${(u.name || u.email || "U").charAt(0).toUpperCase()}</span>
        <span class="saved-account-meta">
          <strong>${u.name || "ServSite User"}</strong>
          <small>${u.email} • ${(u.role || "seeker").toUpperCase()}</small>
        </span>
      </button>`
    )
    .join("");

  savedAccountsList.querySelectorAll(".saved-account-item").forEach((item) => {
    item.addEventListener("click", () => {
      const user = users[parseInt(item.getAttribute("data-idx"), 10)];
      if (!user) return;
      loginOrRegisterSocialUser({
        name: user.name,
        email: user.email,
        role: user.role || "seeker",
        profession: user.profession || "",
        provider: activeSocialProvider,
      });
    });
  });
}

document.querySelectorAll(".social-login-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    activeSocialProvider = btn.getAttribute("data-provider") || "Google";

    if (
      activeSocialProvider === "Google" &&
      GOOGLE_CLIENT_ID &&
      window.google?.accounts?.id
    ) {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          const payload = decodeJwtPayload(response.credential);
          if (payload?.email) {
            const users = JSON.parse(localStorage.getItem("servsite_users")) || [];
            const existing = users.find((u) => (u.email || "").toLowerCase() === payload.email.toLowerCase());
            if (existing) {
              loginOrRegisterSocialUser({ ...existing, provider: "Google" });
            } else {
              document.getElementById("socialName").value = payload.name || "";
              document.getElementById("socialEmail").value = payload.email || "";
              if (socialModalTitle) socialModalTitle.innerText = "Select Role for Google Account";
              if (socialModalBadge) socialModalBadge.innerHTML = `<i class="fa-brands fa-google"></i>`;
              renderSavedAccountsPicker();
              socialModalOverlay?.classList.add("active");
            }
          }
        },
      });
      window.google.accounts.id.prompt();
      return;
    }

    if (socialModalTitle) socialModalTitle.innerText = `Continue with ${activeSocialProvider}`;
    if (socialModalBadge) {
      socialModalBadge.innerHTML = `<i class="${PROVIDER_ICONS[activeSocialProvider] || "fa-brands fa-google"}"></i>`;
    }
    renderSavedAccountsPicker();
    socialModalOverlay?.classList.add("active");
  });
});

closeSocialModal?.addEventListener("click", () => {
  socialModalOverlay?.classList.remove("active");
});

socialModalOverlay?.addEventListener("click", (e) => {
  if (e.target === socialModalOverlay) {
    socialModalOverlay.classList.remove("active");
  }
});

socialRoleSelect?.addEventListener("change", () => {
  if (socialRoleSelect.value === "provider") {
    socialProviderType.style.display = "block";
    socialProviderType.required = true;
  } else {
    socialProviderType.style.display = "none";
    socialProviderType.required = false;
  }
});

socialAuthForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("socialName").value.trim();
  const email = document.getElementById("socialEmail").value.trim().toLowerCase();
  const role = socialRoleSelect.value;
  const profession = role === "provider" ? socialProviderType.value : "";

  if (!name || !email) {
    alert("Please enter your name and email.");
    return;
  }
  if (role === "provider" && !profession) {
    alert("Please select your Provider Type.");
    return;
  }

  let users = JSON.parse(localStorage.getItem("servsite_users")) || [];
  let user = users.find((u) => (u.email || "").toLowerCase() === email);

  if (!user) {
    user = {
      name,
      email,
      phone: "",
      password: "",
      authProvider: activeSocialProvider,
      role,
      profession,
      profileImg: null,
    };
    users.push(user);
    localStorage.setItem("servsite_users", JSON.stringify(users));
  }

  localStorage.setItem("servsite_current_user", JSON.stringify(user));
  socialModalOverlay?.classList.remove("active");

  if ((user.role || "").toLowerCase() === "provider") {
    window.location.href = "provider.html";
  } else {
    window.location.href = "customer.html";
  }
});
