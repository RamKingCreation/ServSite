// ==============================================
// MODERN SERVSITE CUSTOMER DASHBOARD CONTROLLER
// ==============================================
document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_USER_KEY = "servsite_current_user";
  const STORAGE_USERS_KEY = "servsite_users";
  const STORAGE_SETTINGS_KEY = "servsite_customer_settings";
  const STORAGE_BOOKINGS_KEY = "servsite_customer_bookings";
  const STORAGE_TICKETS_KEY = "servsite_support_tickets";

  const DEFAULT_SETTINGS = {
    pushNotifications: true,
    smsAlerts: true,
    emailReceipts: true,
    promoOffers: false,
    chatSound: true,
    twoFactorAuth: false,
    showPhotoToProviders: true,
    maskPhone: true,
    compactSidebar: false,
    reduceMotion: false,
    autoGps: true,
    preciseLocation: true,
    language: "en",
    theme: "ocean",
    paymentMethod: "UPI",
  };

  let currentUser = JSON.parse(localStorage.getItem(STORAGE_USER_KEY)) || null;

  // Redirect to provider.html if logged-in user signed up as a provider
  const userRole = (currentUser?.role || currentUser?.userType || currentUser?.accountType || "").toLowerCase();
  if (userRole === "provider") {
    window.location.href = "provider.html";
    return;
  }
  let appSettings = {
    ...DEFAULT_SETTINGS,
    ...(JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY)) || {}),
  };

  // --- TOAST HELPER ---
  const toastContainer = document.getElementById("toastContainer");
  function showToast(message, type = "success") {
    if (!toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `toast-item ${type}`;
    const icon = type === "error" ? "fa-circle-exclamation" : "fa-circle-check";
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(20px)";
      toast.style.transition = "0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 3200);
  }

  // --- HELPER: INITIALS FROM NAME ---
  function getInitials(name) {
    if (!name || !name.trim()) return "";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  // --- RENDER AVATARS (NO DEFAULT PHOTO UNTIL LOGIN + UPLOAD) ---
  function renderAvatars() {
    const hasPhoto = Boolean(currentUser && currentUser.profileImg);
    const initials = currentUser ? getInitials(currentUser.name) : "";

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
        imgEl.src = currentUser.profileImg;
        imgEl.style.display = "block";
        fbEl.style.display = "none";
      } else {
        imgEl.removeAttribute("src");
        imgEl.style.display = "none";
        fbEl.style.display = "flex";
        fbEl.innerHTML = initials
          ? `<span>${initials}</span>`
          : `<i class="fa-solid fa-user"></i>`;
      }
    });

    const adjustBtn = document.getElementById("adjustPhotoBtn");
    const removeBtn = document.getElementById("removePhotoBtn");
    if (adjustBtn) adjustBtn.style.display = hasPhoto ? "inline-flex" : "none";
    if (removeBtn) removeBtn.style.display = hasPhoto ? "inline-flex" : "none";
  }

  // --- PROFILE COMPLETION CALCULATOR ---
  function updateProfileCompletion() {
    if (!currentUser) return;
    const checks = [
      Boolean(currentUser.profileImg),
      Boolean(currentUser.name && currentUser.name.trim()),
      Boolean(currentUser.email && currentUser.email.trim()),
      Boolean(currentUser.phone && currentUser.phone.trim().length === 10),
      Boolean(currentUser.dob),
      Boolean(currentUser.gender),
      Boolean(currentUser.address && currentUser.address.trim()),
      Boolean(currentUser.city && currentUser.city.trim()),
    ];
    const done = checks.filter(Boolean).length;
    const pct = Math.round((done / checks.length) * 100);

    const pctEl = document.getElementById("profileCompletionPct");
    const statPctEl = document.getElementById("statProfilePct");
    const textEl = document.getElementById("profileCompletionText");
    const fillEl = document.getElementById("profileProgressFill");

    if (pctEl) pctEl.innerText = `${pct}%`;
    if (statPctEl) statPctEl.innerText = `${pct}%`;
    if (textEl) textEl.innerText = `${done} of ${checks.length} fields completed`;
    if (fillEl) fillEl.style.width = `${pct}%`;
  }

  // --- SYNC USER DATA ACROSS UI ---
  function syncUserUI() {
    if (!currentUser) {
      renderAvatars();
      return;
    }

    const firstName = (currentUser.name || "User").split(" ")[0];
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerText = val;
    };
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val || "";
    };

    setText("topUserName", firstName);
    setText("sidebarUserName", currentUser.name || "Customer");
    setText("sidebarUserEmail", currentUser.email || "");
    setText("profileNameDisplay", currentUser.name || "Customer");
    setText("profileEmailDisplay", currentUser.email || "");

    setVal("profName", currentUser.name);
    setVal("profEmail", currentUser.email);
    setVal("profPhone", currentUser.phone);
    setVal("profAltPhone", currentUser.altPhone);
    setVal("profDob", currentUser.dob);
    setVal("profGender", currentUser.gender);
    setVal("profAddress", currentUser.address);
    setVal("profCity", currentUser.city);
    setVal("profPincode", currentUser.pincode);
    setVal("profTimeSlot", currentUser.timeSlot || "Flexible");
    setVal("profEmergency", currentUser.emergencyContact);
    setVal("profBio", currentUser.bio);

    // Pre-fill booking modal defaults
    setVal("custBookName", currentUser.name);
    setVal("custBookPhone", currentUser.phone);
    if (currentUser.address) {
      setVal(
        "custBookLocation",
        [currentUser.address, currentUser.city, currentUser.pincode].filter(Boolean).join(", ")
      );
    }

    const phoneBadge = document.getElementById("phoneVerifiedBadge");
    if (phoneBadge) {
      phoneBadge.style.display =
        currentUser.phone && currentUser.phone.length === 10 ? "inline-flex" : "none";
    }

    renderAvatars();
    updateProfileCompletion();
  }

  function persistCurrentUser(previousEmail = null) {
    if (!currentUser) return;
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(currentUser));
    let users = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY)) || [];
    const matchEmail = previousEmail || currentUser.email;
    const idx = users.findIndex((u) => u.email === matchEmail);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...currentUser };
    } else {
      users.push(currentUser);
    }
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  }

  // --- 1. AUTHENTICATION & LOGIN FLOW ---
  const authOverlay = document.getElementById("authOverlay");
  const loginStep1Form = document.getElementById("loginStep1Form");
  const loginStep2Form = document.getElementById("loginStep2Form");
  const authName = document.getElementById("authName");
  const authEmail = document.getElementById("authEmail");
  const authPhone = document.getElementById("authPhone");
  const authOtp = document.getElementById("authOtp");
  const displayPhone = document.getElementById("displayPhone");
  const changePhone = document.getElementById("changePhone");

  let pendingLoginData = null;

  if (!currentUser && authOverlay) {
    authOverlay.classList.add("active");
  } else {
    syncUserUI();
  }

  if (loginStep1Form) {
    loginStep1Form.addEventListener("submit", (e) => {
      e.preventDefault();
      const phone = authPhone.value.trim();
      if (!/^\d{10}$/.test(phone)) {
        showToast("Please enter a valid 10-digit mobile number.", "error");
        return;
      }
      pendingLoginData = {
        name: authName.value.trim(),
        email: authEmail.value.trim(),
        phone,
      };
      displayPhone.innerText = `+91 ${phone}`;
      loginStep1Form.style.display = "none";
      loginStep2Form.style.display = "flex";
      showToast("Demo OTP sent: 123456");
    });
  }

  if (changePhone) {
    changePhone.addEventListener("click", (e) => {
      e.preventDefault();
      loginStep2Form.style.display = "none";
      loginStep1Form.style.display = "flex";
    });
  }

  if (loginStep2Form) {
    loginStep2Form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (authOtp.value.trim() !== "123456") {
        showToast("Invalid OTP! Please enter 123456.", "error");
        return;
      }
      const existingUsers = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY)) || [];
      const found = existingUsers.find((u) => u.email === pendingLoginData.email);
      currentUser = found
        ? { ...found, ...pendingLoginData }
        : { ...pendingLoginData, profileImg: null };

      persistCurrentUser();
      authOverlay.classList.remove("active");
      syncUserUI();
      showToast(`Welcome, ${currentUser.name}!`);
    });
  }

  // Logout Handler
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem(STORAGE_USER_KEY);
        currentUser = null;
        renderAvatars();
        if (authOverlay) {
          authOverlay.classList.add("active");
          if (loginStep2Form) loginStep2Form.style.display = "none";
          if (loginStep1Form) loginStep1Form.style.display = "flex";
          if (loginStep1Form) loginStep1Form.reset();
          if (loginStep2Form) loginStep2Form.reset();
        }
        showToast("Logged out successfully.");
      }
    });
  }

  // --- 2. SIDEBAR & SECTION NAVIGATION ---
  const menuLinks = document.querySelectorAll(".sidebar-menu .menu-link");
  const dashSections = document.querySelectorAll(".dash-section");
  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");
  const sidebarClose = document.getElementById("sidebarClose");

  function switchSection(targetId) {
    menuLinks.forEach((item) => {
      item.classList.toggle("active", item.getAttribute("data-target") === targetId);
    });
    dashSections.forEach((sec) => {
      sec.classList.toggle("active", sec.id === targetId);
    });
    if (window.innerWidth <= 991 && sidebar) {
      sidebar.classList.remove("active");
    }
  }

  menuLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchSection(link.getAttribute("data-target"));
    });
  });

  const topbarProfileTrigger = document.getElementById("topbarProfileTrigger");
  if (topbarProfileTrigger) {
    topbarProfileTrigger.addEventListener("click", () => switchSection("section-profile"));
  }
  const quickSettingsBtn = document.getElementById("quickSettingsBtn");
  if (quickSettingsBtn) {
    quickSettingsBtn.addEventListener("click", () => switchSection("section-settings"));
  }

  if (menuToggle) menuToggle.addEventListener("click", () => sidebar.classList.add("active"));
  if (sidebarClose) sidebarClose.addEventListener("click", () => sidebar.classList.remove("active"));

  // --- 3. GPS GEOLOCATION ---
  const currentLocText = document.getElementById("currentLocText");
  const refreshLocBtn = document.getElementById("refreshLocBtn");

  async function reverseGeocode(lat, lon) {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
    );
    return res.json();
  }

  function fetchUserLocation() {
    if (!currentLocText) return;
    currentLocText.innerText = "Detecting GPS...";
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude: lat, longitude: lon } = position.coords;
          try {
            const data = await reverseGeocode(lat, lon);
            if (data && data.display_name) {
              const parts = data.display_name.split(",");
              currentLocText.innerText = `${parts[0].trim()}, ${(parts[1] || "").trim()}`;
            } else {
              currentLocText.innerText = `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
            }
          } catch {
            currentLocText.innerText = "Muzaffarpur, Bihar";
          }
        },
        () => {
          currentLocText.innerText = "Muzaffarpur, Bihar";
        },
        { timeout: 7000 }
      );
    } else {
      currentLocText.innerText = "Muzaffarpur, Bihar";
    }
  }

  if (appSettings.autoGps) {
    fetchUserLocation();
  } else if (currentLocText) {
    currentLocText.innerText = currentUser?.city || "Muzaffarpur, Bihar";
  }
  if (refreshLocBtn) refreshLocBtn.addEventListener("click", fetchUserLocation);

  // Profile GPS Auto-Fill
  const profGpsBtn = document.getElementById("profGpsBtn");
  if (profGpsBtn) {
    profGpsBtn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        showToast("Geolocation is not supported by your browser.", "error");
        return;
      }
      profGpsBtn.innerText = "Locating...";
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const data = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
            const addr = data.address || {};
            document.getElementById("profAddress").value =
              [addr.road, addr.suburb, addr.neighbourhood].filter(Boolean).join(", ") ||
              data.display_name ||
              "";
            document.getElementById("profCity").value =
              addr.city || addr.town || addr.state_district || "Muzaffarpur";
            document.getElementById("profPincode").value = addr.postcode || "";
            showToast("Address auto-filled from GPS!");
          } catch {
            showToast("Could not fetch address details.", "error");
          } finally {
            profGpsBtn.innerHTML = `<i class="fa-solid fa-location-crosshairs"></i> Auto-fill GPS`;
          }
        },
        () => {
          profGpsBtn.innerHTML = `<i class="fa-solid fa-location-crosshairs"></i> Auto-fill GPS`;
          showToast("Location permission denied.", "error");
        }
      );
    });
  }

  // --- 4. MODERN CIRCULAR PHOTO UPLOAD & CROPPER (ANY RESOLUTION) ---
  const profileImageInput = document.getElementById("profileImageInput");
  const photoDropzone = document.getElementById("photoDropzone");
  const profileAvatarWrap = document.getElementById("profileAvatarWrap");
  const triggerPhotoUploadBtn = document.getElementById("triggerPhotoUploadBtn");
  const adjustPhotoBtn = document.getElementById("adjustPhotoBtn");
  const removePhotoBtn = document.getElementById("removePhotoBtn");

  const photoCropModal = document.getElementById("photoCropModal");
  const closeCropModal = document.getElementById("closeCropModal");
  const cropCanvas = document.getElementById("cropCanvas");
  const cropZoomSlider = document.getElementById("cropZoomSlider");
  const resetCropBtn = document.getElementById("resetCropBtn");
  const saveCroppedPhotoBtn = document.getElementById("saveCroppedPhotoBtn");

  let cropImg = null;
  let cropZoom = 1;
  let cropOffsetX = 0;
  let cropOffsetY = 0;
  let isDraggingCrop = false;
  let dragStartX = 0;
  let dragStartY = 0;

  function drawCropCanvas() {
    if (!cropCanvas || !cropImg) return;
    const ctx = cropCanvas.getContext("2d");
    const size = cropCanvas.width;
    ctx.clearRect(0, 0, size, size);

    // Cover-fit base scale so ANY resolution/aspect ratio fills the circle cleanly
    const baseScale = Math.max(size / cropImg.width, size / cropImg.height);
    const scale = baseScale * cropZoom;
    const drawW = cropImg.width * scale;
    const drawH = cropImg.height * scale;

    const maxOffsetX = Math.max(0, (drawW - size) / 2);
    const maxOffsetY = Math.max(0, (drawH - size) / 2);
    cropOffsetX = Math.max(-maxOffsetX, Math.min(maxOffsetX, cropOffsetX));
    cropOffsetY = Math.max(-maxOffsetY, Math.min(maxOffsetY, cropOffsetY));

    const x = (size - drawW) / 2 + cropOffsetX;
    const y = (size - drawH) / 2 + cropOffsetY;

    ctx.drawImage(cropImg, x, y, drawW, drawH);
  }

  function openPhotoCropper(dataUrl) {
    if (!currentUser) {
      showToast("Please login first to update your profile photo.", "error");
      return;
    }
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

  function handleSelectedImageFile(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file (PNG, JPG, WEBP).", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => openPhotoCropper(ev.target.result);
    reader.readAsDataURL(file);
  }

  if (triggerPhotoUploadBtn) {
    triggerPhotoUploadBtn.addEventListener("click", () => profileImageInput.click());
  }
  if (profileAvatarWrap) {
    profileAvatarWrap.addEventListener("click", () => profileImageInput.click());
  }
  if (photoDropzone) {
    photoDropzone.addEventListener("click", () => profileImageInput.click());
    photoDropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      photoDropzone.classList.add("dragover");
    });
    photoDropzone.addEventListener("dragleave", () => photoDropzone.classList.remove("dragover"));
    photoDropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      photoDropzone.classList.remove("dragover");
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleSelectedImageFile(e.dataTransfer.files[0]);
      }
    });
  }
  if (profileImageInput) {
    profileImageInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        handleSelectedImageFile(e.target.files[0]);
        profileImageInput.value = "";
      }
    });
  }
  if (adjustPhotoBtn) {
    adjustPhotoBtn.addEventListener("click", () => {
      if (currentUser?.profileImg) openPhotoCropper(currentUser.profileImg);
    });
  }
  if (removePhotoBtn) {
    removePhotoBtn.addEventListener("click", () => {
      if (!currentUser) return;
      currentUser.profileImg = null;
      persistCurrentUser();
      syncUserUI();
      showToast("Profile photo removed.");
    });
  }

  // Cropper drag & zoom events
  if (cropZoomSlider) {
    cropZoomSlider.addEventListener("input", () => {
      cropZoom = parseFloat(cropZoomSlider.value);
      drawCropCanvas();
    });
  }
  if (cropCanvas) {
    cropCanvas.addEventListener("pointerdown", (e) => {
      isDraggingCrop = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    });
    window.addEventListener("pointermove", (e) => {
      if (!isDraggingCrop) return;
      cropOffsetX += e.clientX - dragStartX;
      cropOffsetY += e.clientY - dragStartY;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      drawCropCanvas();
    });
    window.addEventListener("pointerup", () => {
      isDraggingCrop = false;
    });
  }
  if (resetCropBtn) {
    resetCropBtn.addEventListener("click", () => {
      cropZoom = 1;
      cropOffsetX = 0;
      cropOffsetY = 0;
      if (cropZoomSlider) cropZoomSlider.value = "1";
      drawCropCanvas();
    });
  }
  if (closeCropModal) {
    closeCropModal.addEventListener("click", () => photoCropModal.classList.remove("active"));
  }
  if (saveCroppedPhotoBtn) {
    saveCroppedPhotoBtn.addEventListener("click", () => {
      if (!cropCanvas || !currentUser) return;
      const finalDataUrl = cropCanvas.toDataURL("image/jpeg", 0.9);
      currentUser.profileImg = finalDataUrl;
      persistCurrentUser();
      syncUserUI();
      photoCropModal.classList.remove("active");
      showToast("Circular profile photo updated!");
    });
  }

  // --- 5. ADVANCED PROFILE FORM SUBMIT ---
  const profileUpdateForm = document.getElementById("profileUpdateForm");
  if (profileUpdateForm) {
    profileUpdateForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!currentUser) {
        showToast("Please login first!", "error");
        return;
      }

      const phoneVal = document.getElementById("profPhone").value.trim();
      if (!/^\d{10}$/.test(phoneVal)) {
        showToast("Primary mobile number must be 10 digits.", "error");
        return;
      }

      const previousEmail = currentUser.email;
      currentUser.name = document.getElementById("profName").value.trim();
      currentUser.email = document.getElementById("profEmail").value.trim();
      currentUser.phone = phoneVal;
      currentUser.altPhone = document.getElementById("profAltPhone").value.trim();
      currentUser.dob = document.getElementById("profDob").value;
      currentUser.gender = document.getElementById("profGender").value;
      currentUser.address = document.getElementById("profAddress").value.trim();
      currentUser.city = document.getElementById("profCity").value.trim();
      currentUser.pincode = document.getElementById("profPincode").value.trim();
      currentUser.timeSlot = document.getElementById("profTimeSlot").value;
      currentUser.emergencyContact = document.getElementById("profEmergency").value.trim();
      currentUser.bio = document.getElementById("profBio").value.trim();

      persistCurrentUser(previousEmail);
      syncUserUI();
      showToast("Profile details saved successfully!");
    });
  }

  // --- 6. SEARCH & CATEGORY FILTERING ---
  const customerSearchInput = document.getElementById("customerSearchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const categoryChips = document.querySelectorAll("#categoryChips .chip");
  const serviceCardItems = document.querySelectorAll(".service-card-item");
  const noServicesFound = document.getElementById("noServicesFound");

  let activeCategory = "all";

  function filterServices() {
    const query = (customerSearchInput?.value || "").toLowerCase().trim();
    if (clearSearchBtn) clearSearchBtn.style.display = query ? "inline-flex" : "none";

    let visibleCount = 0;
    serviceCardItems.forEach((card) => {
      const title = card.querySelector("h3").innerText.toLowerCase();
      const desc = card.querySelector("p").innerText.toLowerCase();
      const cat = card.getAttribute("data-category");
      const matchesQuery = title.includes(query) || desc.includes(query);
      const matchesCat = activeCategory === "all" || cat === activeCategory;

      if (matchesQuery && matchesCat) {
        card.style.display = "block";
        visibleCount++;
      } else {
        card.style.display = "none";
      }
    });

    if (noServicesFound) {
      noServicesFound.style.display = visibleCount === 0 ? "block" : "none";
    }
  }

  if (customerSearchInput) customerSearchInput.addEventListener("input", filterServices);
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      customerSearchInput.value = "";
      filterServices();
    });
  }
  categoryChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      categoryChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeCategory = chip.getAttribute("data-category");
      filterServices();
    });
  });

  // --- 7. BOOKINGS MANAGEMENT & LIVE TRACKING ---
  const defaultBookings = [
    {
      id: "BK-1042",
      service: "Electrician - Fan Repair",
      provider: "Amit Sharma",
      rating: "4.8",
      status: "in-progress",
      date: "Today, 11:30 AM",
      price: "₹299",
      step: 3,
    },
  ];
  let bookingsList =
    JSON.parse(localStorage.getItem(STORAGE_BOOKINGS_KEY)) || defaultBookings;
  let activeBookingFilter = "all";

  function renderBookings() {
    const container = document.getElementById("bookingsListContainer");
    const pill = document.getElementById("bookingsCountPill");
    const statActive = document.getElementById("statActiveBookings");

    const activeCount = bookingsList.filter((b) => b.status === "in-progress").length;
    if (pill) pill.innerText = activeCount;
    if (statActive) statActive.innerText = activeCount;

    if (!container) return;
    const filtered = bookingsList.filter(
      (b) => activeBookingFilter === "all" || b.status === activeBookingFilter
    );

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-calendar-xmark"></i><h4>No bookings in this view</h4></div>`;
      return;
    }

    container.innerHTML = filtered
      .map(
        (b) => `
      <div class="booking-item-card">
        <div class="booking-header-row">
          <h3>${b.service}</h3>
          <span class="status-badge ${b.status}">${
          b.status === "in-progress" ? "In Progress" : "Completed"
        }</span>
        </div>
        <p class="provider-info-text"><i class="fa-solid fa-user-gear"></i> Assigned Provider: <strong>${
          b.provider
        }</strong> (${b.rating} ⭐)</p>
        <p class="booking-meta"><i class="fa-solid fa-calendar"></i> ${b.date} | <strong>${
          b.price
        }</strong> | ID: ${b.id}</p>
        <div class="tracking-progress-bar">
          <div class="step ${b.step >= 1 ? "completed" : ""}">1. Booked</div>
          <div class="step ${b.step >= 2 ? "completed" : ""}">2. Assigned</div>
          <div class="step ${b.step === 3 ? "active" : b.step > 3 ? "completed" : ""}">3. On the Way</div>
          <div class="step ${b.step >= 4 ? "completed" : ""}">4. Completed</div>
        </div>
        <div class="booking-action-buttons">
          <button class="btn outline-btn call-pro-btn" data-pro="${b.provider}">
            <i class="fa-solid fa-phone"></i> Call Provider
          </button>
          <button class="btn outline-btn chat-pro-btn" data-pro="${b.provider}">
            <i class="fa-solid fa-comments"></i> Live Chat
          </button>
        </div>
      </div>`
      )
      .join("");
  }

  renderBookings();

  document.querySelectorAll("#bookingFilterTabs .filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document
        .querySelectorAll("#bookingFilterTabs .filter-tab")
        .forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeBookingFilter = tab.getAttribute("data-status");
      renderBookings();
    });
  });

  // Booking Modal
  const customerBookingModal = document.getElementById("customerBookingModal");
  const closeCustModal = document.getElementById("closeCustModal");
  const modalServiceTitle = document.getElementById("modalServiceTitle");
  const modalServicePrice = document.getElementById("modalServicePrice");
  const customerBookingForm = document.getElementById("customerBookingForm");
  const custGpsBtn = document.getElementById("custGpsBtn");
  const custBookLocation = document.getElementById("custBookLocation");
  let selectedServiceName = "";
  let selectedServicePrice = "";

  document.querySelectorAll(".book-trigger-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".service-card-item");
      selectedServiceName = card.querySelector("h3").innerText;
      selectedServicePrice = card.getAttribute("data-price");
      modalServiceTitle.innerText = `Book ${selectedServiceName}`;
      modalServicePrice.innerText = `Estimated Charges: ${selectedServicePrice}`;
      customerBookingModal.classList.add("active");
    });
  });

  if (closeCustModal) {
    closeCustModal.addEventListener("click", () => customerBookingModal.classList.remove("active"));
  }

  if (custGpsBtn && custBookLocation) {
    custGpsBtn.addEventListener("click", () => {
      custBookLocation.value = "Fetching GPS...";
      navigator.geolocation?.getCurrentPosition(
        async (pos) => {
          try {
            const data = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
            custBookLocation.value = data.display_name || "Muzaffarpur, Bihar";
          } catch {
            custBookLocation.value = "Muzaffarpur, Bihar";
          }
        },
        () => {
          custBookLocation.value = "Muzaffarpur, Bihar";
        }
      );
    });
  }

  if (customerBookingForm) {
    customerBookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const newBooking = {
        id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
        service: `${selectedServiceName} - ${document
          .getElementById("custProblemDesc")
          .value.trim()
          .slice(0, 28)}`,
        provider: "Assigning Nearby Pro...",
        rating: "4.8",
        status: "in-progress",
        date: `${document.getElementById("custBookDate").value || "Today"}, ${
          document.getElementById("custBookSlot").value
        }`,
        price: selectedServicePrice,
        step: 1,
      };
      bookingsList.unshift(newBooking);
      localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(bookingsList));
      renderBookings();
      customerBookingModal.classList.remove("active");
      customerBookingForm.reset();
      showToast("Booking confirmed! Broadcasting to nearby providers.");
    });
  }

  // --- 8. LIVE CHAT & CALL HANDLERS ---
  const chatModal = document.getElementById("chatModal");
  const closeChatModal = document.getElementById("closeChatModal");
  const chatMessages = document.getElementById("chatMessages");
  const chatInputMsg = document.getElementById("chatInputMsg");
  const sendChatBtn = document.getElementById("sendChatBtn");
  const chatProviderName = document.getElementById("chatProviderName");

  document.addEventListener("click", (e) => {
    const callBtn = e.target.closest(".call-pro-btn");
    if (callBtn) {
      const pro = callBtn.getAttribute("data-pro");
      const modeText = appSettings.maskPhone ? "via ServSite Masked Relay" : "directly";
      showToast(`Connecting call to ${pro} ${modeText}...`);
    }
    const chatBtn = e.target.closest(".chat-pro-btn");
    if (chatBtn && chatModal) {
      if (chatProviderName) chatProviderName.innerText = chatBtn.getAttribute("data-pro");
      chatModal.classList.add("active");
    }
  });

  if (closeChatModal) {
    closeChatModal.addEventListener("click", () => chatModal.classList.remove("active"));
  }
  function sendChatMessage() {
    const txt = chatInputMsg?.value.trim();
    if (!txt) return;
    const userDiv = document.createElement("div");
    userDiv.className = "chat-msg user";
    userDiv.innerText = txt;
    chatMessages.appendChild(userDiv);
    chatInputMsg.value = "";
    chatMessages.scrollTop = chatMessages.scrollHeight;

    setTimeout(() => {
      const provDiv = document.createElement("div");
      provDiv.className = "chat-msg provider";
      provDiv.innerText = "Theek hai sir, main samajh gaya. Jaldi pahunch raha hoon.";
      chatMessages.appendChild(provDiv);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 900);
  }
  if (sendChatBtn) sendChatBtn.addEventListener("click", sendChatMessage);
  if (chatInputMsg) {
    chatInputMsg.addEventListener("keypress", (e) => {
      if (e.key === "Enter") sendChatMessage();
    });
  }

  // --- 9. SUPPORT TICKETS ---
  const supportForm = document.getElementById("supportForm");
  const supportTicketsList = document.getElementById("supportTicketsList");
  let tickets = JSON.parse(localStorage.getItem(STORAGE_TICKETS_KEY)) || [];

  function renderTickets() {
    if (!supportTicketsList) return;
    if (tickets.length === 0) {
      supportTicketsList.innerHTML = `<p class="muted-text">No support tickets raised yet.</p>`;
      return;
    }
    supportTicketsList.innerHTML = tickets
      .map(
        (t) => `
      <div class="ticket-card">
        <div class="ticket-top">
          <strong>${t.category} (${t.priority})</strong>
          <span style="color: var(--accent-secondary);">${t.id} • Open</span>
        </div>
        <p>${t.desc}</p>
      </div>`
      )
      .join("");
  }
  renderTickets();

  if (supportForm) {
    supportForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const ticket = {
        id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
        category: document.getElementById("supportCategory").value,
        priority: document.getElementById("supportPriority").value,
        desc: document.getElementById("supportDesc").value.trim(),
      };
      tickets.unshift(ticket);
      localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(tickets));
      renderTickets();
      supportForm.reset();
      showToast("Support ticket submitted! Our team will respond shortly.");
    });
  }

  // --- 10. COMPREHENSIVE SETTINGS ENGINE ---
  function applyVisualSettings() {
    document.body.setAttribute("data-theme", appSettings.theme || "ocean");
    document.body.classList.toggle("compact-sidebar", Boolean(appSettings.compactSidebar));
    document.body.classList.toggle("reduce-motion", Boolean(appSettings.reduceMotion));

    document.querySelectorAll(".setting-toggle").forEach((toggle) => {
      const key = toggle.getAttribute("data-key");
      toggle.checked = Boolean(appSettings[key]);
    });

    const langSel = document.getElementById("settingLanguage");
    const paySel = document.getElementById("settingPaymentMethod");
    if (langSel) langSel.value = appSettings.language || "en";
    if (paySel) paySel.value = appSettings.paymentMethod || "UPI";

    document.querySelectorAll("#accentSwatches .swatch").forEach((sw) => {
      sw.classList.toggle("active", sw.getAttribute("data-theme") === appSettings.theme);
    });
  }

  function saveSettings() {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(appSettings));
    applyVisualSettings();
  }

  applyVisualSettings();

  // Settings Tab Switcher
  document.querySelectorAll("#settingsTabs .settings-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document
        .querySelectorAll("#settingsTabs .settings-tab")
        .forEach((t) => t.classList.remove("active"));
      document
        .querySelectorAll(".settings-panel")
        .forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.getAttribute("data-stab"))?.classList.add("active");
    });
  });

  // Toggles
  document.querySelectorAll(".setting-toggle").forEach((toggle) => {
    toggle.addEventListener("change", () => {
      const key = toggle.getAttribute("data-key");
      appSettings[key] = toggle.checked;
      saveSettings();
      showToast("Setting updated.");
    });
  });

  // Selects & Theme Swatches
  document.getElementById("settingLanguage")?.addEventListener("change", (e) => {
    appSettings.language = e.target.value;
    saveSettings();
    showToast("Language preference saved.");
  });
  document.getElementById("settingPaymentMethod")?.addEventListener("change", (e) => {
    appSettings.paymentMethod = e.target.value;
    saveSettings();
    showToast(`Default payment set to ${appSettings.paymentMethod}.`);
  });
  document.querySelectorAll("#accentSwatches .swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      appSettings.theme = sw.getAttribute("data-theme");
      saveSettings();
      showToast("Theme accent updated!");
    });
  });

  // Change Password
  document.getElementById("changePasswordForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const newP = document.getElementById("newPass").value;
    const confP = document.getElementById("confirmPass").value;
    if (newP !== confP) {
      showToast("New passwords do not match!", "error");
      return;
    }
    if (currentUser) {
      currentUser.password = newP;
      persistCurrentUser();
    }
    e.target.reset();
    showToast("Password updated securely!");
  });

  // Sign out other devices
  document.getElementById("signOutAllBtn")?.addEventListener("click", () => {
    showToast("All other active sessions have been signed out.");
  });

  // Reset Settings
  document.getElementById("resetSettingsBtn")?.addEventListener("click", () => {
    appSettings = { ...DEFAULT_SETTINGS };
    saveSettings();
    showToast("All settings reset to default.");
  });

  // Export Data JSON
  document.getElementById("exportDataBtn")?.addEventListener("click", () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: currentUser,
      settings: appSettings,
      bookings: bookingsList,
      tickets,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "servsite-customer-data.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Your data has been exported!");
  });

  // Clear Cache
  document.getElementById("clearCacheBtn")?.addEventListener("click", () => {
    if (customerSearchInput) customerSearchInput.value = "";
    filterServices();
    showToast("Local search & UI cache cleared.");
  });

  // Delete Account
  document.getElementById("deleteAccountBtn")?.addEventListener("click", () => {
    if (
      confirm(
        "Are you sure you want to permanently delete your customer account and local bookings?"
      )
    ) {
      if (currentUser) {
        let users = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY)) || [];
        users = users.filter((u) => u.email !== currentUser.email);
        localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
      }
      localStorage.removeItem(STORAGE_USER_KEY);
      localStorage.removeItem(STORAGE_BOOKINGS_KEY);
      localStorage.removeItem(STORAGE_TICKETS_KEY);
      showToast("Account deleted.", "error");
      setTimeout(() => location.reload(), 1000);
    }
  });
});
