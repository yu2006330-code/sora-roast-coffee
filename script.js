document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = navMenu.querySelectorAll("a");

  const bookingForm = document.getElementById("bookingForm");
  const submitBtn = document.getElementById("submitBtn");
  const submitLabel = submitBtn.querySelector(".btn-label");
  const bookingDateInput = document.getElementById("bookingDate");

  const successModal = document.getElementById("successModal");
  const modalMessage = document.getElementById("modalMessage");
  const modalRefCode = document.getElementById("modalRefCode");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const dailyBeanName = document.getElementById("dailyBeanName");
  const dailyBeanNotes = document.getElementById("dailyBeanNotes");

  const STORAGE_KEYS = {
    bookings: "soraRoastBookings",
    settings: "soraRoastSettings",
  };

  // 套用後台設定的「今日手沖推薦」
  const applyStoreSettings = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.settings);
      if (!raw) return;
      const settings = JSON.parse(raw);
      if (settings.beanName && dailyBeanName) {
        dailyBeanName.textContent = settings.beanName;
      }
      if (settings.beanNotes && dailyBeanNotes) {
        dailyBeanNotes.textContent = settings.beanNotes;
      }
    } catch {
      // 忽略瀏覽器儲存空間限制或格式錯誤
    }
  };
  applyStoreSettings();

  // 設定日期最小值為今天
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  bookingDateInput.min = `${yyyy}-${mm}-${dd}`;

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

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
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

  // 即時修正錯誤提示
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

  // 彈窗開啟與關閉
  const generateRefCode = (date) => {
    const refDate = date ? date.replace(/-/g, "") : `${yyyy}${mm}${dd}`;
    const existing = loadBookings();
    const nextSeq = String(existing.length + 1).padStart(2, "0");
    return `#SR-${refDate}-${nextSeq}`;
  };

  const loadBookings = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.bookings);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveBooking = (record) => {
    try {
      const list = loadBookings();
      list.unshift(record);
      localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(list));
    } catch {
      // 忽略瀏覽器儲存空間限制
    }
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

    // 模擬送出狀態，防止重複點擊
    submitBtn.disabled = true;
    submitLabel.textContent = "送出中…";

    window.setTimeout(() => {
      saveBooking(payload);
      submitBtn.disabled = false;
      submitLabel.textContent = "送出預約申請";
      openModal(payload);
    }, 500);
  });
});
