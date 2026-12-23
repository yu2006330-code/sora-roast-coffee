document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEYS = {
    bookings: "soraRoastBookings",
    settings: "soraRoastSettings",
    session: "soraRoastAdminDemoSession",
  };

  const STATUS_LABEL = {
    pending: "待確認",
    confirmed: "已確認",
    completed: "已完成",
    cancelled: "已取消",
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

  const getOffsetDate = (days) => {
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

  // DOM 參照
  const loginScreen = document.getElementById("loginScreen");
  const loginForm = document.getElementById("loginForm");
  const loginError = document.getElementById("loginError");
  const adminShell = document.getElementById("adminShell");
  const logoutBtn = document.getElementById("logoutBtn");

  const sidebar = document.getElementById("sidebar");
  const sidebarOverlay = document.getElementById("sidebarOverlay");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const sideBtns = document.querySelectorAll(".side-btn[data-tab]");
  const pageTitle = document.getElementById("pageTitle");
  const todayLabel = document.getElementById("todayLabel");
  const bookingActions = document.getElementById("bookingActions");

  const tabBookings = document.getElementById("tabBookings");
  const tabSettings = document.getElementById("tabSettings");

  const statTotal = document.getElementById("statTotal");
  const statPending = document.getElementById("statPending");
  const statConfirmed = document.getElementById("statConfirmed");
  const statGuests = document.getElementById("statGuests");

  const filterPills = document.getElementById("filterPills");
  const searchInput = document.getElementById("searchInput");
  const bookingTableBody = document.getElementById("bookingTableBody");
  const emptyState = document.getElementById("emptyState");
  const resetDemoBtn = document.getElementById("resetDemoBtn");
  const exportCsvBtn = document.getElementById("exportCsvBtn");

  const addModal = document.getElementById("addModal");
  const openAddModalBtn = document.getElementById("openAddModalBtn");
  const closeAddModalBtn = document.getElementById("closeAddModalBtn");
  const cancelAddModalBtn = document.getElementById("cancelAddModalBtn");
  const addBookingForm = document.getElementById("addBookingForm");
  const newDateInput = document.getElementById("newDate");

  const settingsForm = document.getElementById("settingsForm");
  const settingBeanName = document.getElementById("settingBeanName");
  const settingBeanNotes = document.getElementById("settingBeanNotes");
  const previewBeanName = document.getElementById("previewBeanName");
  const previewBeanNotes = document.getElementById("previewBeanNotes");

  const toast = document.getElementById("toast");

  let currentFilter = "all";
  let toastTimer = null;

  todayLabel.textContent = `今天日期：${getOffsetDate(0)}`;
  newDateInput.value = getOffsetDate(0);
  newDateInput.min = getOffsetDate(0);

  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-show"), 2600);
  };

  // 資料存取
  const getBookings = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.bookings);
      if (!raw) {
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
      // 忽略空間限制
    }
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
      // 忽略空間限制
    }
  };

  // 解析人數數字
  const parseGuestCount = (countStr) => {
    const match = String(countStr || "").match(/\d+/);
    return match ? Number(match[0]) : 1;
  };

  // 渲染 KPI 與表格
  const renderBookings = () => {
    const all = getBookings();
    const pendingCount = all.filter((b) => b.status === "pending").length;
    const confirmedCount = all.filter((b) => b.status === "confirmed").length;
    const activeGuests = all
      .filter((b) => b.status === "pending" || b.status === "confirmed")
      .reduce((sum, b) => sum + parseGuestCount(b.count), 0);

    statTotal.textContent = all.length;
    statPending.textContent = pendingCount;
    statConfirmed.textContent = confirmedCount;
    statGuests.textContent = activeGuests;

    const keyword = searchInput.value.trim().toLowerCase();
    const filtered = all.filter((b) => {
      const statusOk = currentFilter === "all" || b.status === currentFilter;
      const text = `${b.refCode} ${b.name} ${b.email} ${b.note || ""}`.toLowerCase();
      const searchOk = !keyword || text.includes(keyword);
      return statusOk && searchOk;
    });

    bookingTableBody.innerHTML = "";
    emptyState.hidden = filtered.length > 0;

    filtered.forEach((item) => {
      const tr = document.createElement("tr");

      // 預約編號
      const tdRef = document.createElement("td");
      const refSpan = document.createElement("span");
      refSpan.className = "ref-code";
      refSpan.textContent = item.refCode || "-";
      tdRef.appendChild(refSpan);

      // 顧客資訊
      const tdCustomer = document.createElement("td");
      const nameEl = document.createElement("span");
      nameEl.className = "customer-name";
      nameEl.textContent = item.name;
      const emailEl = document.createElement("span");
      emailEl.className = "customer-email";
      emailEl.textContent = item.email;
      tdCustomer.append(nameEl, emailEl);

      // 日期時段
      const tdTime = document.createElement("td");
      tdTime.textContent = `${item.date} ${item.time}`;

      // 人數
      const tdCount = document.createElement("td");
      tdCount.textContent = item.count;

      // 備註
      const tdNote = document.createElement("td");
      tdNote.className = "note-cell";
      tdNote.textContent = item.note || "—";

      // 狀態徽章
      const tdStatus = document.createElement("td");
      const badge = document.createElement("span");
      const safeStatus = STATUS_LABEL[item.status] ? item.status : "pending";
      badge.className = `status-badge status-${safeStatus}`;
      badge.textContent = STATUS_LABEL[safeStatus];
      tdStatus.appendChild(badge);

      // 操作
      const tdAction = document.createElement("td");
      const actionWrap = document.createElement("div");
      actionWrap.className = "action-cell";

      const select = document.createElement("select");
      select.className = "status-select";
      select.setAttribute("aria-label", `更改 ${item.name} 的預約狀態`);
      Object.entries(STATUS_LABEL).forEach(([val, label]) => {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = label;
        opt.selected = val === safeStatus;
        select.appendChild(opt);
      });
      select.addEventListener("change", () => {
        const updated = getBookings().map((row) =>
          row.id === item.id ? { ...row, status: select.value } : row
        );
        saveBookings(updated);
        renderBookings();
        showToast(`已將 ${item.name} 的預約標記為「${STATUS_LABEL[select.value]}」`);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-delete";
      delBtn.textContent = "刪除";
      delBtn.addEventListener("click", () => {
        if (!window.confirm(`確定要刪除「${item.name}」的預約紀錄嗎？`)) return;
        const next = getBookings().filter((row) => row.id !== item.id);
        saveBookings(next);
        renderBookings();
        showToast("已刪除該筆預約紀錄");
      });

      actionWrap.append(select, delBtn);
      tdAction.appendChild(actionWrap);

      tr.append(tdRef, tdCustomer, tdTime, tdCount, tdNote, tdStatus, tdAction);
      bookingTableBody.appendChild(tr);
    });
  };

  // 設定頁同步
  const loadSettingsUI = () => {
    const settings = getSettings();
    settingBeanName.value = settings.beanName;
    settingBeanNotes.value = settings.beanNotes;
    previewBeanName.textContent = settings.beanName;
    previewBeanNotes.textContent = settings.beanNotes;
  };

  settingBeanName.addEventListener("input", () => {
    previewBeanName.textContent = settingBeanName.value || DEFAULT_SETTINGS.beanName;
  });

  settingBeanNotes.addEventListener("input", () => {
    previewBeanNotes.textContent = settingBeanNotes.value || DEFAULT_SETTINGS.beanNotes;
  });

  settingsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const beanName = settingBeanName.value.trim();
    const beanNotes = settingBeanNotes.value.trim();
    if (!beanName || !beanNotes) return;
    saveSettings({ beanName, beanNotes });
    showToast("已儲存！前台「今日手沖推薦」已同步更新");
  });

  // 篩選與搜尋
  filterPills.addEventListener("click", (event) => {
    const btn = event.target.closest(".pill");
    if (!btn) return;
    currentFilter = btn.dataset.status;
    filterPills.querySelectorAll(".pill").forEach((el) => el.classList.remove("is-active"));
    btn.classList.add("is-active");
    renderBookings();
  });

  searchInput.addEventListener("input", renderBookings);

  // 重設示範資料
  resetDemoBtn.addEventListener("click", () => {
    if (!window.confirm("確定要重設為預設示範預約資料嗎？")) return;
    saveBookings(getSeedBookings());
    renderBookings();
    showToast("已還原預設示範預約資料");
  });

  // 匯出 CSV（含 UTF-8 BOM 以支援 Excel 繁體中文）
  exportCsvBtn.addEventListener("click", () => {
    const rows = getBookings();
    const header = ["預約編號", "姓名", "電子信箱", "日期", "時段", "人數", "狀態", "備註"];
    const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const csvLines = [
      header.map(escapeCell).join(","),
      ...rows.map((r) =>
        [
          r.refCode,
          r.name,
          r.email,
          r.date,
          r.time,
          r.count,
          STATUS_LABEL[r.status] || r.status,
          r.note || "",
        ]
          .map(escapeCell)
          .join(",")
      ),
    ];

    const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sora-roast-bookings-${getOffsetDate(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("已匯出預約 CSV 報表");
  });

  // 新增預約彈窗
  const setModalOpen = (open) => {
    addModal.classList.toggle("is-open", open);
    addModal.setAttribute("aria-hidden", String(!open));
  };

  openAddModalBtn.addEventListener("click", () => setModalOpen(true));
  closeAddModalBtn.addEventListener("click", () => setModalOpen(false));
  cancelAddModalBtn.addEventListener("click", () => setModalOpen(false));
  addModal.addEventListener("click", (event) => {
    if (event.target === addModal) setModalOpen(false);
  });

  addBookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const list = getBookings();
    const dateVal = newDateInput.value;
    const refDate = dateVal.replace(/-/g, "");
    const nextSeq = String(list.length + 1).padStart(2, "0");

    const record = {
      id: `bk-${Date.now()}`,
      refCode: `#SR-${refDate}-${nextSeq}`,
      name: document.getElementById("newName").value.trim(),
      email: document.getElementById("newEmail").value.trim(),
      date: dateVal,
      time: document.getElementById("newTime").value,
      count: document.getElementById("newCount").value,
      note: document.getElementById("newNote").value.trim(),
      status: document.getElementById("newStatus").value,
      createdAt: new Date().toISOString(),
    };

    list.unshift(record);
    saveBookings(list);
    addBookingForm.reset();
    newDateInput.value = getOffsetDate(0);
    setModalOpen(false);
    renderBookings();
    showToast(`已新增 ${record.name} 的預約`);
  });

  // Tab 切換與手機側欄
  const closeSidebar = () => {
    sidebar.classList.remove("is-open");
    sidebarOverlay.classList.remove("is-open");
  };

  mobileMenuBtn.addEventListener("click", () => {
    sidebar.classList.add("is-open");
    sidebarOverlay.classList.add("is-open");
  });

  sidebarOverlay.addEventListener("click", closeSidebar);

  sideBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      sideBtns.forEach((b) => b.classList.toggle("is-active", b === btn));

      const isBookings = target === "bookings";
      tabBookings.hidden = !isBookings;
      tabSettings.hidden = isBookings;
      bookingActions.style.display = isBookings ? "flex" : "none";
      pageTitle.textContent = isBookings ? "預約總覽與管理" : "今日手沖推薦設定";
      closeSidebar();
    });
  });

  // 示範登入狀態管理
  const enterDashboard = () => {
    loginScreen.hidden = true;
    adminShell.hidden = false;
    renderBookings();
    loadSettingsUI();
  };

  const leaveDashboard = () => {
    sessionStorage.removeItem(STORAGE_KEYS.session);
    adminShell.hidden = true;
    loginScreen.hidden = false;
  };

  if (sessionStorage.getItem(STORAGE_KEYS.session) === "true") {
    enterDashboard();
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const user = document.getElementById("adminUser").value.trim();
    const pass = document.getElementById("adminPass").value;
    if (user === "admin" && pass === "sora2026") {
      loginError.textContent = "";
      sessionStorage.setItem(STORAGE_KEYS.session, "true");
      enterDashboard();
    } else {
      loginError.textContent = "帳號或密碼不正確，請使用示範帳密 admin / sora2026。";
    }
  });

  logoutBtn.addEventListener("click", leaveDashboard);
});
