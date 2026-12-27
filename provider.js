/* Security helper: escape untrusted text before inserting into HTML */
function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ==============================================
// MODERN SERVSITE PROVIDER DASHBOARD CONTROLLER
// ==============================================
document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_PROV_KEY = "servsite_current_provider";
  const STORAGE_PROVS_KEY = "servsite_providers";
  const STORAGE_SETTINGS_KEY = "servsite_provider_settings";
  const STORAGE_JOBS_KEY = "servsite_provider_jobs";
  const STORAGE_MY_BOOKINGS_KEY = "servsite_provider_personal_bookings";
  const STORAGE_TICKETS_KEY = "servsite_provider_tickets";

  const QUALIFIED_PROFESSIONS = ["Doctor", "Engineer", "Teacher", "CA / Legal"];

  const DEFAULT_SETTINGS = {
    jobAlerts: true,
    smsAlerts: true,
    payoutEmails: true,
    personalAlerts: true,
    twoFactorAuth: false,
    maskPhone: true,
    showVerifiedBadge: true,
    compactSidebar: false,
    autoAcceptNearby: false,
    autoGps: true,
    language: "en",
    theme: "ocean",
    payoutMode: "UPI Instant",
  };

  let currentProvider = JSON.parse(localStorage.getItem(STORAGE_PROV_KEY)) || null;
  if (currentProvider && currentProvider.profileImg && !currentProvider.profileImg.startsWith("data:image/")) {
    currentProvider.profileImg = null;
  }

  // Fallback: if login/signup saved provider in servsite_current_user
  if (!currentProvider) {
    const sharedUser = JSON.parse(localStorage.getItem("servsite_current_user"));
    const sharedRole = (sharedUser?.role || sharedUser?.userType || sharedUser?.accountType || "").toLowerCase();
    if (sharedUser && sharedRole === "provider") {
      const existingList = JSON.parse(localStorage.getItem(STORAGE_PROVS_KEY)) || [];
      const matched = existingList.find((p) => p.email === sharedUser.email);
      currentProvider = matched
        ? { ...sharedUser, ...matched, profileImg: isUploadedPhoto(matched.profileImg) ? matched.profileImg : null }
        : { ...sharedUser, verified: false, profileImg: null };
    }
  }
  let appSettings = {
    ...DEFAULT_SETTINGS,
    ...(JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY)) || {}),
  };

  // --- TOAST ---
  const toastContainer = document.getElementById("toastContainer");
  function showToast(message, type = "success") {
    if (!toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `toast-item ${type}`;
    const icon = type === "error" ? "fa-circle-exclamation" : "fa-circle-check";
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escapeHtml(message)}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(20px)";
      toast.style.transition = "0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 3200);
  }

  function getInitials(name) {
    if (!name || !name.trim()) return "";
    const parts = name.trim().split(/\s+/);
    return parts.length === 1
      ? parts[0].slice(0, 2).toUpperCase()
      : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  // --- HELPER: ALLOW ONLY USER-UPLOADED PHOTO (NO DEFAULT IMAGE) ---
  function isUploadedPhoto(val) {
    return typeof val === "string" && val.startsWith("data:image/");
  }

  // --- AVATARS (NO DEFAULT PHOTO UNTIL LOGIN + UPLOAD) ---
  function renderAvatars() {
    const hasPhoto = Boolean(currentProvider && isUploadedPhoto(currentProvider.profileImg));
    const initials = currentProvider ? getInitials(currentProvider.name) : "";

    const slots = [
      { img: "sidebarUserImg", fallback: "sidebarAvatarFallback" },
      { img: "topUserImg", fallback: "topAvatarFallback" },
      { img: "profileImgDisplay", fallback: "profileAvatarFallback" },
    ];

    slots.forEach(({ img, fallback }) => {
      const imgEl = document.getElementById(img);
      const fbEl = document.getElementById(fallback);
      if (!imgEl || !fbEl) return;

      if (hasPhoto) {
        imgEl.src = currentProvider.profileImg;
        imgEl.style.display = "block";
        fbEl.style.display = "none";
      } else {
        imgEl.removeAttribute("src");
        imgEl.style.display = "none";
        fbEl.style.display = "flex";
        fbEl.innerHTML = initials
          ? `<span>${initials}</span>`
          : `<i class="fa-solid fa-user-tie"></i>`;
      }
    });

    const adjustBtn = document.getElementById("adjustPhotoBtn");
    const removeBtn = document.getElementById("removePhotoBtn");
    if (adjustBtn) adjustBtn.style.display = hasPhoto ? "inline-flex" : "none";
    if (removeBtn) removeBtn.style.display = hasPhoto ? "inline-flex" : "none";
  }

  function updateProfileCompletion() {
    if (!currentProvider) return;
    const checks = [
      Boolean(currentProvider.verified),
      isUploadedPhoto(currentProvider.profileImg),
      Boolean(currentProvider.name),
      Boolean(currentProvider.email),
      Boolean(currentProvider.phone && currentProvider.phone.length === 10),
      Boolean(currentProvider.experience),
      Boolean(currentProvider.address),
      Boolean(currentProvider.city),
    ];
    const done = checks.filter(Boolean).length;
    const pct = Math.round((done / checks.length) * 100);
    const setText = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.innerText = v;
    };
    setText("profileCompletionPct", `${pct}%`);
    setText("profileCompletionText", `${done} of ${checks.length} fields completed`);
    const fill = document.getElementById("profileProgressFill");
    if (fill) fill.style.width = `${pct}%`;
  }

  function syncProviderUI() {
    if (!currentProvider) {
      renderAvatars();
      return;
    }
    const firstName = (currentProvider.name || "Provider").split(" ")[0];
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerText = val;
    };
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val || "";
    };

    setText("topUserName", firstName);
    setText("topUserProfession", `Provider • ${currentProvider.profession || "Pro"}`);
    setText("sidebarUserName", currentProvider.name || "Provider");
    setText("sidebarUserEmail", currentProvider.email || "");
    setText("profileNameDisplay", currentProvider.name || "Provider");
    setText("profileEmailDisplay", currentProvider.email || "");
    setText("profileProfBadge", currentProvider.profession || "Service Provider");
    setText("statVerifyStatus", currentProvider.verified ? "Verified" : "Pending");

    const svb = document.getElementById("sidebarVerifiedBadge");
    if (svb) svb.style.display = currentProvider.verified ? "inline-flex" : "none";

    // Verification summary in Profile
    if (currentProvider.verificationType === "document") {
      setText(
        "verifyMethodSummary",
        `Method: Qualification Document (${currentProvider.docFileName || "Uploaded"}) + OTP`
      );
      setText("verifyIdentifierSummary", `Reg/Degree ID: ${currentProvider.regNumber || "Verified"}`);
    } else {
      const aadhaar = currentProvider.aadhaarNumber || "";
      const masked = aadhaar ? `XXXX-XXXX-${aadhaar.slice(-4)}` : "Verified";
      setText("verifyMethodSummary", "Method: Aadhaar Card + One-Time OTP");
      setText("verifyIdentifierSummary", `Aadhaar: ${masked}`);
    }

    setVal("profName", currentProvider.name);
    setVal("profEmail", currentProvider.email);
    setVal("profPhone", currentProvider.phone);
    setVal("profProfession", currentProvider.profession);
    setVal("profExperience", currentProvider.experience);
    setVal("profBaseRate", currentProvider.baseRate);
    setVal("profAddress", currentProvider.address);
    setVal("profCity", currentProvider.city);
    setVal("profServiceRadius", currentProvider.serviceRadius || "10");
    setVal("profBio", currentProvider.bio);

    setVal("custBookName", currentProvider.name);
    setVal("custBookPhone", currentProvider.phone);
    if (currentProvider.address) setVal("custBookLocation", currentProvider.address);

    renderAvatars();
    updateProfileCompletion();
  }

  function persistProvider(previousEmail = null) {
    if (!currentProvider) return;
    localStorage.setItem(STORAGE_PROV_KEY, JSON.stringify(currentProvider));

    const matchEmail = (previousEmail || currentProvider.email || "").toLowerCase();

    let providers = JSON.parse(localStorage.getItem(STORAGE_PROVS_KEY)) || [];
    const idx = providers.findIndex((p) => (p.email || "").toLowerCase() === matchEmail);
    if (idx >= 0) providers[idx] = { ...providers[idx], ...currentProvider };
    else providers.push(currentProvider);
    localStorage.setItem(STORAGE_PROVS_KEY, JSON.stringify(providers));

    let users = JSON.parse(localStorage.getItem("servsite_users")) || [];
    const uIdx = users.findIndex((u) => (u.email || "").toLowerCase() === matchEmail);
    if (uIdx >= 0) {
      users[uIdx] = { ...users[uIdx], ...currentProvider, role: "provider" };
      localStorage.setItem("servsite_users", JSON.stringify(users));
    }
  }

  // --- 1. AUTH CHECK & ONE-TIME VERIFICATION FLOW ---
  // If not logged in via login.html, redirect to login.html immediately
  if (!currentProvider) {
    window.location.href = "login.html";
    return;
  }

  const authOverlay = document.getElementById("authOverlay");
  const provStep2Form = document.getElementById("provStep2Form");
  const provStep3Form = document.getElementById("provStep3Form");
  const provVerifyProfession = document.getElementById("provVerifyProfession");
  const docVerifyBlock = document.getElementById("docVerifyBlock");
  const aadhaarVerifyBlock = document.getElementById("aadhaarVerifyBlock");

  const docUploadBox = document.getElementById("docUploadBox");
  const provDocInput = document.getElementById("provDocInput");
  const docFileNameText = document.getElementById("docFileNameText");

  const aadhaarUploadBox = document.getElementById("aadhaarUploadBox");
  const provAadhaarInput = document.getElementById("provAadhaarInput");
  const aadhaarFileNameText = document.getElementById("aadhaarFileNameText");

  let pendingProvider = null;

  function setAuthStep(stepNum) {
    document.querySelectorAll("#authStepper .auth-step").forEach((el) => {
      const s = parseInt(el.getAttribute("data-step"), 10);
      el.classList.toggle("active", s === stepNum);
      el.classList.toggle("done", s < stepNum);
    });
  }

  function updateVerificationBlock(profession) {
    if (!profession) {
      docVerifyBlock.style.display = "none";
      aadhaarVerifyBlock.style.display = "none";
      document.getElementById("verifyHeading").innerText = "One-Time Verification";
      document.getElementById("verifySubheading").innerText =
        "Apna profession select karein aur verification complete karein.";
      return;
    }
    const isQualified = QUALIFIED_PROFESSIONS.includes(profession);
    if (isQualified) {
      docVerifyBlock.style.display = "block";
      aadhaarVerifyBlock.style.display = "none";
      document.getElementById("verifyHeading").innerText = `${profession} Document Verification`;
      document.getElementById("verifySubheading").innerText =
        "Padhai/Qualification wale profession ke liye Degree ya Certificate upload karein.";
    } else {
      docVerifyBlock.style.display = "none";
      aadhaarVerifyBlock.style.display = "block";
      document.getElementById("verifyHeading").innerText = "Aadhaar Verification";
      document.getElementById("verifySubheading").innerText =
        "Local service providers ke liye Aadhaar number aur one-time OTP verification.";
    }
  }

  if (!currentProvider.verified) {
    authOverlay?.classList.add("active");
    provStep2Form.style.display = "flex";
    provStep3Form.style.display = "none";
    setAuthStep(1);
    const initialProf = currentProvider.profession || "";
    if (provVerifyProfession) provVerifyProfession.value = initialProf;
    updateVerificationBlock(initialProf);
  } else {
    syncProviderUI();
  }

  provVerifyProfession?.addEventListener("change", () => {
    updateVerificationBlock(provVerifyProfession.value);
  });

  // File upload handlers in verification
  docUploadBox?.addEventListener("click", () => provDocInput.click());
  provDocInput?.addEventListener("change", () => {
    if (provDocInput.files && provDocInput.files[0]) {
      docFileNameText.innerText = `Selected: ${provDocInput.files[0].name}`;
    }
  });
  aadhaarUploadBox?.addEventListener("click", () => provAadhaarInput.click());
  provAadhaarInput?.addEventListener("change", () => {
    if (provAadhaarInput.files && provAadhaarInput.files[0]) {
      aadhaarFileNameText.innerText = `Selected: ${provAadhaarInput.files[0].name}`;
    }
  });

  provStep2Form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const profession = provVerifyProfession ? provVerifyProfession.value : currentProvider.profession;
    if (!profession) {
      showToast("Please select your profession.", "error");
      return;
    }

    const isQualified = QUALIFIED_PROFESSIONS.includes(profession);
    pendingProvider = {
      ...currentProvider,
      profession,
      verificationType: isQualified ? "document" : "aadhaar",
      profileImg: isUploadedPhoto(currentProvider.profileImg) ? currentProvider.profileImg : null,
    };

    if (isQualified) {
      const regNum = document.getElementById("provRegNumber").value.trim();
      if (!regNum) {
        showToast("Please enter your License / Degree ID.", "error");
        return;
      }
      if (!provDocInput.files || !provDocInput.files[0]) {
        showToast("Please upload your qualification document.", "error");
        return;
      }
      pendingProvider.regNumber = regNum;
      pendingProvider.docFileName = provDocInput.files[0].name;
    } else {
      const aadhaar = document.getElementById("provAadhaarNum").value.trim();
      if (!/^\d{12}$/.test(aadhaar)) {
        showToast("Please enter a valid 12-digit Aadhaar number.", "error");
        return;
      }
      pendingProvider.aadhaarNumber = aadhaar;
      if (provAadhaarInput.files && provAadhaarInput.files[0]) {
        pendingProvider.aadhaarDocName = provAadhaarInput.files[0].name;
      }
    }

    document.getElementById("provDisplayPhone").innerText = pendingProvider.phone
      ? `+91 ${pendingProvider.phone}`
      : pendingProvider.email || "Registered Contact";
    provStep2Form.style.display = "none";
    provStep3Form.style.display = "flex";
    setAuthStep(2);
    showToast("One-Time Verification OTP sent: 123456");
  });

  document.getElementById("backToStep2Btn")?.addEventListener("click", () => {
    provStep3Form.style.display = "none";
    provStep2Form.style.display = "flex";
    setAuthStep(1);
  });

  provStep3Form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (document.getElementById("provAuthOtp").value.trim() !== "123456") {
      showToast("Invalid OTP! Please enter 123456.", "error");
      return;
    }
    currentProvider = {
      ...pendingProvider,
      verified: true,
      verifiedAt: new Date().toISOString(),
    };
    persistProvider();
    authOverlay.classList.remove("active");
    syncProviderUI();
    showToast("Verification complete! Welcome to your Provider Dashboard.");
  });

  // Logout -> Redirect to separate login.html
  document.getElementById("logoutBtn")?.addEventListener("click", (e) => {
    e.preventDefault();
    if (confirm("Are you sure you want to logout?")) {
      localStorage.removeItem(STORAGE_PROV_KEY);
      localStorage.removeItem("servsite_current_user");
      window.location.href = "login.html";
    }
  });

  // --- 2. NAVIGATION & AVAILABILITY ---
  const menuLinks = document.querySelectorAll(".sidebar-menu .menu-link");
  const dashSections = document.querySelectorAll(".dash-section");
  const sidebar = document.getElementById("sidebar");

  function switchSection(targetId) {
    menuLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("data-target") === targetId));
    dashSections.forEach((s) => s.classList.toggle("active", s.id === targetId));
    if (window.innerWidth <= 991) sidebar?.classList.remove("active");
  }

  menuLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchSection(link.getAttribute("data-target"));
    });
  });

  document.getElementById("topbarProfileTrigger")?.addEventListener("click", () => switchSection("section-profile"));
  document.getElementById("quickSettingsBtn")?.addEventListener("click", () => switchSection("section-settings"));
  document.getElementById("menuToggle")?.addEventListener("click", () => sidebar?.classList.add("active"));
  document.getElementById("sidebarClose")?.addEventListener("click", () => sidebar?.classList.remove("active"));

  const availabilityToggle = document.getElementById("availabilityToggle");
  const availabilityLabel = document.getElementById("availabilityLabel");
  const sidebarOnlineDot = document.getElementById("sidebarOnlineDot");
  availabilityToggle?.addEventListener("change", () => {
    const on = availabilityToggle.checked;
    if (availabilityLabel) availabilityLabel.innerText = on ? "Available" : "Offline";
    sidebarOnlineDot?.classList.toggle("offline", !on);
    showToast(on ? "You are now Online for new job requests." : "You are now Offline.");
  });

  // --- 3. GPS LOCATION ---
  const currentLocText = document.getElementById("currentLocText");
  async function reverseGeocode(lat, lon) {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
    return res.json();
  }
  function fetchLocation() {
    if (!currentLocText) return;
    currentLocText.innerText = "Detecting GPS...";
    navigator.geolocation?.getCurrentPosition(
      async (pos) => {
        try {
          const data = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          const parts = (data.display_name || "").split(",");
          currentLocText.innerText = parts[0] ? `${parts[0].trim()}, ${(parts[1] || "").trim()}` : "Muzaffarpur, Bihar";
        } catch {
          currentLocText.innerText = "Muzaffarpur, Bihar";
        }
      },
      () => { currentLocText.innerText = "Muzaffarpur, Bihar"; }
    );
  }
  if (appSettings.autoGps) fetchLocation();
  document.getElementById("refreshLocBtn")?.addEventListener("click", fetchLocation);

  document.getElementById("profGpsBtn")?.addEventListener("click", () => {
    navigator.geolocation?.getCurrentPosition(async (pos) => {
      try {
        const data = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        const addr = data.address || {};
        document.getElementById("profAddress").value =
          [addr.road, addr.suburb, addr.neighbourhood].filter(Boolean).join(", ") || data.display_name || "";
        document.getElementById("profCity").value = addr.city || addr.town || "Muzaffarpur";
        showToast("Address updated from GPS!");
      } catch {
        showToast("Could not fetch GPS address.", "error");
      }
    });
  });

  // --- 4. CIRCULAR PHOTO UPLOAD & CROPPER (ANY RESOLUTION) ---
  const profileImageInput = document.getElementById("profileImageInput");
  const photoDropzone = document.getElementById("photoDropzone");
  const photoCropModal = document.getElementById("photoCropModal");
  const cropCanvas = document.getElementById("cropCanvas");
  const cropZoomSlider = document.getElementById("cropZoomSlider");

  let cropImg = null;
  let cropZoom = 1;
  let cropOffsetX = 0;
  let cropOffsetY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;

  function drawCropCanvas() {
    if (!cropCanvas || !cropImg) return;
    const ctx = cropCanvas.getContext("2d");
    const size = cropCanvas.width;
    ctx.clearRect(0, 0, size, size);
    const baseScale = Math.max(size / cropImg.width, size / cropImg.height);
    const scale = baseScale * cropZoom;
    const drawW = cropImg.width * scale;
    const drawH = cropImg.height * scale;
    const maxX = Math.max(0, (drawW - size) / 2);
    const maxY = Math.max(0, (drawH - size) / 2);
    cropOffsetX = Math.max(-maxX, Math.min(maxX, cropOffsetX));
    cropOffsetY = Math.max(-maxY, Math.min(maxY, cropOffsetY));
    ctx.drawImage(cropImg, (size - drawW) / 2 + cropOffsetX, (size - drawH) / 2 + cropOffsetY, drawW, drawH);
  }

  function openCropper(dataUrl) {
    const img = new Image();
    img.onload = () => {
      cropImg = img;
      cropZoom = 1;
      cropOffsetX = 0;
      cropOffsetY = 0;
      if (cropZoomSlider) cropZoomSlider.value = "1";
      drawCropCanvas();
      photoCropModal.classList.add("active");
    };
    img.src = dataUrl;
  }

  function handlePhotoFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Please choose a valid image file.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => openCropper(ev.target.result);
    reader.readAsDataURL(file);
  }

  document.getElementById("triggerPhotoUploadBtn")?.addEventListener("click", () => profileImageInput.click());
  document.getElementById("profileAvatarWrap")?.addEventListener("click", () => profileImageInput.click());
  photoDropzone?.addEventListener("click", () => profileImageInput.click());
  photoDropzone?.addEventListener("dragover", (e) => { e.preventDefault(); });
  photoDropzone?.addEventListener("drop", (e) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) handlePhotoFile(e.dataTransfer.files[0]);
  });
  profileImageInput?.addEventListener("change", (e) => {
    if (e.target.files?.[0]) {
      handlePhotoFile(e.target.files[0]);
      profileImageInput.value = "";
    }
  });
  document.getElementById("adjustPhotoBtn")?.addEventListener("click", () => {
    if (currentProvider?.profileImg) openCropper(currentProvider.profileImg);
  });
  document.getElementById("removePhotoBtn")?.addEventListener("click", () => {
    if (!currentProvider) return;
    currentProvider.profileImg = null;
    persistProvider();
    syncProviderUI();
    showToast("Profile photo removed.");
  });

  cropZoomSlider?.addEventListener("input", () => {
    cropZoom = parseFloat(cropZoomSlider.value);
    drawCropCanvas();
  });
  cropCanvas?.addEventListener("pointerdown", (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
  });
  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    cropOffsetX += e.clientX - dragStartX;
    cropOffsetY += e.clientY - dragStartY;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    drawCropCanvas();
  });
  window.addEventListener("pointerup", () => { isDragging = false; });
  document.getElementById("resetCropBtn")?.addEventListener("click", () => {
    cropZoom = 1; cropOffsetX = 0; cropOffsetY = 0;
    if (cropZoomSlider) cropZoomSlider.value = "1";
    drawCropCanvas();
  });
  document.getElementById("closeCropModal")?.addEventListener("click", () => photoCropModal.classList.remove("active"));
  document.getElementById("saveCroppedPhotoBtn")?.addEventListener("click", () => {
    if (!cropCanvas || !currentProvider) return;
    currentProvider.profileImg = cropCanvas.toDataURL("image/jpeg", 0.9);
    persistProvider();
    syncProviderUI();
    photoCropModal.classList.remove("active");
    showToast("Circular provider photo updated!");
  });

  // --- 5. PROFILE SAVE ---
  document.getElementById("profileUpdateForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!currentProvider) return;
    const prevEmail = currentProvider.email;
    currentProvider.name = document.getElementById("profName").value.trim();
    currentProvider.email = document.getElementById("profEmail").value.trim();
    currentProvider.phone = document.getElementById("profPhone").value.trim();
    currentProvider.experience = document.getElementById("profExperience").value;
    currentProvider.baseRate = document.getElementById("profBaseRate").value;
    currentProvider.address = document.getElementById("profAddress").value.trim();
    currentProvider.city = document.getElementById("profCity").value.trim();
    currentProvider.serviceRadius = document.getElementById("profServiceRadius").value;
    currentProvider.bio = document.getElementById("profBio").value.trim();

    persistProvider(prevEmail);
    syncProviderUI();
    showToast("Provider profile updated!");
  });

  // --- 6. PROVIDER JOB REQUESTS ---
  const defaultJobs = [
    {
      id: "JOB-201",
      customer: "Rohan Verma",
      issue: "Main MCB tripping & bedroom socket spark",
      area: "Mithanpura, Muzaffarpur",
      time: "Today, ASAP",
      amount: "₹350",
      status: "pending",
    },
    {
      id: "JOB-198",
      customer: "Priya Singh",
      issue: "Inverter wiring checkup",
      area: "Kalyani Chowk, Muzaffarpur",
      time: "Today, 3:00 PM",
      amount: "₹450",
      status: "active",
    },
  ];
  let jobsList = JSON.parse(localStorage.getItem(STORAGE_JOBS_KEY)) || defaultJobs;
  let jobFilter = "all";

  function renderJobs() {
    const container = document.getElementById("providerJobsContainer");
    const pendingCount = jobsList.filter((j) => j.status === "pending").length;
    document.getElementById("jobsCountPill").innerText = pendingCount;
    document.getElementById("statPendingJobs").innerText = pendingCount;

    const filtered = jobsList.filter((j) => jobFilter === "all" || j.status === jobFilter);
    if (!container) return;
    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state"><h4>No jobs in this category</h4></div>`;
      return;
    }

    container.innerHTML = filtered
      .map(
        (j) => `
      <div class="booking-item-card">
        <div class="booking-header-row">
          <h3>${j.issue}</h3>
          <span class="status-badge ${j.status}">${j.status.toUpperCase()}</span>
        </div>
        <p class="provider-info-text"><i class="fa-solid fa-user"></i> Customer: <strong>${j.customer}</strong> • ${j.area}</p>
        <p class="booking-meta"><i class="fa-solid fa-clock"></i> ${j.time} | Est. Payout: <strong>${j.amount}</strong> | ${j.id}</p>
        <div class="booking-action-buttons">
          ${
            j.status === "pending"
              ? `<button class="btn primary-glow-btn job-action-btn" data-id="${j.id}" data-act="accept"><i class="fa-solid fa-check"></i> Accept Job</button>
                 <button class="btn danger-outline-btn job-action-btn" data-id="${j.id}" data-act="reject">Decline</button>`
              : j.status === "active"
              ? `<button class="btn primary-glow-btn job-action-btn" data-id="${j.id}" data-act="complete"><i class="fa-solid fa-circle-check"></i> Mark Completed</button>
                 <button class="btn outline-btn chat-peer-btn" data-peer="${j.customer}"><i class="fa-solid fa-comments"></i> Chat Customer</button>`
              : `<span style="color:var(--success);font-size:13px;"><i class="fa-solid fa-check-double"></i> Completed &amp; Settled</span>`
          }
        </div>
      </div>`
      )
      .join("");
  }
  renderJobs();

  document.querySelectorAll("#jobFilterTabs .filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#jobFilterTabs .filter-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      jobFilter = tab.getAttribute("data-jstatus");
      renderJobs();
    });
  });

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".job-action-btn");
    if (btn) {
      const id = btn.getAttribute("data-id");
      const act = btn.getAttribute("data-act");
      if (act === "accept") {
        jobsList = jobsList.map((j) => (j.id === id ? { ...j, status: "active" } : j));
        showToast("Job accepted! Customer has been notified.");
      } else if (act === "complete") {
        jobsList = jobsList.map((j) => (j.id === id ? { ...j, status: "completed" } : j));
        showToast("Job marked as completed!");
      } else if (act === "reject") {
        jobsList = jobsList.filter((j) => j.id !== id);
        showToast("Job request declined.");
      }
      localStorage.setItem(STORAGE_JOBS_KEY, JSON.stringify(jobsList));
      renderJobs();
    }

    const chatBtn = e.target.closest(".chat-peer-btn");
    if (chatBtn) {
      document.getElementById("chatPeerName").innerText = chatBtn.getAttribute("data-peer");
      document.getElementById("chatModal").classList.add("active");
    }
  });

  // --- 7. USE OTHER SERVICES (PROVIDER AS CUSTOMER) ---
  let myBookings = JSON.parse(localStorage.getItem(STORAGE_MY_BOOKINGS_KEY)) || [];
  function renderMyBookings() {
    const pill = document.getElementById("myBookingsPill");
    if (pill) pill.innerText = myBookings.length;
    const container = document.getElementById("myBookingsContainer");
    if (!container) return;
    if (myBookings.length === 0) {
      container.innerHTML = `<div class="empty-state"><h4>No personal service bookings yet</h4><p>Use "Use Other Services" to book any service for yourself.</p></div>`;
      return;
    }
    container.innerHTML = myBookings
      .map(
        (b) => `
      <div class="booking-item-card">
        <div class="booking-header-row">
          <h3>${b.service}</h3>
          <span class="status-badge in-progress">Booked</span>
        </div>
        <p class="booking-meta">${b.location} • ${b.price} • ${b.id}</p>
      </div>`
      )
      .join("");
  }
  renderMyBookings();

  // Search & category filter for Use Other Services
  const searchInput = document.getElementById("customerSearchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const serviceCards = document.querySelectorAll(".service-card-item");
  let activeCat = "all";

  function filterOtherServices() {
    const q = (searchInput?.value || "").toLowerCase().trim();
    if (clearSearchBtn) clearSearchBtn.style.display = q ? "inline-flex" : "none";
    let count = 0;
    serviceCards.forEach((c) => {
      const matchQ =
        c.querySelector("h3").innerText.toLowerCase().includes(q) ||
        c.querySelector("p").innerText.toLowerCase().includes(q);
      const matchC = activeCat === "all" || c.getAttribute("data-category") === activeCat;
      c.style.display = matchQ && matchC ? "block" : "none";
      if (matchQ && matchC) count++;
    });
    document.getElementById("noServicesFound").style.display = count === 0 ? "block" : "none";
  }
  searchInput?.addEventListener("input", filterOtherServices);
  clearSearchBtn?.addEventListener("click", () => {
    searchInput.value = "";
    filterOtherServices();
  });
  document.querySelectorAll("#categoryChips .chip").forEach((ch) => {
    ch.addEventListener("click", () => {
      document.querySelectorAll("#categoryChips .chip").forEach((x) => x.classList.remove("active"));
      ch.classList.add("active");
      activeCat = ch.getAttribute("data-category");
      filterOtherServices();
    });
  });

  // Booking Modal for Provider using Other Services
  const customerBookingModal = document.getElementById("customerBookingModal");
  let selService = "";
  let selPrice = "";
  document.querySelectorAll(".book-trigger-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".service-card-item");
      selService = card.querySelector("h3").innerText;
      selPrice = card.getAttribute("data-price");
      document.getElementById("modalServiceTitle").innerText = `Book ${selService}`;
      document.getElementById("modalServicePrice").innerText = `Estimated Charges: ${selPrice}`;
      customerBookingModal.classList.add("active");
    });
  });
  document.getElementById("closeCustModal")?.addEventListener("click", () => customerBookingModal.classList.remove("active"));
  document.getElementById("customerBookingForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    myBookings.unshift({
      id: `MY-${Math.floor(1000 + Math.random() * 9000)}`,
      service: `${selService} - ${document.getElementById("custProblemDesc").value.trim().slice(0, 30)}`,
      location: document.getElementById("custBookLocation").value.trim(),
      price: selPrice,
    });
    localStorage.setItem(STORAGE_MY_BOOKINGS_KEY, JSON.stringify(myBookings));
    renderMyBookings();
    customerBookingModal.classList.remove("active");
    e.target.reset();
    showToast(`Booked ${selService} successfully!`);
  });

  // --- 8. CHAT MODAL ---
  const chatModal = document.getElementById("chatModal");
  const chatMessages = document.getElementById("chatMessages");
  const chatInputMsg = document.getElementById("chatInputMsg");
  document.getElementById("closeChatModal")?.addEventListener("click", () => chatModal.classList.remove("active"));
  document.getElementById("sendChatBtn")?.addEventListener("click", () => {
    const txt = chatInputMsg.value.trim();
    if (!txt) return;
    const div = document.createElement("div");
    div.className = "chat-msg user";
    div.innerText = txt;
    chatMessages.appendChild(div);
    chatInputMsg.value = "";
    chatMessages.scrollTop = chatMessages.scrollHeight;
  });

  // --- 9. SUPPORT TICKETS ---
  let tickets = JSON.parse(localStorage.getItem(STORAGE_TICKETS_KEY)) || [];
  function renderTickets() {
    const list = document.getElementById("supportTicketsList");
    if (!list) return;
    if (tickets.length === 0) {
      list.innerHTML = `<p class="muted-text">No support tickets raised yet.</p>`;
      return;
    }
    list.innerHTML = tickets
      .map(
        (t) => `<div class="ticket-card"><div class="ticket-top"><strong>${t.category} (${t.priority})</strong><span>${t.id}</span></div><p>${t.desc}</p></div>`
      )
      .join("");
  }
  renderTickets();
  document.getElementById("supportForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    tickets.unshift({
      id: `PTK-${Math.floor(1000 + Math.random() * 9000)}`,
      category: document.getElementById("supportCategory").value,
      priority: document.getElementById("supportPriority").value,
      desc: document.getElementById("supportDesc").value.trim(),
    });
    localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(tickets));
    renderTickets();
    e.target.reset();
    showToast("Support ticket submitted!");
  });

  // --- 10. SETTINGS ---
  function applySettings() {
    document.body.setAttribute("data-theme", appSettings.theme || "ocean");
    document.body.classList.toggle("compact-sidebar", Boolean(appSettings.compactSidebar));
    document.querySelectorAll(".setting-toggle").forEach((t) => {
      t.checked = Boolean(appSettings[t.getAttribute("data-key")]);
    });
    if (document.getElementById("settingLanguage")) document.getElementById("settingLanguage").value = appSettings.language;
    if (document.getElementById("settingPayoutMode")) document.getElementById("settingPayoutMode").value = appSettings.payoutMode;
    document.querySelectorAll("#accentSwatches .swatch").forEach((sw) => {
      sw.classList.toggle("active", sw.getAttribute("data-theme") === appSettings.theme);
    });
  }
  function saveSettings() {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(appSettings));
    applySettings();
  }
  applySettings();

  document.querySelectorAll("#settingsTabs .settings-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#settingsTabs .settings-tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".settings-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.getAttribute("data-stab"))?.classList.add("active");
    });
  });
  document.querySelectorAll(".setting-toggle").forEach((t) => {
    t.addEventListener("change", () => {
      appSettings[t.getAttribute("data-key")] = t.checked;
      saveSettings();
      showToast("Setting saved.");
    });
  });
  document.getElementById("settingLanguage")?.addEventListener("change", (e) => {
    appSettings.language = e.target.value;
    saveSettings();
    showToast("Language updated.");
  });
  document.getElementById("settingPayoutMode")?.addEventListener("change", (e) => {
    appSettings.payoutMode = e.target.value;
    saveSettings();
    showToast("Payout mode updated.");
  });
  document.querySelectorAll("#accentSwatches .swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      appSettings.theme = sw.getAttribute("data-theme");
      saveSettings();
      showToast("Theme updated!");
    });
  });
  document.getElementById("resetSettingsBtn")?.addEventListener("click", () => {
    appSettings = { ...DEFAULT_SETTINGS };
    saveSettings();
    showToast("Settings reset to default.");
  });
  // Change Password (DEMO ONLY: in production, verify & hash with bcrypt on Flask backend)
  document.getElementById("changePasswordForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const currP = document.getElementById("currPass")?.value || "";
    const p1 = document.getElementById("newPass").value;
    const p2 = document.getElementById("confirmPass").value;
    if (currentProvider && currentProvider.password && currP !== currentProvider.password) {
      showToast("Current password is incorrect!", "error");
      return;
    }
    if (p1.length < 8) { showToast("Password must be at least 8 characters!", "error"); return; }
    if (p1 !== p2) { showToast("Passwords do not match!", "error"); return; }
    if (currentProvider) { currentProvider.password = p1; persistProvider(); }
    e.target.reset();
    showToast("Password updated!");
  });
  document.getElementById("exportDataBtn")?.addEventListener("click", () => {
    const blob = new Blob(
      [JSON.stringify({ provider: currentProvider, settings: appSettings, jobs: jobsList, myBookings }, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "servsite-provider-data.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Provider data exported!");
  });

  document.getElementById("deleteAccountBtn")?.addEventListener("click", () => {
    if (confirm("Delete your local provider account and verification?")) {
      const targetEmail = (currentProvider?.email || "").toLowerCase();

      // 1. servsite_providers array se is provider ko remove karein
      let providers = JSON.parse(localStorage.getItem(STORAGE_PROVS_KEY)) || [];
      providers = providers.filter(
        (p) => (p.email || "").toLowerCase() !== targetEmail,
      );
      localStorage.setItem(STORAGE_PROVS_KEY, JSON.stringify(providers));

      // 2. servsite_users array se bhi user ka record remove karein
      let users = JSON.parse(localStorage.getItem("servsite_users")) || [];
      users = users.filter(
        (u) => (u.email || "").toLowerCase() !== targetEmail,
      );
      localStorage.setItem("servsite_users", JSON.stringify(users));

      // 3. Active session aur baki local data clear karein
      localStorage.removeItem(STORAGE_PROV_KEY);
      localStorage.removeItem("servsite_current_user");
      localStorage.removeItem(STORAGE_JOBS_KEY);
      localStorage.removeItem(STORAGE_MY_BOOKINGS_KEY);
      localStorage.removeItem(STORAGE_TICKETS_KEY);
      localStorage.removeItem(STORAGE_SETTINGS_KEY);

      // 4. Reload ki jagah login.html par redirect karein
      window.location.href = "login.html";
    }
  });
});