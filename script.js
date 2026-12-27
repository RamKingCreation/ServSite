const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");
const searchContainer = document.getElementById("searchContainer");
const mobileSearch = document.getElementById("mobileSearch");
const searchInput = document.getElementById("searchInput");

// ==============================
// 1. HAMBURGER & MOBILE SEARCH
// ==============================
if (hamburger && navLinks) {
  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    navLinks.classList.toggle("active");
    if (navLinks.classList.contains("active") && searchContainer) {
      searchContainer.classList.remove("search-active");
    }
  });
}

document.querySelectorAll(".nav-links a").forEach((item) => {
  item.addEventListener("click", () => {
    if (hamburger && navLinks) {
      hamburger.classList.remove("active");
      navLinks.classList.remove("active");
    }
  });
});

if (mobileSearch && searchContainer) {
  mobileSearch.addEventListener("click", (e) => {
    e.stopPropagation();
    searchContainer.classList.toggle("search-active");
    if (searchContainer.classList.contains("search-active")) {
      if (hamburger) hamburger.classList.remove("active");
      if (navLinks) navLinks.classList.remove("active");
      if (searchInput) setTimeout(() => searchInput.focus(), 100);
    }
  });
}

document.addEventListener("click", (e) => {
  if (
    searchContainer &&
    !searchContainer.contains(e.target) &&
    e.target !== mobileSearch
  ) {
    searchContainer.classList.remove("search-active");
  }
});

// ==============================
// 2. NAVBAR SCROLL FX
// ==============================
const navbar = document.querySelector(".navbar");
if (navbar) {
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 50);
  });
}

// ==============================
// 3. SCROLL REVEAL ENGINE (HOME + MEMBER PAGE)
// ==============================
const revealElements = document.querySelectorAll(
  ".service-card, .work-card, .stat-card, .team-member, .feature-item, .reveal-section",
);

const revealOnScroll = () => {
  const windowHeight = window.innerHeight;
  revealElements.forEach((element) => {
    const elementTop = element.getBoundingClientRect().top;
    if (elementTop < windowHeight - 80) {
      element.classList.add("show");
    }
  });
};

window.addEventListener("scroll", revealOnScroll);
window.addEventListener("load", () => {
  document.body.classList.add("loaded");
  revealOnScroll();
});

// ==============================
// 4. MEMBER PAGE: SKILL & SECTION SEARCH HIGHLIGHT
// ==============================
const skillChips = document.querySelectorAll(".skill-chip");
if (searchInput && skillChips.length > 0) {
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();
    skillChips.forEach((chip) => {
      const text = chip.innerText.toLowerCase();
      if (query === "") {
        chip.style.opacity = "1";
        chip.style.transform = "scale(1)";
        chip.style.borderColor = "rgba(255, 255, 255, 0.1)";
      } else if (text.includes(query)) {
        chip.style.opacity = "1";
        chip.style.transform = "scale(1.06)";
        chip.style.borderColor = "#67f7d4";
      } else {
        chip.style.opacity = "0.3";
        chip.style.transform = "scale(0.96)";
        chip.style.borderColor = "rgba(255, 255, 255, 0.05)";
      }
    });
  });
}

// ==============================
// 5. HOME PAGE SPECIFIC LOGIC (SAFE GUARDED)
// ==============================
const counters = document.querySelectorAll(".counter");
if (counters.length > 0) {
  const speed = 120;
  counters.forEach((counter) => {
    const animateCounter = () => {
      const target = +counter.getAttribute("data-target");
      const current = +counter.innerText;
      const increment = Math.ceil(target / speed);
      if (current < target) {
        counter.innerText = current + increment;
        setTimeout(animateCounter, 20);
      } else {
        counter.innerText = target + "+";
      }
    };
    animateCounter();
  });
}

const serviceCards = document.querySelectorAll(".service-card");
const serviceList = document.getElementById("serviceList");
const searchStatus = document.getElementById("searchStatus");
const bookingModal = document.getElementById("bookingModal");
const bookingTitle = document.getElementById("bookingTitle");
const closeModal = document.getElementById("closeModal");

if (serviceCards.length > 0 && serviceList) {
  const serviceKeywords = {
    doctor: [
      "clinic",
      "medical",
      "health",
      "treatment",
      "checkup",
      "hospital",
      "physician",
      "illness",
      "fever",
    ],
    plumber: [
      "pipe",
      "leak",
      "water",
      "drain",
      "tap",
      "bathroom",
      "toilet",
      "plumbing",
    ],
    beautypalour: [
      "makeup",
      "make-up",
      "beauty",
      "parlour",
      "salon",
      "bridal",
      "artist",
    ],
    electrician: [
      "wire",
      "light",
      "fan",
      "short circuit",
      "board",
      "power",
      "current",
      "ac repair",
    ],
    tutor: [
      "teacher",
      "study",
      "class",
      "tuition",
      "coaching",
      "education",
      "home tuition",
      "online class",
    ],
    cleaner: [
      "house keeping",
      "dusting",
      "washing",
      "broom",
      "maid",
      "sofa dry cleaning",
      "deep cleaning",
    ],
    machanic: [
      "bike",
      "car",
      "engine",
      "puncture",
      "repairing",
      "garage",
      "automotive",
    ],
    automobile: [
      "cab",
      "taxi",
      "rent",
      "travel",
      "ride",
      "booking",
      "car hire",
      "tourist bus",
    ],
  };

  function showServices(filter = "") {
    serviceList.innerHTML = "";
    let foundCount = 0;
    const cleanFilter = filter.toLowerCase().trim();

    serviceCards.forEach((card) => {
      const service = card.dataset.service
        ? card.dataset.service.toLowerCase()
        : "";
      const title = card.querySelector("h3")
        ? card.querySelector("h3").innerText.toLowerCase()
        : "";
      const desc = card.querySelector("p")
        ? card.querySelector("p").innerText.toLowerCase()
        : "";
      const keywords = serviceKeywords[service] || [];

      const isMatch =
        service.includes(cleanFilter) ||
        title.includes(cleanFilter) ||
        desc.includes(cleanFilter) ||
        keywords.some((kw) => kw.includes(cleanFilter));

      if (isMatch) {
        foundCount++;
        card.classList.remove("hide");
        if (cleanFilter !== "") {
          const item = document.createElement("div");
          item.classList.add("service-item");
          item.innerText = card.querySelector("h3")
            ? card.querySelector("h3").innerText
            : service;
          item.addEventListener("click", () => {
            card.scrollIntoView({ behavior: "smooth", block: "center" });
            if (bookingModal && bookingTitle) {
              bookingTitle.innerText = `Book ${item.innerText}`;
              bookingModal.classList.add("active");
            }
          });
          serviceList.appendChild(item);
        }
      } else {
        cleanFilter !== ""
          ? card.classList.add("hide")
          : card.classList.remove("hide");
      }
    });

    if (searchStatus) {
      if (cleanFilter === "") {
        searchStatus.innerText = "Showing all services";
      } else if (foundCount > 0) {
        searchStatus.innerText = `Search results for "${filter}" (${foundCount} found)`;
      } else {
        searchStatus.innerText = "No matching services found";
      }
    }
  }

  showServices("");
  // update on 10-12-2026
  const urlQuery =
    new URLSearchParams(window.location.search).get("search") || "";
  if (urlQuery && searchInput) {
    searchInput.value = urlQuery;
  }
  showServices(urlQuery);
  if (searchInput) {
    searchInput.addEventListener("input", () =>
      showServices(searchInput.value),
    );
  }
}

if (serviceCards.length > 0 && bookingModal) {
  serviceCards.forEach((card) => {
    card.addEventListener("click", () => {
      const serviceName = card.querySelector("h3")
        ? card.querySelector("h3").innerText
        : "Service";
      if (bookingTitle) bookingTitle.innerText = `Book ${serviceName}`;
      bookingModal.classList.add("active");
    });
  });
}

if (closeModal && bookingModal) {
  closeModal.addEventListener("click", () =>
    bookingModal.classList.remove("active"),
  );
}

window.addEventListener("click", (e) => {
  if (bookingModal && e.target === bookingModal) {
    bookingModal.classList.remove("active");
  }
});

const gpsBtn = document.getElementById("gpsBtn");
const userLocation = document.getElementById("userLocation");
const bookingForm = document.getElementById("bookingForm");

if (gpsBtn && userLocation) {
  gpsBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    gpsBtn.classList.add("loading");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`,
          );
          const data = await res.json();
          userLocation.value =
            data.display_name ||
            `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        } catch {
          userLocation.value = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        } finally {
          gpsBtn.classList.remove("loading");
        }
      },
      () => {
        gpsBtn.classList.remove("loading");
        alert("Location permission denied.");
      },
    );
  });
}

// booking alert
if (bookingForm) {
  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = bookingTitle ? bookingTitle.innerText : "Service";
    alert(`${title} confirmed! Hum jaldi aapse contact karenge.`);
    bookingForm.reset();
    if (bookingModal) bookingModal.classList.remove("active");
  });
}
