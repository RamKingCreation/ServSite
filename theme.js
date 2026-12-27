/* ==========================================================================
   SERVSITE — UNIFIED THEME CONTROLLER (Dark / Light / Device Default)
   Persists user preference in localStorage and reacts to OS theme changes.
   ========================================================================== */
(function () {
  const STORAGE_KEY = "servsite-theme";
  const VALID_MODES = ["system", "dark", "light"];
  const mediaQuery = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: light)")
    : null;

  const ICONS = {
    system: "fa-solid fa-desktop",
    dark: "fa-solid fa-moon",
    light: "fa-solid fa-sun",
  };

  function getStoredMode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return VALID_MODES.includes(saved) ? saved : "system";
    } catch {
      return "system";
    }
  }

  function resolveTheme(mode) {
    if (mode === "dark" || mode === "light") return mode;
    return mediaQuery && mediaQuery.matches ? "light" : "dark";
  }

  function applyTheme(mode) {
    const safeMode = VALID_MODES.includes(mode) ? mode : "system";
    const resolved = resolveTheme(safeMode);
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.setAttribute("data-theme-mode", safeMode);

    // Update all theme switchers on the page
    document.querySelectorAll("[data-theme-switcher]").forEach((switcher) => {
      const triggerIcon = switcher.querySelector(".theme-trigger-icon");
      if (triggerIcon) {
        triggerIcon.className = "theme-trigger-icon " + ICONS[safeMode];
      }
      switcher.querySelectorAll("[data-set-theme]").forEach((btn) => {
        const isActive = btn.getAttribute("data-set-theme") === safeMode;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });
    });
  }

  function setMode(mode) {
    const safeMode = VALID_MODES.includes(mode) ? mode : "system";
    try {
      localStorage.setItem(STORAGE_KEY, safeMode);
    } catch {
      /* ignore storage errors */
    }
    applyTheme(safeMode);
  }

  function closeAllMenus(except) {
    document.querySelectorAll("[data-theme-switcher].open").forEach((el) => {
      if (el !== except) {
        el.classList.remove("open");
        const btn = el.querySelector(".theme-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  function initSwitchers() {
    document.querySelectorAll("[data-theme-switcher]").forEach((switcher) => {
      const trigger = switcher.querySelector(".theme-trigger");
      if (trigger) {
        trigger.addEventListener("click", (e) => {
          e.stopPropagation();
          const willOpen = !switcher.classList.contains("open");
          closeAllMenus(switcher);
          switcher.classList.toggle("open", willOpen);
          trigger.setAttribute("aria-expanded", String(willOpen));
        });
      }

      switcher.querySelectorAll("[data-set-theme]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const mode = btn.getAttribute("data-set-theme");
          setMode(mode);
          closeAllMenus();
        });
      });
    });

    document.addEventListener("click", () => closeAllMenus());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllMenus();
    });

    applyTheme(getStoredMode());
  }

  // React to OS theme changes when in "system" mode
  if (mediaQuery) {
    const handleOsChange = () => {
      if (getStoredMode() === "system") {
        applyTheme("system");
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleOsChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleOsChange);
    }
  }

  // Sync theme across tabs
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      applyTheme(getStoredMode());
    }
  });

  // Expose helper API
  window.ServSiteTheme = {
    getMode: getStoredMode,
    setMode: setMode,
    apply: applyTheme,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSwitchers);
  } else {
    initSwitchers();
  }
})();
