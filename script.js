(() => {
  const STORAGE_KEYS = {
    bookings: "soraRoastBookings",
    settings: "soraRoastSettings",
    session: "soraRoastAdminDemoSession",
  };

  const DEFAULT_SETTINGS = {
    beanName: "衣索比亞 水洗耶加雪菲",
    beanNotes: "白花香・佛手柑・柔和蜂蜜尾韻",
  };

  const formatDate = (dateObj) => {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const getOffsetDate = (days = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return formatDate(d);
  };

  const getSeedBookings = () => {
    const today = getOffsetDate(0);
    const tomorrow = getOffsetDate(1);
    const dayAfter = getOffsetDate(2);
    const stamp = today.replace(/-/g, "");
    return [
      {
        id: "seed-1",
        refCode: `#SR-${stamp}-01`,
        name: "陳思羽",
        email: "siyu.chen@campus.edu.tw",
        date: today,
        time: "13:00",
        count: "2 位",
        note: "希望靠窗插座位，預留兩份焙茶司康",
        status: "confirmed",
        createdAt: new Date().toISOString(),
      },
      {
        id: "seed-2",
        refCode: `#SR-${stamp}-02`,
        name: "林柏宇",
        email: "boyu.lin@campus.edu.tw",
        date: today,
        time: "15:30",
        count: "1 位",
        note: "攜帶筆電趕專題報告",
        status: "pending",
        createdAt: new Date().toISOString(),
      },
      {
        id: "seed-3",
        refCode: `#SR-${tomorrow.replace(/-/g, "")}-03`,
        name: "張語桐",
        email: "yutong.chang@campus.edu.tw",
        date: tomorrow,
        time: "10:00",
        count: "3 位",
        note: "小組討論，需要較大木桌",
        status: "pending",
        createdAt: new Date().toISOString(),
      },
      {
        id: "seed-4",
        refCode: `#SR-${dayAfter.replace(/-/g, "")}-04`,
        name: "黃子軒",
        email: "zixuan.huang@campus.edu.tw",
        date: dayAfter,
        time: "18:00",
        count: "2 位",
        note: "內用巴斯克乳酪蛋糕",
        status: "completed",
        createdAt: new Date().toISOString(),
      },
    ];
  };

  const getBookings = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.bookings);
      if (raw === null) {
        const seed = getSeedBookings();
        localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return getSeedBookings();
    }
  };

  const saveBookings = (list) => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(list));
    } catch {
      // 忽略瀏覽器儲存空間限制
    }
    window.dispatchEvent(new CustomEvent("sora:bookings-changed"));
  };

  const getSettings = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.settings);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      return {
        beanName: parsed.beanName || DEFAULT_SETTINGS.beanName,
        beanNotes: parsed.beanNotes || DEFAULT_SETTINGS.beanNotes,
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  };

  const saveSettings = (settings) => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // 忽略瀏覽器儲存空間限制
    }
    window.dispatchEvent(new CustomEvent("sora:settings-changed"));
  };

  window.SoraPlatform = {
    STORAGE_KEYS,
    DEFAULT_SETTINGS,
    getOffsetDate,
    getSeedBookings,
    getBookings,
    saveBookings,
    getSettings,
    saveSettings,
    switchView: () => {},
  };
})();

document.addEventListener("DOMContentLoaded", () => {
  const store = window.SoraPlatform;

  const header = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navStoreLinks = document.getElementById("navStoreLinks");
  const brandHomeLink = document.getElementById("brandHomeLink");

  const switchStoreBtn = document.getElementById("switchStoreBtn");
  const switchAdminBtn = document.getElementById("switchAdminBtn");
  const navPendingBadge = document.getElementById("navPendingBadge");
  const footerAdminLink = document.getElementById("footerAdminLink");

  const storefrontView = document.getElementById("storefrontView");
  const siteFooter = document.getElementById("siteFooter");
  const adminView = document.getElementById("adminView");

  const bookingForm = document.getElementById("bookingForm");
  const submitBtn = document.getElementById("submitBtn");
  const submitLabel = submitBtn.querySelector(".btn-label");
  const bookingDateInput = document.getElementById("bookingDate");

  const successModal = document.getElementById("successModal");
  const modalMessage = document.getElementById("modalMessage");
  const modalRefCode = document.getElementById("modalRefCode");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalGoAdminBtn = document.getElementById("modalGoAdminBtn");

  const dailyBeanName = document.getElementById("dailyBeanName");
  const dailyBeanNotes = document.getElementById("dailyBeanNotes");

  const todayStr = store.getOffsetDate(0);
  bookingDateInput.min = todayStr;

  // 捲動時切換導覽列背景陰影
  const updateHeaderStyle = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  updateHeaderStyle();
  window.addEventListener("scroll", updateHeaderStyle, { passive: true });

  // 手機版漢堡選單開合
  const setMenuOpen = (isOpen) => {
    navMenu.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  document.addEventListener("click", (event) => {
    if (
      navMenu.classList.contains("is-open") &&
      !navMenu.contains(event.target) &&
      !navToggle.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  // 即時更新頂部「待確認預約」紅點徽章
  const updatePendingBadge = () => {
    const pendingCount = store.getBookings().filter((b) => b.status === "pending").length;
    navPendingBadge.textContent = String(pendingCount);
    navPendingBadge.hidden = pendingCount === 0;
  };
  updatePendingBadge();
  window.addEventListener("sora:bookings-changed", updatePendingBadge);

  // 即時同步前台「今日手沖推薦」卡片
  const applyStoreSettings = () => {
    const settings = store.getSettings();
    dailyBeanName.textContent = settings.beanName;
    dailyBeanNotes.textContent = settings.beanNotes;
  };
  applyStoreSettings();
  window.addEventListener("sora:settings-changed", applyStoreSettings);

  // 前台／後台視圖切換
  let currentView = "storefront";

  const switchView = (view, options = { updateHash: true, scrollTo: null }) => {
    const isAdmin = view === "admin";
    currentView = isAdmin ? "admin" : "storefront";

    storefrontView.hidden = isAdmin;
    siteFooter.hidden = isAdmin;
    adminView.hidden = !isAdmin;
    navStoreLinks.hidden = isAdmin;

    switchStoreBtn.classList.toggle("is-active", !isAdmin);
    switchAdminBtn.classList.toggle("is-active", isAdmin);

    if (options.updateHash !== false) {
      const targetHash = isAdmin ? "#admin" : options.scrollTo ? `#${options.scrollTo}` : "#top";
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, "", targetHash);
      }
    }

    setMenuOpen(false);

    if (!isAdmin && options.scrollTo) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(options.scrollTo);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    window.dispatchEvent(new CustomEvent("sora:view-changed", { detail: { view: currentView } }));
  };

  store.switchView = switchView;

  switchStoreBtn.addEventListener("click", () => switchView("storefront"));
  switchAdminBtn.addEventListener("click", () => switchView("admin"));
  footerAdminLink.addEventListener("click", (event) => {
    event.preventDefault();
    switchView("admin");
  });

  brandHomeLink.addEventListener("click", (event) => {
    event.preventDefault();
    switchView("storefront", { updateHash: true, scrollTo: null });
  });

  // 前台區塊錨點點擊
  document.querySelectorAll("[data-section]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const targetSection = link.dataset.section;
      switchView("storefront", { updateHash: true, scrollTo: targetSection });
    });
  });

  // 支援網址 hash 直接進入後台（例如 index.html#admin）
  const syncFromHash = () => {
    if (window.location.hash === "#admin") {
      switchView("admin", { updateHash: false });
    } else {
      const section = window.location.hash.replace("#", "");
      const validSections = ["hero", "features", "contact"];
      switchView("storefront", {
        updateHash: false,
        scrollTo: validSections.includes(section) ? section : null,
      });
    }
  };
  window.addEventListener("hashchange", syncFromHash);
  if (window.location.hash === "#admin") {
    switchView("admin", { updateHash: false });
  }

  // 表單欄位驗證規則
  const fields = [
    {
      id: "guestName",
      errorId: "guestNameError",
      validate: (value) =>
        value.trim().length > 0 ? "" : "請輸入您的姓名，方便我們為您保留座位。",
    },
    {
      id: "guestEmail",
      errorId: "guestEmailError",
      validate: (value) => {
        const trimmed = value.trim();
        if (!trimmed) return "請輸入您的電子信箱。";
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailPattern.test(trimmed) ? "" : "請輸入正確的電子信箱格式。";
      },
    },
    {
      id: "bookingDate",
      errorId: "bookingDateError",
      validate: (value) => (value ? "" : "請選擇預約日期。"),
    },
    {
      id: "bookingTime",
      errorId: "bookingTimeError",
      validate: (value) => (value ? "" : "請選擇預約時段。"),
    },
    {
      id: "guestCount",
      errorId: "guestCountError",
      validate: (value) => (value ? "" : "請選擇預約人數。"),
    },
  ];

  const showFieldError = (fieldEl, errorEl, message) => {
    const group = fieldEl.closest(".form-group");
    errorEl.textContent = message;
    if (message) {
      group.classList.add("has-error");
      fieldEl.setAttribute("aria-invalid", "true");
    } else {
      group.classList.remove("has-error");
      fieldEl.removeAttribute("aria-invalid");
    }
  };

  fields.forEach(({ id, errorId, validate }) => {
    const fieldEl = document.getElementById(id);
    const errorEl = document.getElementById(errorId);
    const eventName = fieldEl.tagName === "SELECT" ? "change" : "input";

    fieldEl.addEventListener(eventName, () => {
      if (fieldEl.closest(".form-group").classList.contains("has-error")) {
        showFieldError(fieldEl, errorEl, validate(fieldEl.value));
      }
    });
  });

  // 前台成功彈窗
  const generateRefCode = (date) => {
    const refDate = date ? date.replace(/-/g, "") : todayStr.replace(/-/g, "");
    const nextSeq = String(store.getBookings().length + 1).padStart(2, "0");
    return `#SR-${refDate}-${nextSeq}`;
  };

  const openModal = ({ name, email, date, time, count, refCode }) => {
    modalMessage.textContent =
      `親愛的 ${name}，我們已收到您於 ${date} ${time}（${count}）的座位預約，確認信將寄送至 ${email}，如有變動歡迎來電聯繫。`;
    modalRefCode.textContent = refCode;

    successModal.classList.add("is-open");
    successModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  };

  const closeModal = () => {
    if (!successModal.classList.contains("is-open")) return;
    successModal.classList.remove("is-open");
    successModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    bookingForm.reset();
    fields.forEach(({ id, errorId }) => {
      showFieldError(
        document.getElementById(id),
        document.getElementById(errorId),
        ""
      );
    });
  };

  modalCloseBtn.addEventListener("click", closeModal);
  modalGoAdminBtn.addEventListener("click", () => {
    closeModal();
    switchView("admin");
  });

  successModal.addEventListener("click", (event) => {
    if (event.target === successModal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (successModal.classList.contains("is-open")) {
        closeModal();
      } else if (navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    }
  });

  // 表單送出處理
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    let firstInvalidEl = null;

    fields.forEach(({ id, errorId, validate }) => {
      const fieldEl = document.getElementById(id);
      const errorEl = document.getElementById(errorId);
      const message = validate(fieldEl.value);
      showFieldError(fieldEl, errorEl, message);
      if (message && !firstInvalidEl) {
        firstInvalidEl = fieldEl;
      }
    });

    if (firstInvalidEl) {
      firstInvalidEl.focus();
      return;
    }

    const dateVal = bookingDateInput.value;
    const refCode = generateRefCode(dateVal);

    const payload = {
      id: `bk-${Date.now()}`,
      refCode,
      name: document.getElementById("guestName").value.trim(),
      email: document.getElementById("guestEmail").value.trim(),
      date: dateVal,
      time: document.getElementById("bookingTime").value,
      count: document.getElementById("guestCount").value,
      note: document.getElementById("guestNote").value.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    submitBtn.disabled = true;
    submitLabel.textContent = "送出中…";

    window.setTimeout(() => {
      const list = store.getBookings();
      list.unshift(payload);
      store.saveBookings(list);

      submitBtn.disabled = false;
      submitLabel.textContent = "送出預約申請";
      openModal(payload);
    }, 450);
  });
});
