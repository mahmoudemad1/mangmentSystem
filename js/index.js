// ==========================================
// 1. الإعدادات العامة (Config & Helpers)
// ==========================================
const SUPER_ADMIN = {
  id: "super_admin",
  username: "admin",
  email: "asmaa@platform.com",
  password: "1234",
  name: "أ/ أسماء الجوهري",
  role: "المدير العام (Admin)",
  isSuperAdmin: true,
  permissions: ["dashboard", "students", "groups", "attendance", "lmsAdmin", "usersAdmin"],
};

const SCREEN_LABELS = {
  dashboard: "لوحة التحكم والتقارير",
  students: "إدارة الطلاب",
  groups: "المجموعات والمواعيد",
  attendance: "الحضور والغياب (QR)",
  lmsAdmin: "الواجبات والتصحيح",
  usersAdmin: "صلاحيات المستخدمين",
};

const STORAGE_KEYS = {
  META: "platform_meta",
};

const SESSION_KEYS = {
  LOGGED_STAFF: "logged_in_staff_user",
  STUDENT_USER_ID: "logged_in_student_id",
};

const MONTH_NAMES = {
  "1": "يناير",
  "2": "فبراير",
  "3": "مارس",
  "4": "أبريل",
  "5": "مايو",
  "6": "يونيو",
  "7": "يوليو",
  "8": "أغسطس",
  "9": "سبتمبر",
  "10": "أكتوبر",
  "11": "نوفمبر",
  "12": "ديسمبر",
};

function getData(key, fallback = []) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : fallback;
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getLoggedInStaff() {
  const raw = sessionStorage.getItem(SESSION_KEYS.LOGGED_STAFF);
  if (!raw) return null;
  const saved = JSON.parse(raw);

  if (saved.isSuperAdmin) return SUPER_ADMIN;

  const freshUser = listStaffUsers.find(function (u) {
    return String(u.id) === String(saved.id);
  });

  if (!freshUser || !freshUser.isActive) {
    sessionStorage.removeItem(SESSION_KEYS.LOGGED_STAFF);
    return null;
  }

  return freshUser;
}

function getCurrentStaffDisplayName() {
  const staff = getLoggedInStaff();
  if (!staff) return `${SUPER_ADMIN.name} (${SUPER_ADMIN.role})`;
  return `${staff.name} (${staff.role})`;
}

function hasPermission(screenName) {
  const staff = getLoggedInStaff();
  if (!staff) return false;
  if (staff.isSuperAdmin) return true;
  return Array.isArray(staff.permissions) && staff.permissions.includes(screenName);
}

function recordAuditLog(customUser) {
  const editor = customUser || getCurrentStaffDisplayName();
  const meta = {
    lastModifiedBy: editor,
    printedBy: editor,
    lastModifiedAt: new Date().toLocaleString("ar-EG"),
  };
  saveData(STORAGE_KEYS.META, meta);
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getActiveStudents() {
  return listStudents.filter(function (s) {
    return s.status !== "archived";
  });
}

// ==========================================
// 2. عناصر الصفحة (DOM Elements)
// ==========================================
const topStaffControls = document.getElementById("topStaffControls");
const currentUserBadge = document.getElementById("currentUserBadge");

const sections = {
  staffLogin: document.getElementById("staffLoginSection"),
  dashboard: document.getElementById("dashboardSection"),
  students: document.getElementById("studentsSection"),
  groups: document.getElementById("groupsSection"),
  attendance: document.getElementById("attendanceSection"),
  lmsAdmin: document.getElementById("lmsAdminSection"),
  usersAdmin: document.getElementById("usersAdminSection"),
  studentPortal: document.getElementById("studentPortalSection"),
};

const navButtons = {
  staffLogin: document.getElementById("navLoginBtn"),
  dashboard: document.getElementById("navDashboardBtn"),
  students: document.getElementById("navStudentsBtn"),
  groups: document.getElementById("navGroupsBtn"),
  attendance: document.getElementById("navAttendanceBtn"),
  lmsAdmin: document.getElementById("navLmsAdminBtn"),
  usersAdmin: document.getElementById("navUsersAdminBtn"),
  studentPortal: document.getElementById("navStudentPortalBtn"),
};

const navItems = {
  staffLogin: document.getElementById("navItemLogin"),
  dashboard: document.getElementById("navItemDashboard"),
  students: document.getElementById("navItemStudents"),
  groups: document.getElementById("navItemGroups"),
  attendance: document.getElementById("navItemAttendance"),
  lmsAdmin: document.getElementById("navItemLmsAdmin"),
  usersAdmin: document.getElementById("navItemUsersAdmin"),
};

// تسجيل دخول الإدارة والمدرسين
const adminUsernameInput = document.getElementById("adminUsername");
const adminPasswordInput = document.getElementById("adminPassword");
const loginAlert = document.getElementById("loginAlert");

// الداشبورد والتقارير
const reportScopeFilter = document.getElementById("reportScopeFilter");
const dashboardMonthFilter = document.getElementById("dashboardMonthFilter");
const dashboardYearFilter = document.getElementById("dashboardYearFilter");
const loadDemoBtn = document.getElementById("loadDemoBtn");

const statTotalStudents = document.getElementById("statTotalStudents");
const statPresentToday = document.getElementById("statPresentToday");
const statAbsentToday = document.getElementById("statAbsentToday");
const statUnpaidStudents = document.getElementById("statUnpaidStudents");
const statPaidStudents = document.getElementById("statPaidStudents");
const statTotalPaidAmount = document.getElementById("statTotalPaidAmount");

const reportTitle = document.getElementById("reportTitle");
const reportSerialNo = document.getElementById("reportSerialNo");
const reportPrintDate = document.getElementById("reportPrintDate");
const reportDetailsColHeader = document.getElementById("reportDetailsColHeader");
const reportSummaryTotalStudents = document.getElementById("reportSummaryTotalStudents");
const reportSummaryPaidStudents = document.getElementById("reportSummaryPaidStudents");
const reportSummaryUnpaidStudents = document.getElementById("reportSummaryUnpaidStudents");
const reportSummaryTotalMoney = document.getElementById("reportSummaryTotalMoney");
const reportTableBody = document.getElementById("reportTableBody");
const reportPaidCount = document.getElementById("reportPaidCount");
const reportTotalAmount = document.getElementById("reportTotalAmount");
const reportPrintedBy = document.getElementById("reportPrintedBy");
const reportEditorName = document.getElementById("reportEditorName");
const reportLastModified = document.getElementById("reportLastModified");
const recentStudentsList = document.getElementById("recentStudentsList");

// فورم وجدول الطلاب
const studentNameInput = document.getElementById("studentName");
const studentPhoneInput = document.getElementById("studentPhone");
const parentPhoneInput = document.getElementById("parentPhone");
const studentClassInput = document.getElementById("studentClass");
const studentGroupInput = document.getElementById("studentGroup");
const studentNotesInput = document.getElementById("studentNotes");
const studentEmailInput = document.getElementById("studentEmail");
const studentPasswordInput = document.getElementById("studentPassword");

const paymentMonthInput = document.getElementById("paymentMonth");
const paymentStatusInput = document.getElementById("paymentStatus");
const paymentAmountInput = document.getElementById("paymentAmount");
const paymentDateInput = document.getElementById("paymentDate");

const searchInput = document.getElementById("searchInput");
const filterGroupSelect = document.getElementById("filterGroupSelect");
const viewMonthFilter = document.getElementById("viewMonthFilter");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formAlert = document.getElementById("formAlert");
const tableBody = document.getElementById("table-row");

// المجموعات والمواعيد
const groupFormAlert = document.getElementById("groupFormAlert");
const groupNameInput = document.getElementById("groupName");
const groupClassInput = document.getElementById("groupClass");
const groupDaysInput = document.getElementById("groupDays");
const groupTimeInput = document.getElementById("groupTime");
const groupPriceInput = document.getElementById("groupPrice");
const groupsCardsContainer = document.getElementById("groupsCardsContainer");

// الحضور والغياب و QR
const attendanceGroupSelect = document.getElementById("attendanceGroupSelect");
const attendanceDateInput = document.getElementById("attendanceDateInput");
const activeQrCard = document.getElementById("activeQrCard");
const activeQrCodeText = document.getElementById("activeQrCodeText");
const sessionQrBox = document.getElementById("sessionQrBox");
const attTotalCount = document.getElementById("attTotalCount");
const attPresentCount = document.getElementById("attPresentCount");
const attAbsentCount = document.getElementById("attAbsentCount");
const attRatePercent = document.getElementById("attRatePercent");
const attendanceTableBody = document.getElementById("attendanceTableBody");

// الواجبات والتصحيح
const lmsFormAlert = document.getElementById("lmsFormAlert");
const assignmentTitleInput = document.getElementById("assignmentTitle");
const assignmentClassInput = document.getElementById("assignmentClass");
const assignmentMaxScoreInput = document.getElementById("assignmentMaxScore");
const assignmentDueDateInput = document.getElementById("assignmentDueDate");
const assignmentQuestionInput = document.getElementById("assignmentQuestion");
const assignmentFileInput = document.getElementById("assignmentFile");
const assignmentsTableBody = document.getElementById("assignmentsTableBody");
const submissionStatusFilter = document.getElementById("submissionStatusFilter");
const submissionsTableBody = document.getElementById("submissionsTableBody");

// صلاحيات المستخدمين والمدرسين المساعدين
const staffFormAlert = document.getElementById("staffFormAlert");
const staffNameInput = document.getElementById("staffName");
const staffRoleInput = document.getElementById("staffRole");
const staffEmailInput = document.getElementById("staffEmail");
const staffPasswordInput = document.getElementById("staffPassword");
const saveStaffBtn = document.getElementById("saveStaffBtn");
const cancelStaffEditBtn = document.getElementById("cancelStaffEditBtn");
const staffUsersTableBody = document.getElementById("staffUsersTableBody");

// بوابة الطالب والـ QR Scanner
const studentLoginCard = document.getElementById("studentLoginCard");
const studentPortalContent = document.getElementById("studentPortalContent");
const portalLoginAlert = document.getElementById("portalLoginAlert");
const portalEmailInput = document.getElementById("portalEmail");
const portalPasswordInput = document.getElementById("portalPassword");
const portalStudentName = document.getElementById("portalStudentName");
const portalStudentCode = document.getElementById("portalStudentCode");
const portalStudentClass = document.getElementById("portalStudentClass");
const portalStudentGroup = document.getElementById("portalStudentGroup");
const portalAssignmentsContainer = document.getElementById("portalAssignmentsContainer");

const startScanBtn = document.getElementById("startScanBtn");
const stopScanBtn = document.getElementById("stopScanBtn");
const qrScanFeedback = document.getElementById("qrScanFeedback");
const manualQrCodeInput = document.getElementById("manualQrCodeInput");

// ==========================================
// 3. حالة التطبيق (Application State)
// ==========================================
let listStaffUsers = [];
let listStudents = [];
let listPayments = [];
let listGroups = [];
let listAttendance = [];
let listQrSessions = [];
let listAssignments = [];
let listSubmissions = [];

let editingStudentId = null;
let editingStaffId = null;
let html5QrScanner = null;

// ==========================================
// 4. دوال مساعدة للتاريخ والشهور والأكواد
// ==========================================
function getCurrentMonth() {
  return String(new Date().getMonth() + 1);
}

function getCurrentYear() {
  return new Date().getFullYear();
}

function getTodayDate() {
  return new Date().toISOString().split("T")[0];
}

function generateNextStudentCode() {
  let maxNum = 0;
  for (let i = 0; i < listStudents.length; i++) {
    const code = listStudents[i].studentCode || "";
    const match = code.match(/^ST(\d+)$/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }
  return `ST${maxNum + 1}`;
}

function getGroupById(groupId) {
  if (!groupId) return null;
  return (
    listGroups.find(function (g) {
      return String(g.id) === String(groupId);
    }) || null
  );
}

// ==========================================
// 5. تهيئة التطبيق وتحميل البيانات من Supabase
// ==========================================
async function initApp() {
  populateYearFilter();

  const currentMonth = getCurrentMonth();
  paymentMonthInput.value = currentMonth;
  viewMonthFilter.value = currentMonth;
  dashboardMonthFilter.value = currentMonth;
  attendanceDateInput.value = getTodayDate();

  if (loadDemoBtn) loadDemoBtn.classList.add("d-none");

  try {
    await refreshAllFromSupabase();
  } catch (err) {
    console.error("خطأ في تحميل البيانات من Supabase:", err);
    alert("تعذر الاتصال بقاعدة البيانات. تأكد من اتصال الإنترنت ثم أعد تحميل الصفحة.");
  }

  refreshGroupDropdowns();
  displayStudents(getActiveStudents());
  updateStaffSidebarAndUI();

  const staff = getLoggedInStaff();
  if (staff) {
    const firstAllowed = staff.permissions[0] || "dashboard";
    showSection(firstAllowed);
  } else {
    showSection("staffLogin");
  }
}

async function refreshAllFromSupabase() {
  const data = await dbApi.loadAllData();
  listGroups = data.groups;
  listStudents = data.students;
  listPayments = data.payments;
  listAttendance = data.attendance;
  listQrSessions = data.qrSessions;
  listAssignments = data.assignments;
  listSubmissions = data.submissions;
  listStaffUsers = data.staffUsers;
}

function resetAndLoadDemoData() {
  alert("المنصة متصلة الآن بقاعدة البيانات السحابية Supabase مباشرة.");
}

function populateYearFilter() {
  const currentYear = getCurrentYear();
  let options = "";
  for (let y = currentYear - 2; y <= currentYear + 1; y++) {
    options += `<option value="${y}" ${y === currentYear ? "selected" : ""}>سنة ${y}</option>`;
  }
  dashboardYearFilter.innerHTML = options;
}

// ==========================================
// 6. التنقل والصلاحيات (Navigation & RBAC)
// ==========================================
function updateStaffSidebarAndUI() {
  const staff = getLoggedInStaff();
  const protectedScreens = ["dashboard", "students", "groups", "attendance", "lmsAdmin", "usersAdmin"];

  if (!staff) {
    topStaffControls.classList.add("d-none");
    navItems.staffLogin.classList.remove("d-none");
    protectedScreens.forEach(function (scr) {
      navItems[scr].classList.add("d-none");
    });
    return;
  }

  currentUserBadge.textContent = `${staff.name} — ${staff.role}`;
  topStaffControls.classList.remove("d-none");
  navItems.staffLogin.classList.add("d-none");

  protectedScreens.forEach(function (scr) {
    if (hasPermission(scr)) {
      navItems[scr].classList.remove("d-none");
    } else {
      navItems[scr].classList.add("d-none");
    }
  });
}

async function showSection(sectionName) {
  if (sectionName !== "studentPortal") {
    stopQrScanner();
  }

  const protectedScreens = ["dashboard", "students", "groups", "attendance", "lmsAdmin", "usersAdmin"];
  if (protectedScreens.includes(sectionName) && !hasPermission(sectionName)) {
    const staff = getLoggedInStaff();
    if (!staff) {
      sectionName = "staffLogin";
    } else {
      alert("عفواً، ليس لديك صلاحية الدخول إلى هذه الشاشة.");
      return;
    }
  }

  Object.keys(sections).forEach(function (key) {
    sections[key].classList.add("d-none");
    if (navButtons[key]) navButtons[key].classList.remove("active");
  });

  sections[sectionName].classList.remove("d-none");
  if (navButtons[sectionName]) navButtons[sectionName].classList.add("active");

  // على الموبايل نرجع لأعلى الشاشة عند التنقل
  if (window.innerWidth < 768) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // تحديث البيانات من السيرفر عند فتح الشاشة لضمان المزامنة بين الموبايلات
  try {
    await refreshAllFromSupabase();
  } catch (err) {
    console.warn("تعذر تحديث البيانات لحظياً:", err);
  }

  if (sectionName === "dashboard") {
    renderDashboard();
  } else if (sectionName === "students") {
    refreshGroupDropdowns();
    searchStudents();
  } else if (sectionName === "groups") {
    renderGroupsCards();
  } else if (sectionName === "attendance") {
    refreshGroupDropdowns();
    renderAttendanceSheet();
    renderActiveQrIfAny();
  } else if (sectionName === "lmsAdmin") {
    renderAdminAssignments();
    renderAdminSubmissions();
  } else if (sectionName === "usersAdmin") {
    renderStaffUsersTable();
  } else if (sectionName === "studentPortal") {
    updateStudentPortalView();
  }
}

// ==========================================
// 7. تسجيل دخول وخروج الإدارة والمدرسين
// ==========================================
function handleAdminLogin(event) {
  event.preventDefault();
  const identifier = adminUsernameInput.value.trim().toLowerCase();
  const password = adminPasswordInput.value.trim();

  if (
    (identifier === SUPER_ADMIN.username || identifier === SUPER_ADMIN.email.toLowerCase()) &&
    password === SUPER_ADMIN.password
  ) {
    sessionStorage.setItem(SESSION_KEYS.LOGGED_STAFF, JSON.stringify(SUPER_ADMIN));
    loginAlert.classList.add("d-none");
    adminUsernameInput.value = "";
    adminPasswordInput.value = "";
    updateStaffSidebarAndUI();
    showSection("dashboard");
    return;
  }

  const matchedStaff = listStaffUsers.find(function (u) {
    return (u.email || "").toLowerCase() === identifier && u.password === password;
  });

  if (!matchedStaff) {
    loginAlert.textContent = "اسم المستخدم / الإيميل أو كلمة المرور غير صحيحة.";
    loginAlert.classList.remove("d-none");
    return;
  }

  if (!matchedStaff.isActive) {
    loginAlert.textContent = "تم تعطيل هذا الحساب من قِبل أ/ أسماء الجوهري.";
    loginAlert.classList.remove("d-none");
    return;
  }

  if (!matchedStaff.permissions || matchedStaff.permissions.length === 0) {
    loginAlert.textContent = "لا توجد شاشات مفعّلة لهذا الحساب حالياً. تواصل مع أ/ أسماء الجوهري.";
    loginAlert.classList.remove("d-none");
    return;
  }

  sessionStorage.setItem(SESSION_KEYS.LOGGED_STAFF, JSON.stringify(matchedStaff));
  loginAlert.classList.add("d-none");
  adminUsernameInput.value = "";
  adminPasswordInput.value = "";
  updateStaffSidebarAndUI();
  showSection(matchedStaff.permissions[0]);
}

function handleAdminLogout() {
  sessionStorage.removeItem(SESSION_KEYS.LOGGED_STAFF);
  updateStaffSidebarAndUI();
  showSection("staffLogin");
}

// ==========================================
// 8. إدارة المدرسين المساعدين وصلاحياتهم
// ==========================================
function getSelectedPermissionCheckboxes() {
  const checkboxes = document.querySelectorAll(".perm-checkbox:checked");
  const perms = [];
  checkboxes.forEach(function (cb) {
    perms.push(cb.value);
  });
  return perms;
}

function setPermissionCheckboxes(permsArray) {
  const checkboxes = document.querySelectorAll(".perm-checkbox");
  checkboxes.forEach(function (cb) {
    cb.checked = permsArray.includes(cb.value);
  });
}

async function handleSaveStaffUser() {
  const name = staffNameInput.value.trim();
  const role = staffRoleInput.value;
  const email = staffEmailInput.value.trim().toLowerCase();
  const password = staffPasswordInput.value.trim();
  const permissions = getSelectedPermissionCheckboxes();

  if (name === "" || email === "" || password === "") {
    staffFormAlert.textContent = "من فضلك أدخل الاسم والبريد الإلكتروني وكلمة المرور.";
    staffFormAlert.classList.remove("d-none");
    return;
  }

  if (email === SUPER_ADMIN.email.toLowerCase()) {
    staffFormAlert.textContent = "لا يمكن استخدام بريد المدير العام لحساب آخر.";
    staffFormAlert.classList.remove("d-none");
    return;
  }

  const isDuplicateEmail = listStaffUsers.some(function (u) {
    return u.email.toLowerCase() === email && u.id !== editingStaffId;
  });

  if (isDuplicateEmail) {
    staffFormAlert.textContent = "هذا البريد الإلكتروني مسجل بالفعل لمستخدم آخر.";
    staffFormAlert.classList.remove("d-none");
    return;
  }

  if (permissions.length === 0) {
    staffFormAlert.textContent = "من فضلك اختر شاشة واحدة على الأقل مسموح للمستخدم بالدخول إليها.";
    staffFormAlert.classList.remove("d-none");
    return;
  }

  staffFormAlert.classList.add("d-none");

  try {
    if (editingStaffId === null) {
      const created = await dbApi.addStaffUser({ name, role, email, password, permissions });
      listStaffUsers.push(created);
    } else {
      const updated = await dbApi.updateStaffUser(editingStaffId, { name, role, email, password, permissions });
      const index = listStaffUsers.findIndex(function (u) {
        return u.id === editingStaffId;
      });
      if (index !== -1) listStaffUsers[index] = updated;
      resetStaffEditMode();
    }

    recordAuditLog();
    clearStaffForm();
    renderStaffUsersTable();
  } catch (err) {
    console.error(err);
    alert("حدث خطأ أثناء حفظ بيانات المدرس المساعد: " + err.message);
  }
}

function editStaffUser(id) {
  const user = listStaffUsers.find(function (u) {
    return u.id === id;
  });
  if (!user) return;

  staffNameInput.value = user.name;
  staffRoleInput.value = user.role;
  staffEmailInput.value = user.email;
  staffPasswordInput.value = user.password;
  setPermissionCheckboxes(user.permissions || []);

  editingStaffId = id;
  staffFormAlert.classList.add("d-none");
  saveStaffBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> حفظ تعديل الصلاحيات';
  saveStaffBtn.classList.remove("btn-brand");
  saveStaffBtn.classList.add("btn-warning");
  cancelStaffEditBtn.classList.remove("d-none");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cancelStaffEdit() {
  resetStaffEditMode();
  clearStaffForm();
  staffFormAlert.classList.add("d-none");
}

function resetStaffEditMode() {
  editingStaffId = null;
  saveStaffBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> حفظ المستخدم والصلاحيات';
  saveStaffBtn.classList.remove("btn-warning");
  saveStaffBtn.classList.add("btn-brand");
  cancelStaffEditBtn.classList.add("d-none");
}

function clearStaffForm() {
  staffNameInput.value = "";
  staffRoleInput.value = "مدرس مساعد";
  staffEmailInput.value = "";
  staffPasswordInput.value = "";
  setPermissionCheckboxes([]);
}

async function toggleStaffActive(id) {
  const index = listStaffUsers.findIndex(function (u) {
    return u.id === id;
  });
  if (index === -1) return;

  const nextState = !listStaffUsers[index].isActive;
  try {
    await dbApi.setStaffActive(id, nextState);
    listStaffUsers[index].isActive = nextState;
    recordAuditLog();
    renderStaffUsersTable();
  } catch (err) {
    alert("تعذر تحديث حالة الحساب: " + err.message);
  }
}

async function deleteStaffUser(id) {
  const user = listStaffUsers.find(function (u) {
    return u.id === id;
  });
  if (!user) return;

  if (!confirm(`هل أنت متأكد من حذف حساب "${user.name}"؟`)) return;

  try {
    await dbApi.deleteStaffUser(id);
    listStaffUsers = listStaffUsers.filter(function (u) {
      return u.id !== id;
    });
    if (editingStaffId === id) cancelStaffEdit();
    recordAuditLog();
    renderStaffUsersTable();
  } catch (err) {
    alert("تعذر حذف الحساب: " + err.message);
  }
}

function renderStaffUsersTable() {
  if (listStaffUsers.length === 0) {
    staffUsersTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="text-muted py-4">لا يوجد مدرسين مساعدين مضافين حتى الآن</td>
      </tr>
    `;
    return;
  }

  let html = "";
  for (let i = 0; i < listStaffUsers.length; i++) {
    const u = listStaffUsers[i];
    const permBadges = (u.permissions || [])
      .map(function (p) {
        return `<span class="badge bg-success me-1 mb-1">${escapeHtml(SCREEN_LABELS[p] || p)}</span>`;
      })
      .join("");

    const statusBadge = u.isActive
      ? '<span class="badge bg-primary">نشط</span>'
      : '<span class="badge bg-danger">معطّل</span>';

    html += `
      <tr class="${u.isActive ? "" : "table-secondary"}">
        <th scope="row">${i + 1}</th>
        <td>
          <div class="fw-bold">${escapeHtml(u.name)}</div>
          <small class="text-muted">${escapeHtml(u.role)}</small>
        </td>
        <td><code>${escapeHtml(u.email)}</code></td>
        <td><code>${escapeHtml(u.password)}</code></td>
        <td>${permBadges}</td>
        <td>${statusBadge}</td>
        <td>
          <div class="d-flex justify-content-center gap-1">
            <button onclick="editStaffUser(${u.id})" class="btn btn-info btn-sm text-white" title="تعديل الصلاحيات">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button onclick="toggleStaffActive(${u.id})" class="btn btn-warning btn-sm" title="${u.isActive ? "تعطيل الحساب" : "تفعيل الحساب"}">
              <i class="fa-solid ${u.isActive ? "fa-ban" : "fa-check"}"></i>
            </button>
            <button onclick="deleteStaffUser(${u.id})" class="btn btn-danger btn-sm" title="حذف">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  staffUsersTableBody.innerHTML = html;
}

// ==========================================
// 9. لوحة التحكم والتقارير المالية (شهري / سنوي)
// ==========================================
function onReportScopeChange() {
  const scope = reportScopeFilter.value;
  if (scope === "year") {
    dashboardMonthFilter.classList.add("d-none");
  } else {
    dashboardMonthFilter.classList.remove("d-none");
  }
  renderDashboard();
}

function renderDashboard() {
  const scope = reportScopeFilter.value;
  const selectedMonth = dashboardMonthFilter.value;
  const selectedYear = Number(dashboardYearFilter.value) || getCurrentYear();
  const monthName = MONTH_NAMES[selectedMonth] || selectedMonth;
  const today = getTodayDate();

  const activeStudents = getActiveStudents();
  const todayRecords = listAttendance.filter(function (a) {
    return a.date === today;
  });
  const presentToday = todayRecords.filter(function (a) {
    return a.status === "present";
  }).length;
  const absentToday = todayRecords.filter(function (a) {
    return a.status === "absent";
  }).length;

  let unpaidForSelectedMonth = 0;
  for (let i = 0; i < activeStudents.length; i++) {
    if (activeStudents[i].isBlocked) continue;
    const p = getPaymentRecord(activeStudents[i].id, selectedMonth, selectedYear);
    if (!p || !p.isPaid) unpaidForSelectedMonth++;
  }

  const reportRows = [];
  let grandTotalPaid = 0;

  if (scope === "month") {
    reportTitle.textContent = `التقرير المالي الشهري — شهر ${selectedMonth} (${monthName}) ${selectedYear}`;
    reportSerialNo.textContent = `FIN-${selectedYear}-M${String(selectedMonth).padStart(2, "0")}`;
    reportDetailsColHeader.textContent = "تاريخ الدفع";

    for (let i = 0; i < listStudents.length; i++) {
      const student = listStudents[i];
      const payment = getPaymentRecord(student.id, selectedMonth, selectedYear);

      if (payment && payment.isPaid) {
        const amount = Number(payment.amount) || 0;
        grandTotalPaid += amount;
        reportRows.push({
          studentCode: student.studentCode || "-",
          studentName: student.studentName || "-",
          studentClass: student.studentClass || "-",
          details: payment.paymentDate || "-",
          amount: amount,
        });
      }
    }
  } else {
    reportTitle.textContent = `التقرير المالي السنوي الكامل — سنة ${selectedYear}`;
    reportSerialNo.textContent = `FIN-${selectedYear}-FULL`;
    reportDetailsColHeader.textContent = "الشهور المدفوعة";

    for (let i = 0; i < listStudents.length; i++) {
      const student = listStudents[i];
      const yearPayments = listPayments.filter(function (p) {
        return p.studentId === student.id && p.isPaid && Number(p.year || selectedYear) === selectedYear;
      });

      if (yearPayments.length > 0) {
        const studentTotal = yearPayments.reduce(function (sum, p) {
          return sum + (Number(p.amount) || 0);
        }, 0);
        const monthsList = yearPayments
          .map(function (p) {
            return `ش${p.month}`;
          })
          .sort()
          .join("، ");

        grandTotalPaid += studentTotal;
        reportRows.push({
          studentCode: student.studentCode || "-",
          studentName: student.studentName || "-",
          studentClass: student.studentClass || "-",
          details: `${yearPayments.length} شهور (${monthsList})`,
          amount: studentTotal,
        });
      }
    }
  }

  const totalStudents = activeStudents.length;
  const unpaidInReport = Math.max(0, totalStudents - reportRows.length);

  statTotalStudents.textContent = totalStudents;
  statPresentToday.textContent = presentToday;
  statAbsentToday.textContent = absentToday;
  statUnpaidStudents.textContent = unpaidForSelectedMonth;
  statPaidStudents.textContent = reportRows.length;
  statTotalPaidAmount.textContent = `${grandTotalPaid} ج.م`;

  reportSummaryTotalStudents.textContent = `${totalStudents} طالب`;
  reportSummaryPaidStudents.textContent = `${reportRows.length} طالب`;
  reportSummaryUnpaidStudents.textContent = `${unpaidInReport} طالب`;
  reportSummaryTotalMoney.textContent = `${grandTotalPaid} ج.م`;

  reportPrintDate.textContent = `تاريخ إعداد التقرير: ${today}`;

  if (reportRows.length === 0) {
    reportTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-muted py-4">لا توجد مدفوعات مسجلة في هذه الفترة</td>
      </tr>
    `;
  } else {
    let html = "";
    for (let i = 0; i < reportRows.length; i++) {
      html += `
        <tr>
          <th scope="row">${i + 1}</th>
          <td><span class="badge bg-dark">${escapeHtml(reportRows[i].studentCode)}</span></td>
          <td class="fw-bold">${escapeHtml(reportRows[i].studentName)}</td>
          <td>${escapeHtml(reportRows[i].studentClass)}</td>
          <td>${escapeHtml(reportRows[i].details)}</td>
          <td class="fw-bold text-success">${reportRows[i].amount} ج.م</td>
        </tr>
      `;
    }
    reportTableBody.innerHTML = html;
  }

  reportPaidCount.textContent = reportRows.length;
  reportTotalAmount.textContent = `${grandTotalPaid} ج.م`;

  const currentUser = getCurrentStaffDisplayName();
  const meta = getData(STORAGE_KEYS.META, {
    lastModifiedBy: currentUser,
    printedBy: currentUser,
    lastModifiedAt: new Date().toLocaleString("ar-EG"),
  });

  reportPrintedBy.textContent = currentUser;
  reportEditorName.textContent = meta.lastModifiedBy || currentUser;
  reportLastModified.textContent = meta.lastModifiedAt || new Date().toLocaleString("ar-EG");

  renderRecentStudents();
}

function renderRecentStudents() {
  const active = getActiveStudents();
  if (active.length === 0) {
    recentStudentsList.innerHTML = `
      <li class="list-group-item text-muted text-center py-3">لا يوجد طلاب مسجلين حالياً</li>
    `;
    return;
  }

  const recent = active.slice(-5).reverse();
  let html = "";
  for (let i = 0; i < recent.length; i++) {
    html += `
      <li class="list-group-item d-flex justify-content-between align-items-center">
        <div>
          <span class="badge bg-dark me-1">${escapeHtml(recent[i].studentCode)}</span>
          <strong>${escapeHtml(recent[i].studentName || "-")}</strong>
          <small class="text-muted ms-2">(${escapeHtml(recent[i].studentClass || "بدون صف")})</small>
        </div>
        <span class="badge bg-secondary">${escapeHtml(recent[i].studentPhone || "بدون رقم")}</span>
      </li>
    `;
  }
  recentStudentsList.innerHTML = html;
}

function printFinancialReport() {
  const currentUser = getCurrentStaffDisplayName();
  recordAuditLog(currentUser);
  renderDashboard();
  reportPrintedBy.textContent = currentUser;
  reportPrintDate.textContent = `تاريخ الطباعة: ${new Date().toLocaleString("ar-EG")}`;
  window.print();
}

// ==========================================
// 10. إدارة المجموعات ومواعيد الحصص (Groups)
// ==========================================
async function handleAddGroup() {
  const name = groupNameInput.value.trim();
  const groupClass = groupClassInput.value;
  const days = groupDaysInput.value.trim();
  const time = groupTimeInput.value.trim();
  const price = Number(groupPriceInput.value) || 0;

  if (name === "" || days === "" || time === "") {
    groupFormAlert.textContent = "من فضلك أدخل اسم المجموعة والأيام والميعاد.";
    groupFormAlert.classList.remove("d-none");
    return;
  }

  groupFormAlert.classList.add("d-none");

  try {
    const newGroup = await dbApi.addGroup({ name, groupClass, days, time, price });
    listGroups.push(newGroup);
    recordAuditLog();

    groupNameInput.value = "";
    groupDaysInput.value = "";
    groupTimeInput.value = "";
    groupPriceInput.value = "";

    refreshGroupDropdowns();
    renderGroupsCards();
  } catch (err) {
    alert("حدث خطأ أثناء إضافة المجموعة: " + err.message);
  }
}

async function deleteGroup(groupId) {
  const group = getGroupById(groupId);
  if (!group) return;

  if (!confirm(`هل أنت متأكد من حذف المجموعة "${group.name}"؟`)) return;

  try {
    await dbApi.deleteGroup(groupId);
    listGroups = listGroups.filter(function (g) {
      return g.id !== groupId;
    });
    listStudents = listStudents.map(function (s) {
      if (String(s.groupId) === String(groupId)) return { ...s, groupId: "" };
      return s;
    });
    recordAuditLog();
    refreshGroupDropdowns();
    renderGroupsCards();
  } catch (err) {
    alert("حدث خطأ أثناء حذف المجموعة: " + err.message);
  }
}

function refreshGroupDropdowns() {
  let studentFormOptions = '<option value="">بدون مجموعة محددة</option>';
  let filterOptions = '<option value="all">كل المجموعات</option>';
  let attendanceOptions = '<option value="all">جميع الطلاب</option>';

  for (let i = 0; i < listGroups.length; i++) {
    const g = listGroups[i];
    const label = `${escapeHtml(g.name)} — ${escapeHtml(g.days)} (${escapeHtml(g.time)})`;
    studentFormOptions += `<option value="${g.id}">${label}</option>`;
    filterOptions += `<option value="${g.id}">${escapeHtml(g.name)}</option>`;
    attendanceOptions += `<option value="${g.id}">${label}</option>`;
  }

  const prevStudentGroup = studentGroupInput.value;
  const prevFilterGroup = filterGroupSelect.value;
  const prevAttGroup = attendanceGroupSelect.value;

  studentGroupInput.innerHTML = studentFormOptions;
  filterGroupSelect.innerHTML = filterOptions;
  attendanceGroupSelect.innerHTML = attendanceOptions;

  if (prevStudentGroup) studentGroupInput.value = prevStudentGroup;
  if (prevFilterGroup) filterGroupSelect.value = prevFilterGroup;
  if (prevAttGroup) attendanceGroupSelect.value = prevAttGroup;
}

function renderGroupsCards() {
  if (listGroups.length === 0) {
    groupsCardsContainer.innerHTML = `
      <div class="col-12">
        <div class="alert alert-info text-center">لا توجد مجموعات مضافة بعد. أضف أول مجموعة من الأعلى.</div>
      </div>
    `;
    return;
  }

  const activeStudents = getActiveStudents();
  let html = "";
  for (let i = 0; i < listGroups.length; i++) {
    const g = listGroups[i];
    const groupStudents = activeStudents.filter(function (s) {
      return String(s.groupId) === String(g.id);
    });

    const studentsBadges =
      groupStudents.length > 0
        ? groupStudents
            .map(function (s) {
              return `<span class="badge bg-light text-dark border me-1 mb-1">${escapeHtml(s.studentCode)} - ${escapeHtml(s.studentName)}</span>`;
            })
            .join("")
        : '<span class="text-muted small">لا يوجد طلاب مسجلين في هذه المجموعة بعد</span>';

    html += `
      <div class="col-md-6">
        <div class="card shadow-sm h-100 border-top border-success border-3">
          <div class="card-header bg-white d-flex justify-content-between align-items-center">
            <div>
              <h6 class="mb-0 fw-bold text-success">${escapeHtml(g.name)}</h6>
              <small class="text-muted">${escapeHtml(g.groupClass)}</small>
            </div>
            <button onclick="deleteGroup(${g.id})" class="btn btn-outline-danger btn-sm" type="button">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
          <div class="card-body">
            <div class="mb-2">
              <span class="badge bg-primary"><i class="fa-regular fa-calendar"></i> ${escapeHtml(g.days)}</span>
              <span class="badge bg-dark"><i class="fa-regular fa-clock"></i> ${escapeHtml(g.time)}</span>
              <span class="badge bg-success">${g.price} ج.م / شهر</span>
            </div>
            <hr>
            <div class="small fw-bold mb-2">الطلاب في المجموعة (${groupStudents.length}):</div>
            <div>${studentsBadges}</div>
          </div>
        </div>
      </div>
    `;
  }

  groupsCardsContainer.innerHTML = html;
}

function onStudentGroupSelect() {
  const group = getGroupById(studentGroupInput.value);
  if (!group) return;

  if (group.groupClass) studentClassInput.value = group.groupClass;
  if (group.price && paymentAmountInput.value === "") {
    paymentAmountInput.value = group.price;
  }
}

// ==========================================
// 11. إدارة الطلاب والمدفوعات والحظر (CRUD)
// ==========================================
function showAlert(message) {
  formAlert.textContent = message;
  formAlert.classList.remove("d-none");
}

function hideAlert() {
  formAlert.textContent = "";
  formAlert.classList.add("d-none");
}

function validateStudentData(name, phone, email, password, isPaid, amount) {
  if (name === "") {
    showAlert("من فضلك أدخل اسم الطالب.");
    studentNameInput.focus();
    return false;
  }

  if (phone !== "") {
    const isDuplicatePhone = getActiveStudents().some(function (student) {
      return student.studentPhone === phone && student.id !== editingStudentId;
    });
    if (isDuplicatePhone) {
      showAlert("رقم هاتف الطالب مسجل بالفعل لطالب آخر.");
      studentPhoneInput.focus();
      return false;
    }
  }

  if ((email !== "" && password === "") || (email === "" && password !== "")) {
    showAlert("لإنشاء حساب للطالب على المنصة، أدخل البريد الإلكتروني وكلمة المرور معاً.");
    return false;
  }

  if (email !== "") {
    const isDuplicateEmail = listStudents.some(function (student) {
      return (
        (student.studentEmail || "").toLowerCase() === email.toLowerCase() &&
        student.id !== editingStudentId
      );
    });
    if (isDuplicateEmail) {
      showAlert("البريد الإلكتروني مسجل بالفعل لطالب آخر على المنصة.");
      studentEmailInput.focus();
      return false;
    }
  }

  if (isPaid && (amount === "" || Number(amount) <= 0)) {
    showAlert("من فضلك أدخل قيمة الشهر بشكل صحيح عند اختيار (تم الدفع).");
    paymentAmountInput.focus();
    return false;
  }

  hideAlert();
  return true;
}

function getPaymentRecord(studentId, month, year) {
  const targetYear = year || getCurrentYear();
  return listPayments.find(function (payment) {
    return (
      payment.studentId === studentId &&
      String(payment.month) === String(month) &&
      Number(payment.year || targetYear) === Number(targetYear)
    );
  });
}

async function saveStudentPayment(studentId, month, isPaid, amount, paymentDate) {
  const year = paymentDate ? Number(paymentDate.split("-")[0]) : getCurrentYear();
  const finalDate = isPaid ? paymentDate || getTodayDate() : null;
  const finalAmount = isPaid ? Number(amount) : 0;

  if (!isPaid && !getPaymentRecord(studentId, month, year)) {
    return;
  }

  const saved = await dbApi.upsertPayment({
    studentId: studentId,
    month: Number(month),
    year: year,
    isPaid: isPaid,
    amount: finalAmount,
    requiredAmount: Number(amount) || finalAmount,
    paymentDate: finalDate,
  });

  const existingIndex = listPayments.findIndex(function (p) {
    return p.studentId === studentId && String(p.month) === String(month) && Number(p.year) === Number(year);
  });

  if (existingIndex !== -1) {
    listPayments[existingIndex] = saved;
  } else {
    listPayments.push(saved);
  }
}

function onPaymentStatusChange() {
  if (paymentStatusInput.value === "paid" && paymentDateInput.value === "") {
    paymentDateInput.value = getTodayDate();
  }
}

function onPaymentMonthChange() {
  if (editingStudentId === null) return;
  loadPaymentIntoForm(editingStudentId, paymentMonthInput.value);
}

function loadPaymentIntoForm(studentId, month) {
  const record = getPaymentRecord(studentId, month, getCurrentYear());
  if (record) {
    paymentStatusInput.value = record.isPaid ? "paid" : "unpaid";
    paymentAmountInput.value = record.amount || "";
    paymentDateInput.value = record.paymentDate || "";
  } else {
    paymentStatusInput.value = "unpaid";
    paymentAmountInput.value = "";
    paymentDateInput.value = "";
  }
}

async function handleSaveStudent() {
  const name = studentNameInput.value.trim();
  const phone = studentPhoneInput.value.trim();
  const parentPhone = parentPhoneInput.value.trim();
  const studentClass = studentClassInput.value;
  const groupId = studentGroupInput.value;
  const notes = studentNotesInput.value.trim();
  const email = studentEmailInput.value.trim();
  const password = studentPasswordInput.value.trim();

  const selectedMonth = paymentMonthInput.value;
  const isPaid = paymentStatusInput.value === "paid";
  const amount = paymentAmountInput.value.trim();
  const paymentDate = paymentDateInput.value;

  if (!validateStudentData(name, phone, email, password, isPaid, amount)) {
    return;
  }

  submitBtn.disabled = true;

  try {
    let targetStudentId;

    if (editingStudentId === null) {
      const created = await dbApi.addStudent({
        studentCode: generateNextStudentCode(),
        studentName: name,
        studentPhone: phone,
        parentPhone: parentPhone,
        studentClass: studentClass,
        groupId: groupId,
        studentNotes: notes,
        studentEmail: email,
        studentPassword: password,
        isBlocked: false,
      });
      listStudents.push(created);
      targetStudentId = created.id;
    } else {
      targetStudentId = editingStudentId;
      const updated = await dbApi.updateStudent(editingStudentId, {
        studentName: name,
        studentPhone: phone,
        parentPhone: parentPhone,
        studentClass: studentClass,
        groupId: groupId,
        studentNotes: notes,
        studentEmail: email,
        studentPassword: password,
      });
      const index = listStudents.findIndex(function (s) {
        return s.id === editingStudentId;
      });
      if (index !== -1) listStudents[index] = updated;
      resetEditMode();
    }

    await saveStudentPayment(targetStudentId, selectedMonth, isPaid, amount, paymentDate);
    recordAuditLog();

    viewMonthFilter.value = selectedMonth;
    clearForm();
    searchStudents();
  } catch (err) {
    console.error(err);
    showAlert("حدث خطأ أثناء حفظ بيانات الطالب: " + err.message);
  } finally {
    submitBtn.disabled = false;
  }
}

function editStudent(id) {
  const student = listStudents.find(function (item) {
    return item.id === id;
  });
  if (!student) return;

  studentNameInput.value = student.studentName || "";
  studentPhoneInput.value = student.studentPhone || "";
  parentPhoneInput.value = student.parentPhone || "";
  studentClassInput.value = student.studentClass || "";
  studentGroupInput.value = student.groupId || "";
  studentNotesInput.value = student.studentNotes || "";
  studentEmailInput.value = student.studentEmail || "";
  studentPasswordInput.value = student.studentPassword || "";

  paymentMonthInput.value = viewMonthFilter.value;
  loadPaymentIntoForm(id, viewMonthFilter.value);

  editingStudentId = id;
  hideAlert();

  submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> حفظ التعديل';
  submitBtn.classList.remove("btn-brand");
  submitBtn.classList.add("btn-warning");
  cancelEditBtn.classList.remove("d-none");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cancelEdit() {
  resetEditMode();
  clearForm();
  hideAlert();
}

function resetEditMode() {
  editingStudentId = null;
  submitBtn.innerHTML = '<i class="fa-solid fa-plus"></i> إضافة طالب';
  submitBtn.classList.remove("btn-warning");
  submitBtn.classList.add("btn-brand");
  cancelEditBtn.classList.add("d-none");
}

function clearForm() {
  studentNameInput.value = "";
  studentPhoneInput.value = "";
  parentPhoneInput.value = "";
  studentClassInput.value = "";
  studentGroupInput.value = "";
  studentNotesInput.value = "";
  studentEmailInput.value = "";
  studentPasswordInput.value = "";

  paymentMonthInput.value = viewMonthFilter.value || getCurrentMonth();
  paymentStatusInput.value = "unpaid";
  paymentAmountInput.value = "";
  paymentDateInput.value = "";
}

async function toggleBlockStudent(id) {
  const index = listStudents.findIndex(function (s) {
    return s.id === id;
  });
  if (index === -1) return;

  const student = listStudents[index];
  const nextState = !student.isBlocked;
  const msg = nextState
    ? `هل تريد حظر الطالب "${student.studentName}" من الدخول للمنصة؟`
    : `هل تريد فك الحظر عن الطالب "${student.studentName}"؟`;

  if (!confirm(msg)) return;

  try {
    await dbApi.setStudentBlock(id, nextState);
    listStudents[index].isBlocked = nextState;
    recordAuditLog();
    searchStudents();
  } catch (err) {
    alert("تعذر تحديث حالة الحظر: " + err.message);
  }
}

async function deleteStudent(id) {
  const student = listStudents.find(function (item) {
    return item.id === id;
  });
  if (!student) return;

  if (!confirm(`هل تريد أرشفة وإخفاء الطالب "${student.studentName}" (${student.studentCode})؟ (سيتم الاحتفاظ بمدفوعاته القديمة في التقارير المالية)`)) return;

  try {
    await dbApi.archiveStudent(id);
    const idx = listStudents.findIndex(function (item) {
      return item.id === id;
    });
    if (idx !== -1) {
      listStudents[idx].status = "archived";
      listStudents[idx].isBlocked = true;
    }

    if (editingStudentId === id) cancelEdit();
    recordAuditLog();
    searchStudents();
  } catch (err) {
    alert("تعذر أرشفة الطالب: " + err.message);
  }
}

function createStudentRow(student, selectedMonth) {
  const payment = getPaymentRecord(student.id, selectedMonth, getCurrentYear());
  const isPaid = payment && payment.isPaid;
  const group = getGroupById(student.groupId);

  const statusBadge = isPaid
    ? '<span class="badge bg-success">تم الدفع</span>'
    : '<span class="badge bg-danger">لم يدفع</span>';

  const amountText = payment && payment.amount ? `${payment.amount} ج.م` : "-";
  const emailBadge = student.studentEmail
    ? `<span class="badge bg-primary">${escapeHtml(student.studentEmail)}</span>`
    : '<span class="text-muted small">بدون حساب</span>';

  const blockBtn = student.isBlocked
    ? `<button onclick="toggleBlockStudent(${student.id})" class="btn btn-warning btn-sm" title="فك الحظر">
         <i class="fa-solid fa-unlock"></i> محظور
       </button>`
    : `<button onclick="toggleBlockStudent(${student.id})" class="btn btn-outline-danger btn-sm" title="حظر من المنصة">
         <i class="fa-solid fa-ban"></i> حظر
       </button>`;

  return `
    <tr class="${student.isBlocked ? "table-danger" : ""}">
      <td><span class="badge bg-dark">${escapeHtml(student.studentCode)}</span></td>
      <td class="fw-bold">${escapeHtml(student.studentName || "-")}</td>
      <td>
        <div>${escapeHtml(student.studentPhone || "-")}</div>
        <small class="text-muted">ولي الأمر: ${escapeHtml(student.parentPhone || "-")}</small>
      </td>
      <td>
        <div>${escapeHtml(student.studentClass || "-")}</div>
        <small class="text-success">${group ? escapeHtml(group.name) : "بدون مجموعة"}</small>
      </td>
      <td>${emailBadge}</td>
      <td>${statusBadge}</td>
      <td>${amountText}</td>
      <td>${blockBtn}</td>
      <td>
        <div class="d-flex justify-content-center gap-1">
          <button onclick="editStudent(${student.id})" class="btn btn-info btn-sm text-white" title="تعديل">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button onclick="deleteStudent(${student.id})" class="btn btn-danger btn-sm" title="أرشفة">
            <i class="fa-solid fa-box-archive"></i>
          </button>
        </div>
      </td>
    </tr>
  `;
}

function displayStudents(studentsArray) {
  if (studentsArray.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="9" class="text-muted py-4">لا يوجد طلاب مطابقون للعرض</td>
      </tr>
    `;
    return;
  }

  const selectedMonth = viewMonthFilter.value;
  let rowsHTML = "";
  for (let i = 0; i < studentsArray.length; i++) {
    rowsHTML += createStudentRow(studentsArray[i], selectedMonth);
  }
  tableBody.innerHTML = rowsHTML;
}

function searchStudents() {
  const term = searchInput.value.toLowerCase().trim();
  const groupFilter = filterGroupSelect.value;

  const filtered = getActiveStudents().filter(function (student) {
    const matchesGroup = groupFilter === "all" || String(student.groupId) === String(groupFilter);
    if (!matchesGroup) return false;

    if (term === "") return true;

    return (
      (student.studentCode || "").toLowerCase().includes(term) ||
      (student.studentName || "").toLowerCase().includes(term) ||
      (student.studentPhone || "").toLowerCase().includes(term) ||
      (student.parentPhone || "").toLowerCase().includes(term) ||
      (student.studentClass || "").toLowerCase().includes(term) ||
      (student.studentEmail || "").toLowerCase().includes(term)
    );
  });

  displayStudents(filtered);
}

// ==========================================
// 12. الحضور والغياب وتفعيل QR (Attendance)
// ==========================================
function getAttendanceRecord(studentId, date) {
  return listAttendance.find(function (a) {
    return a.studentId === studentId && a.date === date;
  });
}

async function markAttendance(studentId, date, status, method) {
  const student = listStudents.find(function (s) {
    return s.id === studentId;
  });

  try {
    const saved = await dbApi.upsertAttendance({
      studentId: studentId,
      groupId: student ? student.groupId : null,
      date: date,
      status: status,
      method: method || "يدوي",
    });

    const existingIndex = listAttendance.findIndex(function (a) {
      return a.studentId === studentId && a.date === date;
    });

    if (existingIndex !== -1) {
      listAttendance[existingIndex] = saved;
    } else {
      listAttendance.push(saved);
    }

    recordAuditLog();
    renderAttendanceSheet();
  } catch (err) {
    alert("تعذر تسجيل الحضور: " + err.message);
  }
}

function buildWhatsappAbsentUrl(student, date) {
  const rawPhone = (student.parentPhone || "").replace(/\D/g, "");
  if (!rawPhone) return null;
  const intlPhone = rawPhone.startsWith("0") ? `2${rawPhone}` : rawPhone;
  const message = `السلام عليكم ولي أمر الطالب/ة ${student.studentName} (${student.studentCode})، نحيطكم علماً بغياب الطالب/ة اليوم ${date} في منصة أ/ أسماء الجوهري للعلوم الشرعية والعربية.`;
  return `https://wa.me/${intlPhone}?text=${encodeURIComponent(message)}`;
}

function renderAttendanceSheet() {
  const selectedGroup = attendanceGroupSelect.value;
  const selectedDate = attendanceDateInput.value || getTodayDate();

  const targetStudents = getActiveStudents().filter(function (s) {
    return selectedGroup === "all" || String(s.groupId) === String(selectedGroup);
  });

  let presentCount = 0;
  let absentCount = 0;

  if (targetStudents.length === 0) {
    attendanceTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="text-muted py-4">لا يوجد طلاب في هذه المجموعة</td>
      </tr>
    `;
  } else {
    let html = "";
    for (let i = 0; i < targetStudents.length; i++) {
      const s = targetStudents[i];
      const rec = getAttendanceRecord(s.id, selectedDate);
      const group = getGroupById(s.groupId);

      let statusBadge = '<span class="badge bg-secondary">لم يُسجّل</span>';
      if (rec && rec.status === "present") {
        presentCount++;
        statusBadge = '<span class="badge bg-success">حاضر</span>';
      } else if (rec && rec.status === "absent") {
        absentCount++;
        statusBadge = '<span class="badge bg-danger">غائب</span>';
      }

      const waUrl = buildWhatsappAbsentUrl(s, selectedDate);
      const waBtn =
        rec && rec.status === "absent" && waUrl
          ? `<a href="${waUrl}" target="_blank" class="btn btn-success btn-sm">
               <i class="fa-brands fa-whatsapp"></i> إشعار ولي الأمر
             </a>`
          : '<span class="text-muted small">-</span>';

      html += `
        <tr>
          <td><span class="badge bg-dark">${escapeHtml(s.studentCode)}</span></td>
          <td class="fw-bold">${escapeHtml(s.studentName)}</td>
          <td>${escapeHtml(s.studentClass || "-")} ${group ? `<br><small class="text-success">${escapeHtml(group.name)}</small>` : ""}</td>
          <td>${statusBadge}</td>
          <td><small class="text-muted">${rec ? escapeHtml(rec.method) : "-"}</small></td>
          <td>
            <div class="btn-group btn-group-sm">
              <button onclick="markAttendance(${s.id}, '${selectedDate}', 'present', 'يدوي')" class="btn btn-outline-success">حاضر</button>
              <button onclick="markAttendance(${s.id}, '${selectedDate}', 'absent', 'يدوي')" class="btn btn-outline-danger">غائب</button>
            </div>
          </td>
          <td>${waBtn}</td>
        </tr>
      `;
    }
    attendanceTableBody.innerHTML = html;
  }

  const total = targetStudents.length;
  const rate = total > 0 ? Math.round((presentCount / total) * 100) : 0;

  attTotalCount.textContent = total;
  attPresentCount.textContent = presentCount;
  attAbsentCount.textContent = absentCount;
  attRatePercent.textContent = `${rate}%`;

  renderActiveQrIfAny();
}

async function activateSessionQr() {
  const groupId = attendanceGroupSelect.value;
  const date = attendanceDateInput.value || getTodayDate();
  const token = `ATT-${date}-${groupId}-${Math.floor(1000 + Math.random() * 9000)}`;

  try {
    const newSession = await dbApi.activateQrSession({ token, groupId, date });
    listQrSessions = listQrSessions.map(function (s) {
      return { ...s, active: false };
    });
    listQrSessions.unshift(newSession);
    recordAuditLog();
    renderActiveQrIfAny();
  } catch (err) {
    alert("تعذر تفعيل جلسة الـ QR: " + err.message);
  }
}

async function deactivateSessionQr() {
  try {
    await dbApi.deactivateAllQrSessions();
    listQrSessions = listQrSessions.map(function (s) {
      return { ...s, active: false };
    });
    activeQrCard.classList.add("d-none");
    sessionQrBox.innerHTML = "";
  } catch (err) {
    alert("تعذر إيقاف الجلسة: " + err.message);
  }
}

function renderActiveQrIfAny() {
  const activeSession = listQrSessions.find(function (s) {
    return s.active;
  });

  if (!activeSession) {
    activeQrCard.classList.add("d-none");
    return;
  }

  activeQrCard.classList.remove("d-none");
  activeQrCodeText.textContent = activeSession.token;
  sessionQrBox.innerHTML = "";

  if (typeof QRCode !== "undefined") {
    new QRCode(sessionQrBox, {
      text: activeSession.token,
      width: 190,
      height: 190,
      colorDark: "#0f5132",
      colorLight: "#ffffff",
    });
  }
}

// ==========================================
// 13. إدارة الواجبات والتصحيح (LMS Admin)
// ==========================================
async function handleAddAssignment() {
  const title = assignmentTitleInput.value.trim();
  const targetClass = assignmentClassInput.value;
  const maxScore = Number(assignmentMaxScoreInput.value);
  const dueDate = assignmentDueDateInput.value;
  const questionText = assignmentQuestionInput.value.trim();
  const file = assignmentFileInput.files[0];

  if (title === "" || (questionText === "" && !file)) {
    lmsFormAlert.textContent = "من فضلك أدخل عنوان الواجب، واكتب الأسئلة أو ارفع ملف Word.";
    lmsFormAlert.classList.remove("d-none");
    return;
  }

  if (!maxScore || maxScore <= 0) {
    lmsFormAlert.textContent = "من فضلك أدخل درجة نهائية صحيحة أكبر من صفر.";
    lmsFormAlert.classList.remove("d-none");
    return;
  }

  lmsFormAlert.classList.add("d-none");

  try {
    let attachment = null;
    if (file) {
      attachment = await dbApi.uploadFile(file, "assignments");
    }

    const created = await dbApi.addAssignment({
      title: title,
      targetClass: targetClass,
      maxScore: maxScore,
      dueDate: dueDate || "",
      questionText: questionText,
      fileName: attachment ? attachment.fileName : "",
      fileUrl: attachment ? attachment.fileUrl : "",
    });

    listAssignments.push(created);
    recordAuditLog();

    assignmentTitleInput.value = "";
    assignmentClassInput.value = "الكل";
    assignmentMaxScoreInput.value = "10";
    assignmentDueDateInput.value = "";
    assignmentQuestionInput.value = "";
    assignmentFileInput.value = "";

    renderAdminAssignments();
  } catch (err) {
    lmsFormAlert.textContent = "حدث خطأ أثناء نشر الواجب: " + err.message;
    lmsFormAlert.classList.remove("d-none");
  }
}

async function deleteAssignment(assignmentId) {
  const assignment = listAssignments.find(function (a) {
    return a.id === assignmentId;
  });
  if (!assignment) return;

  if (!confirm(`هل أنت متأكد من حذف الواجب "${assignment.title}" وجميع إجاباته؟`)) return;

  try {
    await dbApi.deleteAssignment(assignmentId);
    listAssignments = listAssignments.filter(function (a) {
      return a.id !== assignmentId;
    });
    listSubmissions = listSubmissions.filter(function (sub) {
      return sub.assignmentId !== assignmentId;
    });
    recordAuditLog();
    renderAdminAssignments();
    renderAdminSubmissions();
  } catch (err) {
    alert("تعذر حذف الواجب: " + err.message);
  }
}

function renderAdminAssignments() {
  if (listAssignments.length === 0) {
    assignmentsTableBody.innerHTML = `
      <tr>
        <td colspan="8" class="text-muted py-4">لا توجد واجبات منشورة حتى الآن</td>
      </tr>
    `;
    return;
  }

  let rowsHTML = "";
  const sorted = [...listAssignments].reverse();

  for (let i = 0; i < sorted.length; i++) {
    const item = sorted[i];
    const subCount = listSubmissions.filter(function (sub) {
      return sub.assignmentId === item.id;
    }).length;

    const fileLink = item.fileUrl
      ? `<div class="mt-1">
           <a href="${item.fileUrl}" target="_blank" class="btn btn-outline-primary btn-sm">
             <i class="fa-solid fa-file-word"></i> ${escapeHtml(item.fileName || "تحميل الملف")}
           </a>
         </div>`
      : "";

    rowsHTML += `
      <tr>
        <th scope="row">${i + 1}</th>
        <td class="fw-bold">${escapeHtml(item.title)}</td>
        <td><span class="badge bg-info text-dark">${escapeHtml(item.targetClass)}</span></td>
        <td class="text-start whitespace-pre" style="max-width: 260px;">
          ${escapeHtml(item.questionText)}
          ${fileLink}
        </td>
        <td>${item.maxScore}</td>
        <td>${escapeHtml(item.dueDate)}</td>
        <td><span class="badge bg-secondary">${subCount}</span></td>
        <td>
          <button onclick="deleteAssignment(${item.id})" class="btn btn-danger btn-sm">
            <i class="fa-solid fa-trash-can"></i> حذف
          </button>
        </td>
      </tr>
    `;
  }

  assignmentsTableBody.innerHTML = rowsHTML;
}

function renderAdminSubmissions() {
  const statusFilter = submissionStatusFilter.value;
  const filteredSubs = listSubmissions.filter(function (sub) {
    if (statusFilter === "all") return true;
    return sub.status === statusFilter;
  });

  if (filteredSubs.length === 0) {
    submissionsTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-muted py-4">لا توجد إجابات طلاب مطابقة للعرض</td>
      </tr>
    `;
    return;
  }

  let rowsHTML = "";
  const sorted = [...filteredSubs].reverse();

  for (let i = 0; i < sorted.length; i++) {
    const sub = sorted[i];
    const student = listStudents.find(function (s) {
      return s.id === sub.studentId;
    });
    const assignment = listAssignments.find(function (a) {
      return a.id === sub.assignmentId;
    });

    const studentName = student ? student.studentName : "طالب محذوف";
    const studentCode = student ? student.studentCode : "-";
    const assignmentTitle = assignment ? assignment.title : "واجب محذوف";
    const maxScore = assignment ? assignment.maxScore : 10;

    const statusBadge =
      sub.status === "graded"
        ? `<span class="badge bg-success">تم التصحيح (${sub.score} / ${maxScore})</span>`
        : '<span class="badge bg-warning text-dark">في انتظار التصحيح</span>';

    const fileLink = sub.fileUrl
      ? `<div class="mt-2">
           <a href="${sub.fileUrl}" target="_blank" class="btn btn-outline-primary btn-sm">
             <i class="fa-solid fa-file-word"></i> تحميل ملف الإجابة (${escapeHtml(sub.fileName || "ملف")})
           </a>
         </div>`
      : "";

    rowsHTML += `
      <tr>
        <th scope="row">${i + 1}</th>
        <td>
          <span class="badge bg-dark">${escapeHtml(studentCode)}</span>
          <div class="fw-bold mt-1">${escapeHtml(studentName)}</div>
        </td>
        <td>
          <div class="fw-bold">${escapeHtml(assignmentTitle)}</div>
          <small class="text-muted">التسليم: ${escapeHtml(sub.submittedAt)}</small>
        </td>
        <td class="text-start whitespace-pre" style="max-width: 280px;">
          ${escapeHtml(sub.answerText || "—")}
          ${fileLink}
        </td>
        <td>${statusBadge}</td>
        <td>
          <div class="input-group input-group-sm mb-2">
            <span class="input-group-text">الدرجة / ${maxScore}</span>
            <input
              type="number"
              min="0"
              max="${maxScore}"
              id="score-${sub.id}"
              class="form-control"
              value="${sub.score !== null && sub.score !== undefined ? sub.score : ""}"
              placeholder="الدرجة"
            >
          </div>
          <input
            type="text"
            id="feedback-${sub.id}"
            class="form-control form-control-sm mb-2"
            value="${escapeHtml(sub.teacherFeedback || "")}"
            placeholder="ملاحظة التصحيح"
          >
          <button onclick="gradeSubmission(${sub.id}, ${maxScore})" class="btn btn-brand btn-sm w-100" type="button">
            <i class="fa-solid fa-check"></i> حفظ التصحيح
          </button>
        </td>
      </tr>
    `;
  }

  submissionsTableBody.innerHTML = rowsHTML;
}

async function gradeSubmission(submissionId, maxScore) {
  const scoreInput = document.getElementById(`score-${submissionId}`);
  const feedbackInput = document.getElementById(`feedback-${submissionId}`);

  const rawScore = scoreInput.value.trim();
  if (rawScore === "" || Number(rawScore) < 0 || Number(rawScore) > maxScore) {
    alert(`من فضلك أدخل درجة صحيحة بين 0 و ${maxScore}.`);
    return;
  }

  try {
    const updated = await dbApi.gradeSubmission(submissionId, Number(rawScore), feedbackInput.value.trim());
    const index = listSubmissions.findIndex(function (sub) {
      return sub.id === submissionId;
    });
    if (index !== -1) listSubmissions[index] = updated;

    recordAuditLog();
    renderAdminSubmissions();
  } catch (err) {
    alert("تعذر حفظ التصحيح: " + err.message);
  }
}

// ==========================================
// 14. بوابة الطالب + QR Scan + رفع ملفات Word
// ==========================================
function getLoggedInStudent() {
  const savedId = sessionStorage.getItem(SESSION_KEYS.STUDENT_USER_ID);
  if (!savedId) return null;

  const student = listStudents.find(function (s) {
    return String(s.id) === String(savedId);
  });

  if (!student || student.isBlocked || student.status === "archived") {
    sessionStorage.removeItem(SESSION_KEYS.STUDENT_USER_ID);
    return null;
  }

  return student;
}

async function handleStudentLogin(event) {
  event.preventDefault();

  const email = portalEmailInput.value.trim().toLowerCase();
  const password = portalPasswordInput.value.trim();

  try {
    await refreshAllFromSupabase();
  } catch (err) {
    console.warn(err);
  }

  const matchedStudent = listStudents.find(function (student) {
    return (
      (student.studentEmail || "").toLowerCase() === email &&
      (student.studentPassword || "") === password &&
      email !== ""
    );
  });

  if (!matchedStudent) {
    portalLoginAlert.textContent = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    portalLoginAlert.classList.remove("d-none");
    return;
  }

  if (matchedStudent.isBlocked || matchedStudent.status === "archived") {
    portalLoginAlert.textContent = "تم حظر حسابك من الدخول إلى المنصة. من فضلك تواصل مع أ/ أسماء الجوهري.";
    portalLoginAlert.classList.remove("d-none");
    return;
  }

  sessionStorage.setItem(SESSION_KEYS.STUDENT_USER_ID, String(matchedStudent.id));
  portalLoginAlert.classList.add("d-none");
  portalEmailInput.value = "";
  portalPasswordInput.value = "";
  updateStudentPortalView();
}

function handleStudentLogout() {
  stopQrScanner();
  sessionStorage.removeItem(SESSION_KEYS.STUDENT_USER_ID);
  updateStudentPortalView();
}

function updateStudentPortalView() {
  const student = getLoggedInStudent();

  if (student) {
    const group = getGroupById(student.groupId);
    studentLoginCard.classList.add("d-none");
    studentPortalContent.classList.remove("d-none");

    portalStudentName.textContent = student.studentName || "";
    portalStudentCode.textContent = `الكود: ${student.studentCode}`;
    portalStudentClass.textContent = student.studentClass || "بدون صف";
    portalStudentGroup.textContent = group ? `${group.name} (${group.days} - ${group.time})` : "بدون مجموعة";

    renderStudentAssignments(student);
  } else {
    studentLoginCard.classList.remove("d-none");
    studentPortalContent.classList.add("d-none");
  }
}

function startQrScanner() {
  if (typeof Html5Qrcode === "undefined") {
    showQrFeedback("مكتبة الكاميرا غير محملة. تأكد من الاتصال بالإنترنت أو استخدم الإدخال اليدوي.", "danger");
    return;
  }

  qrScanFeedback.classList.add("d-none");
  startScanBtn.classList.add("d-none");
  stopScanBtn.classList.remove("d-none");

  html5QrScanner = new Html5Qrcode("qrReader");
  html5QrScanner
    .start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 220, height: 220 } },
      function (decodedText) {
        stopQrScanner();
        processScannedQrToken(decodedText);
      },
      function () {}
    )
    .catch(function () {
      stopQrScanner();
      showQrFeedback("تعذر فتح الكاميرا (تحتاج رابط HTTPS على الموبايل). يمكنك إدخال كود الجلسة يدوياً بالأسفل.", "warning");
    });
}

function stopQrScanner() {
  startScanBtn.classList.remove("d-none");
  stopScanBtn.classList.add("d-none");

  if (html5QrScanner) {
    html5QrScanner
      .stop()
      .then(function () {
        html5QrScanner.clear();
        html5QrScanner = null;
      })
      .catch(function () {
        html5QrScanner = null;
      });
  }
}

function submitManualQrCode() {
  const token = manualQrCodeInput.value.trim();
  if (!token) {
    showQrFeedback("من فضلك أدخل كود الجلسة أولاً.", "warning");
    return;
  }
  processScannedQrToken(token);
}

async function processScannedQrToken(token) {
  const student = getLoggedInStudent();
  if (!student) return;

  try {
    const activeSessions = await dbApi.getActiveQrSessions();
    const matchedSession = activeSessions.find(function (s) {
      return s.token === token && s.active;
    });

    if (!matchedSession) {
      showQrFeedback("كود الـ QR غير صالح أو تم إيقاف الجلسة من قِبل الميس.", "danger");
      return;
    }

    if (matchedSession.groupId !== "all" && String(student.groupId) !== String(matchedSession.groupId)) {
      showQrFeedback("هذا الكود خاص بمجموعة أخرى غير مجموعتك المسجل بها.", "danger");
      return;
    }

    await markAttendance(student.id, matchedSession.date, "present", "QR Scan");
    manualQrCodeInput.value = "";
    showQrFeedback(`تم تسجيل حضورك بنجاح يا ${student.studentName} (${student.studentCode}) بتاريخ ${matchedSession.date}.`, "success");
  } catch (err) {
    showQrFeedback("حدث خطأ أثناء التحقق من كود الحضور: " + err.message, "danger");
  }
}

function showQrFeedback(message, type) {
  qrScanFeedback.className = `alert alert-${type} mb-3`;
  qrScanFeedback.textContent = message;
  qrScanFeedback.classList.remove("d-none");
}

function renderStudentAssignments(student) {
  const myAssignments = listAssignments
    .filter(function (assignment) {
      return assignment.targetClass === "الكل" || assignment.targetClass === student.studentClass;
    })
    .reverse();

  if (myAssignments.length === 0) {
    portalAssignmentsContainer.innerHTML = `
      <div class="col-12">
        <div class="alert alert-info text-center">لا توجد واجبات مطلوبة لصفك الدراسي حالياً.</div>
      </div>
    `;
    return;
  }

  let cardsHTML = "";

  for (let i = 0; i < myAssignments.length; i++) {
    const assignment = myAssignments[i];
    const mySubmission = listSubmissions.find(function (sub) {
      return sub.assignmentId === assignment.id && sub.studentId === student.id;
    });

    const teacherFileBtn = assignment.fileUrl
      ? `<div class="mt-2">
           <a href="${assignment.fileUrl}" target="_blank" class="btn btn-outline-primary btn-sm">
             <i class="fa-solid fa-file-word"></i> تحميل ملف الواجب (${escapeHtml(assignment.fileName || "ملف")})
           </a>
         </div>`
      : "";

    let submissionBlock = "";

    if (!mySubmission) {
      submissionBlock = `
        <div class="mt-3">
          <label for="answer-${assignment.id}" class="form-label fw-bold">اكتب إجابتك هنا:</label>
          <textarea id="answer-${assignment.id}" class="form-control mb-2" rows="2" placeholder="اكتب حلك أو ارفع ملف Word..."></textarea>
          <div class="mb-2">
            <label for="answerFile-${assignment.id}" class="form-label small text-muted">رفع ملف Word / PDF بالإجابة (اختياري):</label>
            <input type="file" id="answerFile-${assignment.id}" class="form-control form-control-sm" accept=".doc,.docx,.pdf">
          </div>
          <button onclick="submitStudentAnswer(${assignment.id})" class="btn btn-brand btn-sm" type="button">
            <i class="fa-solid fa-paper-plane"></i> إرسال الإجابة لأ/ أسماء الجوهري
          </button>
        </div>
      `;
    } else if (mySubmission.status === "pending") {
      const subFile = mySubmission.fileUrl
        ? `<div class="mt-2"><a href="${mySubmission.fileUrl}" target="_blank" class="btn btn-outline-secondary btn-sm"><i class="fa-solid fa-file-word"></i> ${escapeHtml(mySubmission.fileName || "ملف الإجابة")}</a></div>`
        : "";
      submissionBlock = `
        <div class="mt-3 p-3 bg-light rounded border">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <strong class="text-secondary">إجابتك المرسلة:</strong>
            <span class="badge bg-warning text-dark">في انتظار التصحيح</span>
          </div>
          <p class="mb-0 whitespace-pre">${escapeHtml(mySubmission.answerText || "تم إرفاق ملف")}</p>
          ${subFile}
        </div>
      `;
    } else {
      const subFile = mySubmission.fileUrl
        ? `<div class="mt-2"><a href="${mySubmission.fileUrl}" target="_blank" class="btn btn-outline-secondary btn-sm"><i class="fa-solid fa-file-word"></i> ${escapeHtml(mySubmission.fileName || "ملف الإجابة")}</a></div>`
        : "";
      submissionBlock = `
        <div class="mt-3 p-3 bg-light rounded border border-success">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <strong class="text-secondary">إجابتك المرسلة:</strong>
            <span class="badge bg-success fs-6">الدرجة: ${mySubmission.score} / ${assignment.maxScore}</span>
          </div>
          <p class="mb-1 whitespace-pre">${escapeHtml(mySubmission.answerText || "تم إرفاق ملف")}</p>
          ${subFile}
          ${
            mySubmission.teacherFeedback
              ? `<div class="alert alert-success py-2 mt-2 mb-0"><strong>ملاحظة التصحيح:</strong> ${escapeHtml(mySubmission.teacherFeedback)}</div>`
              : ""
          }
        </div>
      `;
    }

    cardsHTML += `
      <div class="col-md-6">
        <div class="card shadow-sm h-100">
          <div class="card-header bg-white d-flex justify-content-between align-items-center">
            <h6 class="mb-0 fw-bold text-success">${escapeHtml(assignment.title)}</h6>
            <span class="badge bg-secondary">الدرجة: ${assignment.maxScore}</span>
          </div>
          <div class="card-body">
            <small class="text-muted d-block mb-2">
              <i class="fa-regular fa-calendar"></i> آخر موعد: ${escapeHtml(assignment.dueDate)}
            </small>
            <div class="p-3 bg-light rounded whitespace-pre">${escapeHtml(assignment.questionText || "راجع الملف المرفق")}</div>
            ${teacherFileBtn}
            ${submissionBlock}
          </div>
        </div>
      </div>
    `;
  }

  portalAssignmentsContainer.innerHTML = cardsHTML;
}

async function submitStudentAnswer(assignmentId) {
  const student = getLoggedInStudent();
  if (!student) return;

  const answerInput = document.getElementById(`answer-${assignmentId}`);
  const fileInput = document.getElementById(`answerFile-${assignmentId}`);
  const answerText = answerInput.value.trim();
  const file = fileInput.files[0];

  if (answerText === "" && !file) {
    alert("من فضلك اكتب إجابتك أو ارفع ملف Word قبل الإرسال.");
    return;
  }

  try {
    let attachment = null;
    if (file) {
      attachment = await dbApi.uploadFile(file, "submissions");
    }

    const created = await dbApi.addSubmission({
      assignmentId: assignmentId,
      studentId: student.id,
      answerText: answerText,
      fileName: attachment ? attachment.fileName : "",
      fileUrl: attachment ? attachment.fileUrl : "",
    });

    listSubmissions.push(created);
    renderStudentAssignments(student);
  } catch (err) {
    alert("حدث خطأ أثناء إرسال الإجابة: " + err.message);
  }
}

// تشغيل التطبيق
initApp();