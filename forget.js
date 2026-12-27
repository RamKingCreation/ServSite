// ============================================================================
// 0. NAVBAR HAMBURGER & MOBILE SEARCH (Synced with style.css)
// ============================================================================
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

// ============================================================================
// 1. CHANNEL CONFIGURATION & CENTRALIZED STATE (Database Schema Friendly)
// ============================================================================
const RECOVERY_CHANNELS = {
  mobile: {
    otpLength: 4,
    demoOtp: "1234",
    label: "Registered Mobile Number",
    placeholder: "Enter 10-digit mobile number",
    inputType: "tel",
    showPrefix: true,
    hint: "We will send a 4-digit instant SMS verification code.",
    pattern: /^[6-9]\d{9}$/,
    invalidMsg: "Please enter a valid 10-digit Indian mobile number.",
  },
  email: {
    otpLength: 6,
    demoOtp: "123456",
    label: "Registered Gmail / Email Address",
    placeholder: "example@gmail.com",
    inputType: "email",
    showPrefix: false,
    hint: "We will send a 6-digit security code to your inbox.",
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    invalidMsg: "Please enter a valid Gmail or email address.",
  },
};

// State object structured to match backend DB payload
const recoveryState = {
  currentStep: 1,
  channel: "mobile", // "mobile" | "email"
  contactValue: "", // phone or email stored in `users` table
  otpLength: 4, // 4 for mobile, 6 for email
  demoGeneratedOtp: "", // replaced by server verification in production
  resetToken: "", // JWT/session token issued after OTP verification
  resendSeconds: 30,
  timerId: null,
};

// ============================================================================
// 2. DOM REFERENCES
// ============================================================================
const alertBanner = document.getElementById("alertBanner");
const contactInput = document.getElementById("contactInput");
const contactLabel = document.getElementById("contactLabel");
const countryPrefix = document.getElementById("countryPrefix");
const contactHint = document.getElementById("contactHint");
const maskedContactDisplay = document.getElementById("maskedContactDisplay");
const otpGrid = document.getElementById("otpGrid");
const countdownTimer = document.getElementById("countdownTimer");
const btnResendOtp = document.getElementById("btnResendOtp");
const newPasswordInput = document.getElementById("newPassword");
const confirmPasswordInput = document.getElementById("confirmPassword");

// ============================================================================
// 3. UI & STEPPER NAVIGATION HELPERS
// ============================================================================
function showAlert(message, type = "error") {
  alertBanner.textContent = message;
  alertBanner.className = `alert-banner ${type}`;
  alertBanner.style.display = "block";
}

function hideAlert() {
  alertBanner.style.display = "none";
}

/**
 * Transitions between Step 1 (Identify), Step 2 (OTP), Step 3 (New Password), Step 4 (Success)
 */
function goToStep(stepNumber) {
  hideAlert();
  recoveryState.currentStep = stepNumber;

  // Toggle panels
  document
    .querySelectorAll(".step-panel")
    .forEach((panel) => panel.classList.remove("active"));

  if (stepNumber === 4) {
    document.getElementById("panel-success").classList.add("active");
    document.getElementById("cardFooter").style.display = "none";
  } else {
    document.getElementById(`panel-step-${stepNumber}`).classList.add("active");
    document.getElementById("cardFooter").style.display = "block";
  }

  // Update Top Stepper UI
  for (let i = 1; i <= 3; i++) {
    const stepEl = document.getElementById(`step-indicator-${i}`);
    stepEl.classList.remove("active", "completed");

    if (i < stepNumber) {
      stepEl.classList.add("completed");
      stepEl.querySelector(".step-circle").textContent = "✓";
    } else if (i === stepNumber) {
      stepEl.classList.add("active");
      stepEl.querySelector(".step-circle").textContent = i;
    } else {
      stepEl.querySelector(".step-circle").textContent = i;
    }
  }

  document.getElementById("line-1").classList.toggle("filled", stepNumber > 1);
  document.getElementById("line-2").classList.toggle("filled", stepNumber > 2);
}

/**
 * Masks sensitive email or mobile number for privacy (e.g., 98******10 or ra***@gmail.com)
 */
function maskContact(channel, value) {
  if (channel === "mobile") {
    return `+91 ${value.slice(0, 2)}******${value.slice(-2)}`;
  }
  const [name, domain] = value.split("@");
  const visible = name.slice(0, 2);
  return `${visible}***@${domain}`;
}

// ============================================================================
// 4. STEP 1: CHANNEL SWITCHING & SEND OTP
// ============================================================================
function switchChannel(channel) {
  const cfg = RECOVERY_CHANNELS[channel];
  if (!cfg) return;

  recoveryState.channel = channel;
  recoveryState.otpLength = cfg.otpLength;
  hideAlert();

  // Update tab buttons
  document
    .getElementById("tab-mobile")
    .classList.toggle("active", channel === "mobile");
  document
    .getElementById("tab-email")
    .classList.toggle("active", channel === "email");

  // Update input attributes
  contactLabel.textContent = cfg.label;
  contactInput.type = cfg.inputType;
  contactInput.placeholder = cfg.placeholder;
  countryPrefix.style.display = cfg.showPrefix ? "flex" : "none";
  contactHint.textContent = cfg.hint;
  contactInput.value = "";
  contactInput.focus();
}

async function dispatchOtpToBackend(contactValue) {
  const cfg = RECOVERY_CHANNELS[recoveryState.channel];
  recoveryState.contactValue = contactValue;

  /* --------------------------------------------------------------------------
     [BACKEND API HOOK 1: SEND OTP]
     Connect to your backend endpoint to check user existence in DB and send OTP:

     const res = await fetch("/api/auth/forgot-password/send-otp", {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({
         channel: recoveryState.channel,     // "mobile" | "email"
         contact: recoveryState.contactValue, // phone or email in DB
         otpLength: cfg.otpLength             // 4 or 6
       })
     });
     const data = await res.json();
     if (!data.success) {
       showAlert(data.message || "Account not found!", "error");
       return;
     }
     -------------------------------------------------------------------------- */

  // Demo Mode Simulation
  recoveryState.demoGeneratedOtp = cfg.demoOtp;

  maskedContactDisplay.textContent = maskContact(
    recoveryState.channel,
    contactValue,
  );
  buildOtpInputs(cfg.otpLength);
  startResendCountdown(30);
  goToStep(2);

  showAlert(
    `Demo ${cfg.otpLength}-digit OTP sent! Enter ${cfg.demoOtp} to verify.`,
    "success",
  );
}

document
  .getElementById("identifyForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();
    hideAlert();

    const rawValue = contactInput.value.trim();
    const cfg = RECOVERY_CHANNELS[recoveryState.channel];

    if (!cfg.pattern.test(rawValue)) {
      showAlert(cfg.invalidMsg, "error");
      contactInput.focus();
      return;
    }

    dispatchOtpToBackend(rawValue);
  });

// ============================================================================
// 5. STEP 2: MODERN OTP INPUT GRID & VERIFICATION
// ============================================================================
function buildOtpInputs(length) {
  otpGrid.innerHTML = "";

  for (let i = 0; i < length; i++) {
    const box = document.createElement("input");
    box.type = "text";
    box.inputMode = "numeric";
    box.maxLength = 1;
    box.className = "otp-box";
    box.setAttribute("aria-label", `Digit ${i + 1}`);
    otpGrid.appendChild(box);
  }

  const boxes = otpGrid.querySelectorAll(".otp-box");

  boxes.forEach((box, idx) => {
    box.addEventListener("input", function () {
      this.value = this.value.replace(/\D/g, "");
      this.classList.toggle("filled", this.value !== "");

      if (this.value && idx < boxes.length - 1) {
        boxes[idx + 1].focus();
      }

      // Auto-verify when the final digit is entered
      const fullCode = Array.from(boxes)
        .map((b) => b.value)
        .join("");
      if (fullCode.length === length) {
        handleVerifyOtp();
      }
    });

    box.addEventListener("keydown", function (e) {
      if (e.key === "Backspace" && !this.value && idx > 0) {
        boxes[idx - 1].focus();
      }
    });

    // Full OTP clipboard paste support
    box.addEventListener("paste", function (e) {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData)
        .getData("text")
        .replace(/\D/g, "")
        .slice(0, length);

      pasted.split("").forEach((digit, i) => {
        if (boxes[i]) {
          boxes[i].value = digit;
          boxes[i].classList.add("filled");
        }
      });

      if (pasted.length === length) {
        handleVerifyOtp();
      } else if (boxes[pasted.length]) {
        boxes[pasted.length].focus();
      }
    });
  });

  if (boxes[0]) boxes[0].focus();
}

function startResendCountdown(seconds = 30) {
  clearInterval(recoveryState.timerId);
  let remaining = seconds;
  countdownTimer.textContent = `${remaining}s`;
  btnResendOtp.disabled = true;

  recoveryState.timerId = setInterval(() => {
    remaining--;
    countdownTimer.textContent = `${remaining}s`;

    if (remaining <= 0) {
      clearInterval(recoveryState.timerId);
      countdownTimer.textContent = "0s";
      btnResendOtp.disabled = false;
    }
  }, 1000);
}

function resendVerificationCode() {
  if (!recoveryState.contactValue) return;
  dispatchOtpToBackend(recoveryState.contactValue);
}

async function handleVerifyOtp() {
  const boxes = otpGrid.querySelectorAll(".otp-box");
  const enteredCode = Array.from(boxes)
    .map((b) => b.value)
    .join("");

  if (enteredCode.length !== recoveryState.otpLength) {
    showAlert(`Please enter all ${recoveryState.otpLength} digits.`, "error");
    return;
  }

  /* --------------------------------------------------------------------------
     [BACKEND API HOOK 2: VERIFY OTP]
     Verify OTP from DB/Redis and get a temporary resetToken:

     const res = await fetch("/api/auth/forgot-password/verify-otp", {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({
         channel: recoveryState.channel,
         contact: recoveryState.contactValue,
         otp: enteredCode
       })
     });
     const data = await res.json();
     if (!data.verified) {
       showAlert(data.message || "Invalid OTP code.", "error");
       return;
     }
     recoveryState.resetToken = data.resetToken;
     -------------------------------------------------------------------------- */

  if (enteredCode === recoveryState.demoGeneratedOtp) {
    clearInterval(recoveryState.timerId);
    recoveryState.resetToken = "demo_verified_token_" + Date.now();
    goToStep(3);
    newPasswordInput.focus();
  } else {
    otpGrid.classList.add("shake");
    setTimeout(() => otpGrid.classList.remove("shake"), 400);
    showAlert("Incorrect verification code. Please try again.", "error");
  }
}

// ============================================================================
// 6. STEP 3: NEW PASSWORD STRENGTH CHECKER & DATABASE UPDATE
// ============================================================================
function togglePasswordVisibility(inputId, btn) {
  const field = document.getElementById(inputId);
  const isHidden = field.type === "password";
  field.type = isHidden ? "text" : "password";
  btn.textContent = isHidden ? "🙈" : "👁️";
}

function evaluatePasswordStrength(password) {
  const rules = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  // Update checklist UI
  document
    .getElementById("rule-length")
    .classList.toggle("valid", rules.length);
  document.getElementById("rule-upper").classList.toggle("valid", rules.upper);
  document
    .getElementById("rule-number")
    .classList.toggle("valid", rules.number);
  document
    .getElementById("rule-special")
    .classList.toggle("valid", rules.special);

  const score = Object.values(rules).filter(Boolean).length;
  const bars = [
    document.getElementById("bar-1"),
    document.getElementById("bar-2"),
    document.getElementById("bar-3"),
    document.getElementById("bar-4"),
  ];
  const strengthLabel = document.getElementById("strengthLabel");

  const colors = ["#e2e8f0", "#ef4444", "#f59e0b", "#3b82f6", "#16a34a"];
  const labels = ["Password strength", "Weak", "Fair", "Good", "Strong"];

  bars.forEach((bar, index) => {
    bar.style.background = index < score ? colors[score] : "#e2e8f0";
  });

  strengthLabel.textContent = password.length ? labels[score] : labels[0];
  strengthLabel.style.color = password.length ? colors[score] : "#64748b";

  return rules.length && rules.number; // Minimum policy check
}

newPasswordInput.addEventListener("input", function () {
  evaluatePasswordStrength(this.value);
});

document
  .getElementById("newPasswordForm")
  .addEventListener("submit", async function (e) {
    e.preventDefault();
    hideAlert();

    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    const strongEnough =
      newPassword.length >= 8 &&
      /[A-Z]/.test(newPassword) &&
      /[0-9]/.test(newPassword) &&
      /[^A-Za-z0-9]/.test(newPassword);
    if (!strongEnough) {
      showAlert("Password must be 8+ characters with an uppercase letter, a number, and a special character.", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showAlert("New password and confirm password do not match.", "error");
      return;
    }

    /* --------------------------------------------------------------------------
     [BACKEND API HOOK 3: UPDATE PASSWORD IN DATABASE]
     Send verified resetToken + newPassword to hash (bcrypt) & update user row:

     const res = await fetch("/api/auth/forgot-password/reset", {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({
         channel: recoveryState.channel,
         contact: recoveryState.contactValue,
         resetToken: recoveryState.resetToken,
         newPassword: newPassword
       })
     });
     const data = await res.json();
     if (!data.success) {
       showAlert(data.message || "Could not update password.", "error");
       return;
     }
     -------------------------------------------------------------------------- */

    // Demo Mode: Sync updated password in localStorage if account exists
    const contactKey = (recoveryState.contactValue || "").toLowerCase();
    ["servsite_users", "servsite_providers"].forEach((storeKey) => {
      const list = JSON.parse(localStorage.getItem(storeKey)) || [];
      let changed = false;
      list.forEach((acc) => {
        if (
          (acc.email || "").toLowerCase() === contactKey ||
          (acc.phone || "") === recoveryState.contactValue
        ) {
          acc.password = newPassword;
          changed = true;
        }
      });
      if (changed) localStorage.setItem(storeKey, JSON.stringify(list));
    });

    // Show Final Confirmation Step
    goToStep(4);
  });

// Initialize default channel on load
switchChannel("mobile");
