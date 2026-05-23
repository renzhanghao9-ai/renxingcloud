const STORAGE_KEY = "split_leather_wms_v1";

const SPEC_CATEGORIES = [
  "大规格牛二层",
  "中规格牛二层",
  "小规格牛二层",
  "次废料 / 不合格料",
];

const VOICE_SCENE_LABELS = {
  sorting: "规格分选",
  measuring: "全量量尺",
  leather_issue: "皮料领用",
  chemical_issue: "化料领用",
};

const VOICE_LEATHER_TYPE_TO_SPEC = {
  large: "大规格牛二层",
  medium: "中规格牛二层",
  small: "小规格牛二层",
  waste: "次废料 / 不合格料",
};

const VOICE_LEATHER_ALIASES = {
  large: ["大皮", "大规格牛二层"],
  medium: ["中皮", "中规格牛二层"],
  small: ["小皮", "小规格牛二层"],
  waste: ["废皮", "废料", "次品", "次废料", "不合格料"],
};

const VOICE_CN_DIGITS = {
  零: 0,
  〇: 0,
  一: 1,
  二: 2,
  两: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};

const CHEMICAL_CATEGORIES = [
  "染料类",
  "颜料膏类",
  "树脂类",
  "加脂剂类",
  "复鞣剂类",
  "涂饰剂类",
  "手感剂类",
  "固化剂类",
  "助剂类",
  "防霉剂类",
  "包装辅料类",
  "其他",
];

const ALL_ROLES = ["admin", "operator", "manager"];

const MENU = [
  { id: "dashboard", label: "首页看板", roles: ALL_ROLES },
  {
    label: "皮料管理",
    roles: ALL_ROLES,
    children: [
      { id: "leatherPurchase", label: "皮料采购", roles: ["admin", "manager"] },
      { id: "batches", label: "采购批次", roles: ["admin", "manager"] },
      { id: "rawInventory", label: "原料暂存仓", roles: ["admin", "manager"] },
      { id: "sorting", label: "规格分选", roles: ["admin", "operator"] },
      { id: "fullMeasuring", label: "全量量尺", roles: ["admin", "operator"] },
      { id: "finishedInventory", label: "分选库存仓", roles: ALL_ROLES },
      { id: "transactions", label: "皮料库存流水", roles: ["admin", "manager"] },
    ],
  },
  {
    label: "化料管理",
    roles: ALL_ROLES,
    children: [
      { id: "chemicalMaterials", label: "化料资料", roles: ["admin", "manager"] },
      { id: "chemicalInbound", label: "化料入库", roles: ["admin", "operator"] },
      { id: "chemicalInventory", label: "化料库存", roles: ALL_ROLES },
      { id: "chemicalIssue", label: "化料领用", roles: ["admin", "operator"] },
      { id: "chemicalTransactions", label: "化料库存流水", roles: ["admin", "manager"] },
      { id: "chemicalLowStock", label: "低库存提醒", roles: ALL_ROLES },
    ],
  },
  {
    label: "生产管理",
    roles: ALL_ROLES,
    children: [
      { id: "productionOrders", label: "生产单", roles: ALL_ROLES },
      { id: "leatherIssue", label: "皮料发料", roles: ["admin", "operator"] },
      { id: "productionChemicalIssue", label: "化料领用", roles: ["admin", "operator"] },
      { id: "productionReturns", label: "成品回库", roles: ["admin", "operator"] },
      { id: "productionLoss", label: "生产损耗", roles: ALL_ROLES },
    ],
  },
  {
    label: "成本核算",
    roles: ["admin", "manager"],
    children: [
      { id: "batchCosts", label: "批次成本", roles: ["admin", "manager"] },
      { id: "productionCosts", label: "生产单成本", roles: ["admin", "manager"] },
      { id: "unitCosts", label: "单尺成本", roles: ["admin", "manager"] },
      { id: "profitAnalysis", label: "利润分析", roles: ["admin", "manager"] },
    ],
  },
  {
    label: "系统管理",
    roles: ["admin", "manager"],
    children: [
      { id: "users", label: "用户管理", roles: ["admin"] },
      { id: "auditLogs", label: "操作日志", roles: ["admin", "manager"] },
      { id: "permissionSettings", label: "权限设置", roles: ["admin"] },
    ],
  },
];

const ROLE_LABELS = {
  admin: "管理员",
  operator: "仓库操作员",
  manager: "老板 / 管理者",
};

const app = document.querySelector("#app");

let state = loadState();
let currentUser = getSavedUser();
let currentPage = "dashboard";
let leatherPurchaseView = "purchase";

function createInitialState() {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: 1,
        username: "admin",
        password: "admin123",
        realName: "系统管理员",
        role: "admin",
        phone: "",
        status: "enabled",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 2,
        username: "warehouse",
        password: "123456",
        realName: "仓库操作员",
        role: "operator",
        phone: "",
        status: "enabled",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 3,
        username: "boss",
        password: "123456",
        realName: "老板",
        role: "manager",
        phone: "",
        status: "enabled",
        createdAt: now,
        updatedAt: now,
      },
    ],
    suppliers: [
      {
        id: 1,
        supplierName: "示例供应商",
        contactName: "张经理",
        phone: "13800000000",
        remark: "可删除或修改的演示资料",
        createdBy: 1,
        createdAt: now,
        updatedAt: now,
      },
    ],
    purchaseBatches: [],
    rawInventory: [],
    sortingRecords: [],
    sortingItems: [],
    measuringRecords: [],
    finishedInventory: [],
    inventoryTransactions: [],
    chemicalMaterials: [],
    chemicalReceipts: [],
    chemicalInventory: [],
    chemicalIssues: [],
    chemicalTransactions: [],
    productionOrders: [],
    productionLeatherIssues: [],
    productionReturns: [],
    auditLogs: [],
    counters: {
      purchaseBatch: 1,
      inventory: 1,
      transaction: 1,
      chemicalMaterial: 1,
      chemicalReceipt: 1,
      chemicalIssue: 1,
      chemicalTransaction: 1,
      productionOrder: 1,
      leatherIssue: 1,
      productionReturn: 1,
    },
  };
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    const initial = createInitialState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  return normalizeState(JSON.parse(saved));
}

function normalizeState(savedState) {
  const initial = createInitialState();
  const merged = { ...initial, ...savedState };
  [
    "users",
    "suppliers",
    "purchaseBatches",
    "rawInventory",
    "sortingRecords",
    "sortingItems",
    "measuringRecords",
    "finishedInventory",
    "inventoryTransactions",
    "chemicalMaterials",
    "chemicalReceipts",
    "chemicalInventory",
    "chemicalIssues",
    "chemicalTransactions",
    "productionOrders",
    "productionLeatherIssues",
    "productionReturns",
    "auditLogs",
  ].forEach((key) => {
    merged[key] = Array.isArray(savedState[key]) ? savedState[key] : initial[key];
  });
  merged.counters = { ...initial.counters, ...(savedState.counters || {}) };
  merged.finishedInventory.forEach((inventory) => {
    if (inventory.availableWeightKg === undefined || inventory.availableWeightKg === null) {
      inventory.availableWeightKg = estimateAvailableWeightKg(inventory);
    }
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  return merged;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getSavedUser() {
  const userId = Number(sessionStorage.getItem("split_leather_current_user"));
  if (!userId) return null;
  return state.users.find((user) => user.id === userId) || null;
}

function setCurrentUser(user) {
  currentUser = user;
  if (user) {
    sessionStorage.setItem("split_leather_current_user", String(user.id));
  } else {
    sessionStorage.removeItem("split_leather_current_user");
  }
}

function nextId(collectionName) {
  const rows = state[collectionName];
  return rows.length ? Math.max(...rows.map((row) => row.id)) + 1 : 1;
}

function formatDate(value) {
  if (!value) return "-";
  return String(value).slice(0, 10);
}

function formatDateTime(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

function money(value) {
  return Number(value || 0).toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function number(value, digits = 2) {
  return Number(value || 0).toLocaleString("zh-CN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function toNumber(value) {
  const result = Number(value);
  return Number.isFinite(result) ? result : 0;
}

function optionalNumber(value) {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  return toNumber(value);
}

function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function formatHumidity(value) {
  return value === null || value === undefined || value === "" ? "-" : `${number(value)}%`;
}

function getSupplier(id) {
  return state.suppliers.find((supplier) => supplier.id === Number(id));
}

function getBatch(id) {
  return state.purchaseBatches.find((batch) => batch.id === Number(id));
}

function getRawByBatch(batchId) {
  return state.rawInventory.find((item) => item.batchId === Number(batchId));
}

function getProductionOrder(id) {
  return state.productionOrders.find((order) => order.id === Number(id));
}

function getInventorySqftPerKg(inventory) {
  const explicitRate = toNumber(inventory?.sqftPerKg);
  if (explicitRate > 0) return explicitRate;
  const weight = toNumber(inventory?.weightKg);
  return weight > 0 ? toNumber(inventory?.totalAreaSqft) / weight : 0;
}

function estimateAvailableWeightKg(inventory) {
  const availableArea = toNumber(inventory?.availableAreaSqft);
  const sqftPerKg = getInventorySqftPerKg(inventory);
  if (sqftPerKg > 0) return availableArea / sqftPerKg;
  return toNumber(inventory?.weightKg);
}

function getAvailableInventoryWeightKg(inventory) {
  if (inventory?.availableWeightKg !== undefined && inventory?.availableWeightKg !== null) {
    return toNumber(inventory.availableWeightKg);
  }
  return estimateAvailableWeightKg(inventory);
}

function getBatchTotalWeightKg(batchId) {
  const raw = getRawByBatch(batchId);
  if (!raw) return 0;
  return toNumber(raw.weightKg);
}

function getBatchSortedWeightKg(batchId) {
  return state.sortingItems
    .filter((item) => item.batchId === Number(batchId))
    .reduce((sum, item) => sum + toNumber(item.weightKg), 0);
}

function getBatchRemainingWeightKg(batchId) {
  const totalWeight = getBatchTotalWeightKg(batchId);
  if (totalWeight <= 0) return 0;
  return Math.max(totalWeight - getBatchSortedWeightKg(batchId), 0);
}

function getPendingMeasureItems(batchId) {
  const measuredItemIds = new Set(
    state.measuringRecords
      .filter((record) => record.batchId === Number(batchId) && ["已提交", "已转库存"].includes(record.status))
      .map((record) => record.sortingItemId),
  );
  return state.sortingItems
    .filter((item) => item.batchId === Number(batchId))
    .filter((item) => !measuredItemIds.has(item.id));
}

function getReadyTransferRecords(batchId) {
  return state.measuringRecords.filter(
    (record) => record.batchId === Number(batchId) && record.status === "已提交",
  );
}

function getInventoryUnitCostLabel(item) {
  return item.costConfirmedAt ? "手工确认成本" : "单尺成本";
}

function isSortingFinished(batchId) {
  const raw = getRawByBatch(batchId);
  return raw && ["已分选", "已转出"].includes(raw.status);
}

function getBatchProgress(batchId) {
  const totalWeight = getBatchTotalWeightKg(batchId);
  const sortedWeight = getBatchSortedWeightKg(batchId);
  const sortingPercent = totalWeight > 0 ? Math.min((sortedWeight / totalWeight) * 100, 100) : (sortedWeight > 0 ? 100 : 0);
  const items = state.sortingItems.filter((item) => item.batchId === Number(batchId));
  const measured = state.measuringRecords.filter((item) => item.batchId === Number(batchId) && ["已提交", "已转库存"].includes(item.status));
  const measuredItemIds = new Set(measured.map((item) => item.sortingItemId));
  const measuredCount = items.filter((item) => measuredItemIds.has(item.id)).length;
  const measurePercent = items.length > 0 ? Math.min((measuredCount / items.length) * 100, 100) : 0;
  return {
    totalWeight,
    sortedWeight,
    remainingWeight: Math.max(totalWeight - sortedWeight, 0),
    sortingPercent,
    sortingPercentText: `${Math.round(sortingPercent)}%`,
    totalMeasureItems: items.length,
    measuredCount,
    remainingMeasureCount: Math.max(items.length - measuredCount, 0),
    measurePercent,
    measurePercentText: `${Math.round(measurePercent)}%`,
  };
}

function progressBar(percent, label, meta = "") {
  const safePercent = Math.max(0, Math.min(Number(percent) || 0, 100));
  return `
    <div class="progress-block">
      <div class="progress-head">
        <span>${label}</span>
        <strong>${Math.round(safePercent)}%</strong>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width: ${safePercent}%"></div></div>
      ${meta ? `<div class="progress-meta">${meta}</div>` : ""}
    </div>
  `;
}

function refreshBatchProgress(batchId) {
  const batch = getBatch(batchId);
  const raw = getRawByBatch(batchId);
  if (!batch || !raw) return;

  const hasSortingItems = state.sortingItems.some((item) => item.batchId === Number(batchId));
  const pendingMeasureItems = getPendingMeasureItems(batchId);
  const readyTransferRecords = getReadyTransferRecords(batchId);
  const hasPendingCostRecords = readyTransferRecords.length > 0;
  const hasUnmeasuredItems = pendingMeasureItems.length > 0;

  if (raw.status === "已转出") {
    batch.batchStatus = "已入分选库存";
  } else if (hasPendingCostRecords) {
    batch.batchStatus = "待确认成本";
  } else if (isSortingFinished(batchId) && hasUnmeasuredItems) {
    batch.batchStatus = "待量尺";
  } else if (hasSortingItems) {
    batch.batchStatus = "分选中";
  } else {
    batch.batchStatus = "待分选";
  }
  batch.updatedAt = new Date().toISOString();
}

function getMenuPages(items = MENU) {
  return items.flatMap((item) => (item.children ? getMenuPages(item.children) : [item]));
}

function getVisibleMenu() {
  if (!currentUser) return [];
  return MENU.map((item) => {
    if (!item.roles.includes(currentUser.role)) return null;
    if (!item.children) return item;
    const children = item.children.filter((child) => child.roles.includes(currentUser.role));
    return children.length ? { ...item, children } : null;
  }).filter(Boolean);
}

function getDashboardModuleTarget(item) {
  const preferredPageIds = {
    皮料管理: "finishedInventory",
    化料管理: "chemicalInventory",
    生产管理: "productionOrders",
    成本核算: "productionCosts",
    系统管理: "users",
  };
  return item.children.find((child) => child.id === preferredPageIds[item.label]) || item.children[0];
}

function uiIcon(name) {
  const icons = {
    shield: `<path d="M12 3 20 6v5c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6l8-3Z"/><path d="m12 7 1.4 2.9 3.2.4-2.3 2.2.6 3.2-2.9-1.5-2.9 1.5.6-3.2-2.3-2.2 3.2-.4L12 7Z"/>`,
    home: `<path d="m4 11 8-7 8 7"/><path d="M6.5 10v9h11v-9"/><path d="M10 19v-5h4v5"/>`,
    leather: `<path d="M7 5c1.8-1.8 3.5-.5 5-2 1.4 1.6 3.2.3 5 2-.6 2.2 1.3 3.4 1.1 5.2-.2 1.8-2.1 2.5-1.5 4.8-2.2.5-2.8 2.4-4.6 2.4-1.9 0-2.4-1.9-4.6-2.4.6-2.3-1.3-3-1.5-4.8C5.7 8.4 7.6 7.2 7 5Z"/>`,
    flask: `<path d="M10 3h4"/><path d="M10 3v5l-5 8a3 3 0 0 0 2.6 4.5h8.8A3 3 0 0 0 19 16l-5-8V3"/><path d="M7.8 14h8.4"/>`,
    factory: `<path d="M4 20V9l5 3V9l5 3V5h4v15H4Z"/><path d="M7 20v-3h3v3"/><path d="M14 16h2"/><path d="M14 12h2"/>`,
    chart: `<path d="M12 3v9l7.8 4.5A9 9 0 1 1 12 3Z"/><path d="M14 3.2A9 9 0 0 1 21 12h-7V3.2Z"/>`,
    gear: `<circle cx="12" cy="12" r="3"/><path d="M19 13.5v-3l-2-.5-.8-1.8 1-1.8-2.1-2.1-1.8 1L11.5 4h-3l-.5 2-1.8.8-1.8-1L2.3 7.9l1 1.8L2.8 11.5v3l2 .5.8 1.8-1 1.8 2.1 2.1 1.8-1 1.8.5h3l.5-2 1.8-.8 1.8 1 2.1-2.1-1-1.8.5-1.8Z"/>`,
    search: `<circle cx="11" cy="11" r="6"/><path d="m20 20-4.2-4.2"/>`,
    bell: `<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"/><path d="M10 21h4"/>`,
    expand: `<path d="M8 3H3v5"/><path d="M16 3h5v5"/><path d="M21 16v5h-5"/><path d="M3 16v5h5"/>`,
    clipboard: `<path d="M9 4h6"/><path d="M9 3h6v3H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="M8 10h8"/><path d="M8 14h8"/><path d="M8 18h5"/>`,
    check: `<path d="M9 11 12 14 20 6"/><path d="M20 12v7H4V5h11"/>`,
    ruler: `<path d="m4 17 13-13 3 3L7 20H4v-3Z"/><path d="m13 8 3 3"/><path d="m10 11 2 2"/><path d="m7 14 2 2"/>`,
    layers: `<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m5 12 7 4 7-4"/><path d="m5 16 7 4 7-4"/>`,
    weight: `<path d="M7 8h10l2 12H5L7 8Z"/><path d="M9 8a3 3 0 1 1 6 0"/><path d="M12 11v5"/><path d="M9.5 13.5h5"/>`,
    money: `<path d="M7 4h10l3 5-8 12L4 9l3-5Z"/><path d="M8 9h8"/><path d="m9 12 3 3 3-3"/><path d="M12 9v8"/>`,
    coins: `<ellipse cx="8" cy="7" rx="4" ry="2.5"/><path d="M4 7v4c0 1.4 1.8 2.5 4 2.5s4-1.1 4-2.5V7"/><ellipse cx="16" cy="13" rx="4" ry="2.5"/><path d="M12 13v4c0 1.4 1.8 2.5 4 2.5s4-1.1 4-2.5v-4"/>`,
    arrow: `<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>`,
    truck: `<path d="M3 6h11v10H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>`,
    mic: `<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/><path d="M8 22h8"/>`,
  };
  return `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.layers}</svg>`;
}

function menuIconName(label) {
  return {
    首页看板: "home",
    皮料管理: "leather",
    化料管理: "flask",
    生产管理: "factory",
    成本核算: "chart",
    系统管理: "gear",
  }[label] || "layers";
}

function getDashboardModuleMeta(label) {
  return {
    皮料管理: { icon: "leather", subtitle: "皮料采购与库存管理", tone: "leather" },
    化料管理: { icon: "flask", subtitle: "化料库存与领用管理", tone: "chemical" },
    生产管理: { icon: "factory", subtitle: "生产执行与成品管理", tone: "production" },
    成本核算: { icon: "chart", subtitle: "成本分析与利润管理", tone: "cost" },
    系统管理: { icon: "gear", subtitle: "系统配置与权限管理", tone: "system" },
  }[label] || { icon: "layers", subtitle: "进入模块", tone: "" };
}

function renderDashboardModuleEntries(metrics) {
  const moduleMetrics = {
    皮料管理: [
      { label: "今日采购批次", value: metrics.todayPurchaseCount, unit: "批" },
      { label: "待分选批次", value: metrics.pendingSortingCount, unit: "批" },
      { label: "待量尺批次", value: metrics.pendingMeasuringCount, unit: "批" },
      { label: "当前可用面积", value: number(metrics.leatherAvailableArea), unit: "平方尺" },
    ],
    化料管理: [
      { label: "化料库存金额", value: money(metrics.chemicalStockAmount), unit: "元" },
      { label: "低库存预警数", value: metrics.lowChemicalStockCount, unit: "项" },
      { label: "本月化料入库次数", value: metrics.monthChemicalReceiptCount, unit: "次" },
      { label: "本月化料领用次数", value: metrics.monthChemicalIssueCount, unit: "次" },
    ],
    生产管理: [
      { label: "待完工生产单", value: metrics.openProductionOrderCount, unit: "单" },
      { label: "本月已开生产单", value: metrics.monthProductionOrderCount, unit: "单" },
      { label: "待成品回库数", value: metrics.pendingProductionReturnCount, unit: "单" },
      { label: "本月平均生产损耗率", value: metrics.monthAverageLossRate, unit: "%" },
    ],
    成本核算: [
      { label: "皮料库存金额", value: money(metrics.leatherStockAmount), unit: "元" },
      { label: "化料库存金额", value: money(metrics.chemicalStockAmount), unit: "元" },
      { label: "本月平均单尺成本", value: metrics.monthAverageUnitCost, unit: "元/尺" },
      { label: "本月利润 / 毛利", value: "待接入", unit: "" },
    ],
  };
  const visibleModuleLabels = new Set(Object.keys(moduleMetrics));
  const modules = getVisibleMenu().filter((item) => item.children && visibleModuleLabels.has(item.label));
  return `
    <section class="dashboard-modules">
      ${modules.map((item) => {
        const target = getDashboardModuleTarget(item);
        const meta = getDashboardModuleMeta(item.label);
        return `
          <article class="dashboard-module ${meta.tone}">
            <div class="dashboard-module-head">
              <span class="dashboard-module-icon">${uiIcon(meta.icon)}</span>
              <div>
                <strong>${item.label}</strong>
                <small>${meta.subtitle}</small>
              </div>
            </div>
            <div class="dashboard-module-metrics">
              ${moduleMetrics[item.label].map((metric) => `
                <div class="dashboard-module-kpi">
                  <small>${metric.label}</small>
                  <strong>${metric.value}</strong>
                  ${metric.unit ? `<em>${metric.unit}</em>` : ""}
                </div>
              `).join("")}
            </div>
            <button class="dashboard-module-enter" data-jump="${target.id}">
              <span>进入模块</span>
              ${uiIcon("arrow")}
            </button>
          </article>
        `;
      }).join("")}
    </section>
  `;
}

function getPageMenuItem(pageId) {
  return getMenuPages().find((item) => item.id === pageId);
}

function canAccess(pageId) {
  const page = getPageMenuItem(pageId);
  return page && currentUser && page.roles.includes(currentUser.role);
}

function statusBadge(status) {
  const color = {
    待分选: "amber",
    分选中: "blue",
    待量尺: "amber",
    量尺中: "blue",
    待确认成本: "blue",
    已入分选库存: "green",
    已关闭: "green",
    已作废: "red",
    未分选: "amber",
    已分选: "blue",
    已转出: "green",
    可用: "green",
    锁定: "amber",
    已用完: "red",
    库存不足: "red",
    无库存: "red",
    启用: "green",
    停用: "red",
    待领料: "amber",
    生产中: "blue",
    待回库: "amber",
    已领用: "green",
    已退料: "amber",
    已回库: "green",
    已结算: "green",
    异常: "red",
    已完成: "green",
    草稿: "amber",
    已提交: "green",
    已转库存: "green",
  }[status] || "";
  return `<span class="badge ${color}">${status || "-"}</span>`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function addAuditLog(moduleName, action, targetTable, targetId, beforeData, afterData) {
  const now = new Date().toISOString();
  state.auditLogs.unshift({
    id: nextId("auditLogs"),
    userId: currentUser?.id || 0,
    userName: currentUser?.realName || "未知用户",
    moduleName,
    action,
    targetTable,
    targetId,
    beforeData,
    afterData,
    createdAt: now,
  });
}

function addTransaction({
  inventoryType,
  inventoryId,
  batchId,
  actionType,
  direction,
  weightChangeKg,
  areaChangeSqft,
  beforeData,
  afterData,
  remark,
  transactionType = "",
  leatherType = "",
  beforeAreaSqft = null,
  afterAreaSqft = null,
  beforeWeightKg = null,
  afterWeightKg = null,
  relatedOrderType = "",
  relatedOrderId = null,
}) {
  const transactionNo = `TX${today().replaceAll("-", "")}${String(state.counters.transaction++).padStart(4, "0")}`;
  const now = new Date().toISOString();
  state.inventoryTransactions.unshift({
    id: nextId("inventoryTransactions"),
    transactionNo,
    inventoryType,
    inventoryId,
    batchId,
    actionType,
    direction,
    weightChangeKg: toNumber(weightChangeKg),
    areaChangeSqft: toNumber(areaChangeSqft),
    transactionType: transactionType || actionType,
    leatherType,
    beforeAreaSqft: beforeAreaSqft === null ? null : toNumber(beforeAreaSqft),
    afterAreaSqft: afterAreaSqft === null ? null : toNumber(afterAreaSqft),
    beforeWeightKg: beforeWeightKg === null ? null : toNumber(beforeWeightKg),
    afterWeightKg: afterWeightKg === null ? null : toNumber(afterWeightKg),
    relatedOrderType,
    relatedOrderId,
    beforeData,
    afterData,
    operatedBy: currentUser?.id || 0,
    operatedByName: currentUser?.realName || "未知用户",
    operatorId: currentUser?.id || 0,
    operatedAt: now,
    createdAt: now,
    remark: remark || "",
  });
}

function addChemicalTransaction({
  inventoryId,
  materialId,
  actionType,
  direction,
  quantityChange,
  unit,
  amountChange,
  beforeData,
  afterData,
  remark,
}) {
  const material = getChemicalMaterial(materialId);
  const transactionNo = `CTX${today().replaceAll("-", "")}${String(state.counters.chemicalTransaction++).padStart(4, "0")}`;
  state.chemicalTransactions.unshift({
    id: nextId("chemicalTransactions"),
    transactionNo,
    inventoryId,
    materialId,
    chemicalCode: material?.chemicalCode || "-",
    chemicalName: material?.chemicalName || "-",
    actionType,
    direction,
    quantityChange: toNumber(quantityChange),
    unit: unit || material?.defaultUnit || "",
    amountChange: toNumber(amountChange),
    beforeData,
    afterData,
    operatedBy: currentUser?.id || 0,
    operatedByName: currentUser?.realName || "未知用户",
    operatedAt: new Date().toISOString(),
    remark: remark || "",
  });
}

function render() {
  if (!currentUser) {
    renderLogin();
    return;
  }
  if (!canAccess(currentPage)) {
    currentPage = "dashboard";
  }

  const visibleMenu = getVisibleMenu();
  const visiblePages = getMenuPages(visibleMenu);
  const active = visiblePages.find((item) => item.id === currentPage) || visiblePages[0];
  currentPage = active.id;

  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">${uiIcon("shield")}</div>
          <div class="brand-title">任行皮革云管理系统</div>
          <div class="brand-subtitle">${currentUser.role === "operator" ? "皮料 · 化料 · 生产操作端" : "皮料库存 · 化料库存 · 生产管理 · 成本核算"}</div>
        </div>
        <nav class="nav">
          ${visibleMenu
            .map((item) => renderMenuItem(item))
            .join("")}
        </nav>
        <div class="user-box">
          <span class="user-avatar">${escapeHtml((currentUser.role === "admin" ? "管" : currentUser.realName || "管").slice(0, 1))}</span>
          <div>
            <strong>${escapeHtml(currentUser.role === "admin" ? "管理员" : currentUser.realName)}</strong>
            <small>${currentUser.role === "admin" ? "超级管理员" : ROLE_LABELS[currentUser.role]}</small>
          </div>
          <button class="user-menu" id="logoutBtn" title="退出登录">⌄</button>
        </div>
      </aside>
      <section class="content">
        <header class="topbar">
          <div class="page-title">
            <h2>${active.label}</h2>
            <p>${pageSubtitle(currentPage)}</p>
          </div>
          <div class="topbar-tools">
            <button aria-label="搜索">${uiIcon("search")}</button>
            <button class="notify-tool" aria-label="通知">${uiIcon("bell")}<b>12</b></button>
            <button aria-label="全屏">${uiIcon("expand")}</button>
            <button class="factory-switch">任行皮革（演示工厂）<span>⌄</span></button>
          </div>
        </header>
        <main class="main">${renderPage(currentPage)}</main>
      </section>
    </div>
  `;

  document.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.page === "leatherPurchase" && currentUser.role === "admin") {
        leatherPurchaseView = "purchase";
      }
      currentPage = button.dataset.page;
      render();
    });
  });
  document.querySelector("#logoutBtn").addEventListener("click", () => {
    setCurrentUser(null);
    render();
  });
  bindPageEvents(currentPage);
}

function renderMenuItem(item) {
  if (!item.children) {
    return `
      <button class="nav-home ${item.id === currentPage ? "active" : ""}" data-page="${item.id}">
        <span>${uiIcon(menuIconName(item.label))}</span>
        ${item.label}
      </button>
    `;
  }
  const active = item.children.some((child) => child.id === currentPage);
  return `
    <details class="nav-group ${active ? "active" : ""}" ${active ? "open" : ""}>
      <summary class="nav-group-title"><span>${uiIcon(menuIconName(item.label))}</span>${item.label}</summary>
      <div class="nav-submenu">
        ${item.children
          .map((child) => `<button class="${child.id === currentPage ? "active" : ""}" data-page="${child.id}">${child.label}</button>`)
          .join("")}
      </div>
    </details>
  `;
}

function pageSubtitle(page) {
  if (currentUser?.role === "operator") {
    return {
      dashboard: "今天要做的皮料、化料和生产操作都在这里。",
      finishedInventory: "查看已经完成分选和量尺的库存。",
    }[page] || "按当前模块处理操作任务。";
  }
  return {
    dashboard: "查看皮料、化料、生产和成本的当前状态。",
    suppliers: currentUser.role === "admin" ? "在一个入口里维护供应商并创建采购批次。" : "查看采购使用的供应商资料。",
    leatherPurchase: currentUser.role === "admin" ? "入库和供应商资料收在一个入口里。" : "查看和维护皮料供应商资料。",
    batches: "查看皮料采购批次、分选和量尺进度。",
    rawInventory: "显示尚未转入分选库存仓的原料。",
    sorting: "按批次录入大规格、中规格、小规格和次废料。",
    fullMeasuring: "把分选后的皮全部量尺，得到实测总面积。",
    finishedInventory: "查看完成分选和量尺后的可用库存。",
    transactions: "追踪皮料采购、分选、量尺、库存转入等流水。",
    chemicalMaterials: "维护化料编号、类别、单位和安全库存。",
    chemicalInbound: "记录采购回来的化料并自动更新库存成本。",
    chemicalInventory: "查看当前化料数量、均价和低库存状态。",
    chemicalIssue: "生产领用化料，成本自动进入关联生产单。",
    chemicalTransactions: "追踪化料入库、领用和库存变化。",
    chemicalLowStock: "集中查看低于安全库存的化料。",
    productionOrders: "生产单同时汇总皮料、化料和费用。",
    leatherIssue: "从分选库存仓向生产单领用皮料并扣减库存。",
    leatherIssueRecords: "查看皮料领用单、来源批次和成本快照。",
    productionChemicalIssue: "从生产单入口领用化料，成本自动进入生产成本。",
    productionReturns: "登记成品回库面积，用于计算单尺成本。",
    productionLoss: "查看皮料发料面积与成品回库面积差异。",
    batchCosts: "按皮料采购批次查看分选库存成本。",
    productionCosts: "核算生产单总成本。",
    unitCosts: "按成品回库面积查看单尺成本。",
    profitAnalysis: "汇总成本基础，为后续销售利润分析留入口。",
    auditLogs: "查看谁录入、谁修改、什么时候修改。",
    users: "维护系统登录账号和角色。",
    permissionSettings: "查看当前演示版角色权限边界。",
  }[page];
}

function renderLogin() {
  app.innerHTML = `
    <div class="login-shell">
      <form class="login-card" id="loginForm">
        <h1>任行皮革云管理系统</h1>
        <p>牛二层皮料库存、化料库存、生产发料与成本核算在同一套工作台里处理。</p>
        <div class="field">
          <label>账号</label>
          <input name="username" value="admin" autocomplete="username" />
        </div>
        <div class="field" style="margin-top: 14px;">
          <label>密码</label>
          <input name="password" type="password" value="admin123" autocomplete="current-password" />
        </div>
        <div class="actions">
          <button class="btn primary" type="submit">登录</button>
        </div>
        <p class="muted" style="margin-top: 16px;">
          演示账号：admin / admin123，warehouse / 123456，boss / 123456
        </p>
      </form>
    </div>
  `;
  document.querySelector("#loginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = form.get("username").trim();
    const password = form.get("password").trim();
    const user = state.users.find(
      (item) => item.username === username && item.password === password && item.status === "enabled",
    );
    if (!user) {
      alert("账号或密码不正确");
      return;
    }
    setCurrentUser(user);
    currentPage = "dashboard";
    render();
  });
}

function renderPage(page) {
  const renderers = {
    dashboard: renderDashboard,
    suppliers: renderSuppliers,
    leatherPurchase: renderLeatherPurchase,
    batches: renderBatches,
    rawInventory: renderRawInventory,
    sorting: renderSorting,
    fullMeasuring: renderFullMeasuring,
    finishedInventory: renderFinishedInventory,
    transactions: renderTransactions,
    chemicalMaterials: renderChemicalMaterials,
    chemicalInbound: renderChemicalInbound,
    chemicalInventory: renderChemicalInventory,
    chemicalIssue: renderChemicalIssue,
    productionChemicalIssue: renderChemicalIssue,
    chemicalTransactions: renderChemicalTransactions,
    chemicalLowStock: renderChemicalLowStock,
    productionOrders: renderProductionOrders,
    leatherIssue: renderLeatherIssue,
    leatherIssueRecords: renderLeatherIssueRecords,
    productionReturns: renderProductionReturns,
    productionLoss: renderProductionLoss,
    batchCosts: renderBatchCosts,
    productionCosts: renderProductionCosts,
    unitCosts: renderUnitCosts,
    profitAnalysis: renderProfitAnalysis,
    auditLogs: renderAuditLogs,
    users: renderUsers,
    permissionSettings: renderPermissionSettings,
  };
  const renderer = renderers[page] || (() => renderModulePlaceholder(page));
  return renderer();
}

function renderModulePlaceholder(page) {
  const menu = getPageMenuItem(page);
  return `
    <section class="panel">
      <div class="panel-head"><h3>${escapeHtml(menu?.label || "模块")}</h3></div>
      <div class="panel-body"><div class="empty">该模块已预留，当前先把皮料库存、生产单和皮料领用链路做实。</div></div>
    </section>
  `;
}

function renderDashboard() {
  if (currentUser.role === "operator") {
    return renderOperatorDashboard();
  }

  const monthPrefix = today().slice(0, 7);
  const isCurrentMonth = (value) => String(value || "").slice(0, 7) === monthPrefix;
  const monthlyProductionOrders = state.productionOrders.filter((order) => isCurrentMonth(order.createdAt));
  const monthlyOrdersWithIssue = monthlyProductionOrders.filter((order) => getProductionIssuedArea(order.id) > 0);
  const monthlyIssuedArea = monthlyOrdersWithIssue.reduce((sum, order) => sum + getProductionIssuedArea(order.id), 0);
  const monthlyReturnedArea = monthlyOrdersWithIssue.reduce((sum, order) => sum + getProductionReturnedArea(order.id), 0);
  const monthReturnedAreaForCost = monthlyProductionOrders.reduce((sum, order) => sum + getProductionReturnedArea(order.id), 0);
  const monthProductionCost = monthlyProductionOrders.reduce((sum, order) => sum + getProductionTotalCost(order), 0);
  const lowStockRows = getLowStockChemicalRows();
  const leatherStockAmount = state.finishedInventory.reduce(
    (sum, item) => sum + toNumber(item.availableAreaSqft) * toNumber(item.unitCostPerSqft),
    0,
  );
  const metrics = {
    todayPurchaseCount: state.purchaseBatches.filter((batch) => batch.purchaseDate === today()).length,
    pendingSortingCount: state.purchaseBatches.filter((batch) => ["待分选", "分选中"].includes(batch.batchStatus)).length,
    pendingMeasuringCount: state.purchaseBatches.filter((batch) => getPendingMeasureItems(batch.id).length > 0).length,
    leatherAvailableArea: state.finishedInventory.reduce((sum, item) => sum + toNumber(item.availableAreaSqft), 0),
    leatherStockAmount,
    chemicalStockAmount: state.chemicalInventory.reduce((sum, item) => sum + getChemicalInventoryAmount(item), 0),
    lowChemicalStockCount: lowStockRows.length,
    monthChemicalReceiptCount: state.chemicalReceipts.filter((receipt) => isCurrentMonth(receipt.createdAt || receipt.receivedAt)).length,
    monthChemicalIssueCount: state.chemicalIssues.filter((issue) => isCurrentMonth(issue.createdAt || issue.issuedAt)).length,
    openProductionOrderCount: state.productionOrders.filter((order) => !["已完成", "已结算", "已回库"].includes(order.status)).length,
    monthProductionOrderCount: monthlyProductionOrders.length,
    pendingProductionReturnCount: state.productionOrders.filter((order) =>
      getProductionIssuedArea(order.id) > 0 && !["已完成", "已结算", "已回库"].includes(order.status)
    ).length,
    monthAverageLossRate: monthlyIssuedArea ? number(Math.max(monthlyIssuedArea - monthlyReturnedArea, 0) / monthlyIssuedArea * 100) : "-",
    monthAverageUnitCost: monthReturnedAreaForCost ? money(monthProductionCost / monthReturnedAreaForCost) : "-",
  };

  return `
    ${renderDashboardVoiceHub()}
    ${renderDashboardModuleEntries(metrics)}
    ${renderDashboardTaskPanel(lowStockRows)}
  `;
}

function renderDashboardVoiceHub() {
  const sortingRows = state.rawInventory
    .filter((item) => !["已分选", "已转出"].includes(item.status))
    .filter((item) => getBatch(item.batchId));
  const measuringBatches = state.purchaseBatches.filter((batch) => getPendingMeasureItems(batch.id).length > 0);
  const availableLeatherInventory = state.finishedInventory.filter((item) => item.status === "可用" && toNumber(item.availableAreaSqft) > 0);
  const availableChemicalInventory = state.chemicalInventory.filter((item) => toNumber(item.currentQuantity) > 0);

  return `
    <section class="panel voice-hub">
      <div class="panel-head">
        <h3>首页语音录入向导</h3>
        <span class="muted">按提示说话，识别后打开对应表单，人工确认后再提交。</span>
      </div>
      <div class="panel-body">
        <div class="voice-hub-grid">
          ${renderDashboardVoiceCard({
            scene: "sorting",
            title: "规格分选",
            disabled: !sortingRows.length,
            disabledText: "暂无待分选批次，请先做采购入库。",
            selectLabel: "第 1 步：选择要分选的采购批次",
            selectName: "batchId",
            options: sortingRows.map((raw) => {
              const batch = getBatch(raw.batchId);
              const supplier = getSupplier(raw.supplierId);
              return { value: raw.batchId, label: `${batch?.batchNo || "-"} / ${supplier?.supplierName || "-"} / 剩余 ${number(getBatchRemainingWeightKg(raw.batchId), 3)} kg` };
            }),
            prompt: "第 2 步：请说“大皮三千公斤，中皮四千公斤，小皮两千公斤，废料一千公斤”。",
            after: "第 3 步：点确认填入，系统打开分选表单；你核对后再点提交本次分选。",
          })}
          ${renderDashboardVoiceCard({
            scene: "measuring",
            title: "全量量尺",
            disabled: !measuringBatches.length,
            disabledText: "暂无待量尺批次，请先完成规格分选。",
            selectLabel: "第 1 步：选择待量尺批次",
            selectName: "batchId",
            options: measuringBatches.map((batch) => {
              const supplier = getSupplier(batch.supplierId);
              const pending = getPendingMeasureItems(batch.id).map((item) => shortSpecName(item.specCategory)).join("、");
              return { value: batch.id, label: `${batch.batchNo} / ${supplier?.supplierName || "-"} / ${pending}` };
            }),
            prompt: "第 2 步：请说“大皮十二万平方尺”。",
            after: "第 3 步：点确认填入，系统打开量尺表单；你核对面积和成本后再提交。",
          })}
          ${renderDashboardVoiceCard({
            scene: "leather_issue",
            title: "皮料领用",
            disabled: !state.productionOrders.length || !availableLeatherInventory.length,
            disabledText: !state.productionOrders.length ? "暂无生产单，请先创建生产单。" : "暂无可领用皮料库存。",
            selectLabel: "第 1 步：选择生产单",
            selectName: "productionOrderId",
            options: state.productionOrders.map((order) => ({ value: order.id, label: `${order.orderNo} / ${order.productName || "未命名生产"} / ${order.status}` })),
            prompt: "第 2 步：请说“张师傅领大皮六万平方尺”。",
            after: "第 3 步：点确认填入，系统打开皮料领用表单；你核对来源库存后再确认领用。",
          })}
          ${renderDashboardVoiceCard({
            scene: "chemical_issue",
            title: "化料领用",
            disabled: !state.productionOrders.length || !availableChemicalInventory.length,
            disabledText: !state.productionOrders.length ? "暂无生产单，请先创建生产单。" : "暂无可领用化料库存。",
            selectLabel: "第 1 步：选择生产单",
            selectName: "productionOrderId",
            options: state.productionOrders.map((order) => ({ value: order.id, label: `${order.orderNo} / ${order.productName || "未命名生产"} / ${order.status}` })),
            prompt: "第 2 步：请说“黑色颜料膏二十公斤，水性树脂五十五公斤，手感剂五公斤”。",
            after: "第 3 步：点确认填入，系统打开化料领用表单；一次只提交一种化料，多项请分次确认。",
          })}
        </div>
      </div>
    </section>
  `;
}

function renderDashboardVoiceCard({ scene, title, disabled, disabledText, selectLabel, selectName, options, prompt, after }) {
  return `
    <article class="voice-hub-card">
      <div class="voice-hub-card-head">
        <strong>${title}</strong>
        <span>${VOICE_SCENE_LABELS[scene]}</span>
      </div>
      ${disabled ? `<div class="notice">${disabledText}</div>` : `
        <label>${selectLabel}</label>
        <select data-voice-target="${selectName}">
          ${options.map((option) => `<option value="${option.value}">${escapeHtml(option.label)}</option>`).join("")}
        </select>
        <div class="voice-prompt">${escapeHtml(prompt)}</div>
        <div class="voice-prompt muted">${escapeHtml(after)}</div>
        ${renderVoiceAssistant(scene, "dashboard")}
      `}
    </article>
  `;
}

function renderDashboardTaskPanel(lowStockRows) {
  const tasks = [];
  state.purchaseBatches
    .filter((batch) => batch.batchStatus !== "已入分选库存")
    .slice(0, 3)
    .forEach((batch) => {
      const pendingMeasureItems = getPendingMeasureItems(batch.id);
      const hasPendingMeasuring = pendingMeasureItems.length > 0;
      tasks.push({
        type: hasPendingMeasuring ? "量尺" : "采购",
        tone: hasPendingMeasuring ? "green" : "blue",
        text: hasPendingMeasuring ? `${batch.batchNo} ${pendingMeasureItems.length} 项待量尺` : `${batch.batchNo} ${batch.batchStatus}`,
        deadline: "尽快处理",
        priority: batch.batchStatus === "分选中" ? "中" : "高",
      });
    });
  state.productionOrders
    .filter((order) => order.status !== "已完成")
    .slice(0, 1)
    .forEach((order) => {
      tasks.push({
        type: "生产",
        tone: "orange",
        text: `生产单 ${order.orderNo} ${order.status}`,
        deadline: "尽快处理",
        priority: "中",
      });
    });
  lowStockRows.slice(0, 1).forEach((item) => {
    const material = getChemicalMaterial(item.materialId);
    tasks.push({
      type: "化料",
      tone: "purple",
      text: `${material?.chemicalName || item.chemicalCode || "化料"} 低库存预警`,
      deadline: "尽快处理",
      priority: "中",
    });
  });
  if (!tasks.length) {
    tasks.push({
      type: "系统",
      tone: "blue",
      text: "当前没有紧急待办",
      deadline: "状态正常",
      priority: "低",
    });
  }
  return `
    <section class="dashboard-panel">
      <div class="dashboard-panel-head">
        <h3>${uiIcon("check")}待办提醒 / 异常提醒</h3>
        <button data-jump="batches">查看全部</button>
      </div>
      <div class="dashboard-task-list">
        ${tasks.slice(0, 5).map((task) => `
          <div class="dashboard-task-row">
            <span class="task-tag ${task.tone}">${task.type}</span>
            <strong>${escapeHtml(task.text)}</strong>
            <em>${task.deadline}</em>
            <small class="${task.priority === "高" ? "high" : ""}">${task.priority}</small>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

function renderDashboardRecentBatchPanel() {
  const rows = state.purchaseBatches.slice(0, 4);
  return `
    <section class="dashboard-panel">
      <div class="dashboard-panel-head">
        <h3>${uiIcon("truck")}最近采购批次</h3>
        <button data-jump="batches">查看全部</button>
      </div>
      <div class="dashboard-table-wrap">
        <table class="dashboard-table">
          <thead><tr><th>采购批次</th><th>供应商</th><th>采购日期</th><th>状态</th><th>库存重量(kg)</th><th>操作</th></tr></thead>
          <tbody>
            ${rows.length ? rows.map((batch) => {
              const supplier = getSupplier(batch.supplierId);
              return `
                <tr>
                  <td>${batch.batchNo}</td>
                  <td>${escapeHtml(supplier?.supplierName || "-")}</td>
                  <td>${formatDate(batch.purchaseDate)}</td>
                  <td>${statusBadge(batch.batchStatus)}</td>
                  <td>${number(getBatchTotalWeightKg(batch.id), 3)}</td>
                  <td><button class="table-link" data-detail-batch="${batch.id}">查看</button></td>
                </tr>
              `;
            }).join("") : `<tr><td colspan="6" class="dashboard-table-empty">暂无采购批次</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderOperatorDashboard() {
  const sortingRows = state.rawInventory
    .filter((item) => !["已分选", "已转出"].includes(item.status))
    .filter((item) => getBatch(item.batchId));
  const measuringBatches = state.purchaseBatches.filter((batch) => getPendingMeasureItems(batch.id).length > 0);
  const pendingCostBatches = state.purchaseBatches.filter((batch) => getReadyTransferRecords(batch.id).length > 0);

  return `
    <section class="worker-hero">
      <div>
        <h2>今天做什么？</h2>
        <p>点下面的大按钮，按提示填写就可以。</p>
      </div>
      <div class="worker-date">${today()}</div>
    </section>

    <section class="module-entry-grid">
      <button class="module-entry leather" data-jump="finishedInventory">
        <strong>牛二层皮料管理</strong>
        <span>分选、量尺、分选库存</span>
      </button>
      <button class="module-entry chemical" data-jump="chemicalInventory">
        <strong>化料库存管理</strong>
        <span>入库、领用、低库存提醒</span>
      </button>
    </section>

    <section class="worker-actions">
      <button class="worker-action primary" data-scroll-target="workerSorting">
        <span>记录分选</span>
        <small>管理员建好的批次在下面</small>
      </button>
      <button class="worker-action" data-scroll-target="workerMeasuring">
        <span>开始量尺</span>
        <small>全部规格全量实测</small>
      </button>
      <button class="worker-action" data-jump="finishedInventory">
        <span>查看库存</span>
        <small>看可用面积</small>
      </button>
    </section>

    <section class="grid stats worker-stats">
      ${statCard("还没分完", sortingRows.length, "批")}
      ${statCard("等量尺", measuringBatches.length, "批")}
      ${statCard("待确认成本", pendingCostBatches.length, "批")}
    </section>

    <section class="panel" id="workerSorting">
      <div class="panel-head"><h3>还没分完的原料</h3></div>
      <div class="panel-body">${renderWorkerSortingCards(sortingRows)}</div>
    </section>

    <section class="panel" id="workerMeasuring">
      <div class="panel-head"><h3>等量尺的批次</h3></div>
      <div class="panel-body">${renderWorkerMeasuringCards(measuringBatches)}</div>
    </section>

    <section class="panel">
      <div class="panel-head"><h3>中途退出，待确认成本</h3></div>
      <div class="panel-body">${renderWorkerTransferCards(pendingCostBatches)}</div>
    </section>
  `;
}

function renderWorkerSortingCards(rows) {
  if (!rows.length) return `<div class="empty">没有待分选原料</div>`;
  return `
    <div class="worker-card-grid">
      ${rows
        .map((raw) => {
          const batch = getBatch(raw.batchId);
          const supplier = getSupplier(raw.supplierId);
          const progress = getBatchProgress(raw.batchId);
          const remainingLabel = raw.weightKg ? `${number(progress.remainingWeight, 3)} kg` : `${number(raw.quantity, 3)} ${raw.unit}`;
          return `
            <article class="worker-card worker-card-focus">
              ${workerCardHeader(supplier?.supplierName || "-", batch.batchNo)}
              <div class="worker-focus-number">
                <span>待分选</span>
                <strong>${remainingLabel}</strong>
              </div>
              ${raw.weightKg ? progressBar(progress.sortingPercent, "已完成分选") : ""}
              <button class="btn primary" data-start-sort="${raw.batchId}">记录本次分选</button>
            </article>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderWorkerMeasuringCards(batches) {
  if (!batches.length) return `<div class="empty">没有待量尺批次</div>`;
  return `
    <div class="worker-card-grid">
      ${batches
        .map((batch) => {
          const supplier = getSupplier(batch.supplierId);
          const pendingItems = getPendingMeasureItems(batch.id);
          return `
            <article class="worker-card worker-card-focus">
              ${workerCardHeader(supplier?.supplierName || "-", batch.batchNo)}
              <div class="worker-focus-number">
                <span>待量尺</span>
                <strong>${pendingItems.length} 项</strong>
              </div>
              <div class="worker-spec-line">${pendingItems.slice(0, 3).map((item) => shortSpecName(item.specCategory)).join("、")}${pendingItems.length > 3 ? "..." : ""}</div>
              <button class="btn primary" data-start-measure="${batch.id}">开始量尺</button>
            </article>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderWorkerTransferCards(batches) {
  if (!batches.length) return `<div class="empty">没有待补录成本的量尺记录</div>`;
  return `
    <div class="worker-card-grid">
      ${batches
        .map((batch) => {
          const supplier = getSupplier(batch.supplierId);
          const readyRecords = getReadyTransferRecords(batch.id);
          const area = readyRecords.reduce((sum, record) => sum + toNumber(record.finalAreaSqft), 0);
          return `
            <article class="worker-card worker-card-focus">
              ${workerCardHeader(supplier?.supplierName || "-", batch.batchNo)}
              <div class="worker-focus-number">
                <span>待确认成本</span>
                <strong>${number(area)} 尺</strong>
              </div>
              <div class="worker-spec-line">已量尺 ${readyRecords.length} 项，等管理员确认成本</div>
            </article>
          `;
        })
        .join("")}
    </div>
  `;
}

function workerCardHeader(supplierName, batchNo) {
  return `
    <div class="worker-card-head">
      <strong>${escapeHtml(supplierName)}</strong>
      <span>${batchNo}</span>
    </div>
  `;
}

function statCard(label, value, unit) {
  return `
    <div class="stat">
      <div class="stat-label">${label}</div>
      <div class="stat-value">${value}</div>
      <div class="muted">${unit}</div>
    </div>
  `;
}

function renderSuppliers() {
  return `
    <section class="panel">
      <div class="panel-head"><h3>新增供应商</h3></div>
      <div class="panel-body">
        <form id="supplierForm" class="form-grid">
          ${field("供应商名称", "supplierName", "text", true)}
          ${field("联系人", "contactName")}
          ${field("电话", "phone")}
          ${textareaField("备注", "remark")}
          <div class="field full"><button class="btn primary" type="submit">保存</button></div>
        </form>
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>供应商列表</h3></div>
      <div class="panel-body">${renderSuppliersTable()}</div>
    </section>
  `;
}

function renderLeatherPurchase() {
  if (currentUser.role === "manager") {
    return renderSuppliers();
  }
  const view = leatherPurchaseView === "suppliers" ? "suppliers" : "purchase";
  return `
    <div class="view-switch" role="tablist" aria-label="皮料采购视图">
      <button class="${view === "purchase" ? "active" : ""}" data-leather-purchase-view="purchase">采购入库</button>
      <button class="${view === "suppliers" ? "active" : ""}" data-leather-purchase-view="suppliers">供应商</button>
    </div>
    ${view === "purchase" ? renderNewPurchase() : renderSuppliers()}
  `;
}

function renderSuppliersTable() {
  if (!state.suppliers.length) return `<div class="empty">暂无供应商</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>供应商名称</th><th>联系人</th><th>电话</th><th>备注</th><th>创建时间</th></tr></thead>
        <tbody>
          ${state.suppliers
            .map(
              (supplier) => `
                <tr>
                  <td>${escapeHtml(supplier.supplierName)}</td>
                  <td>${escapeHtml(supplier.contactName)}</td>
                  <td>${escapeHtml(supplier.phone)}</td>
                  <td>${escapeHtml(supplier.remark)}</td>
                  <td>${formatDateTime(supplier.createdAt)}</td>
                </tr>
              `,
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderNewPurchase() {
  return `
    <section class="panel">
      <div class="panel-head"><h3>采购入库</h3><span class="muted">产地和湿度只填一次</span></div>
      <div class="panel-body">
        <form id="purchaseForm" class="form-grid">
          <div class="field">
            <label>供应商</label>
            <select name="supplierId" required>
              <option value="">请选择</option>
              ${state.suppliers.map((supplier) => `<option value="${supplier.id}">${escapeHtml(supplier.supplierName)}</option>`).join("")}
            </select>
          </div>
          ${field("采购日期", "purchaseDate", "date", true, today())}
          <div class="field">
            <label>材料类型</label>
            <input name="materialName" value="牛二层皮胚" required />
          </div>
          ${field("皮革产地", "leatherOrigin")}
          ${field("入库湿度 %", "inboundHumidityPercent", "number")}
          <div class="field">
            <label>采购方式</label>
            <select name="purchaseMethod" required>
              <option>按重量采购</option>
              <option>按面积采购</option>
              <option>按批次采购</option>
            </select>
          </div>
          ${field("采购数量", "purchaseQuantity", "number", true)}
          <div class="field">
            <label>采购单位</label>
            <select name="purchaseUnit" required>
              <option>吨</option>
              <option>公斤</option>
              <option>平方尺</option>
              <option>批</option>
            </select>
          </div>
          ${field("采购金额", "purchaseAmount", "number", true)}
          ${field("经办人", "handledBy", "text", false, currentUser.realName)}
          ${textareaField("备注", "remark")}
          <div class="field full">
            <button class="btn primary" type="submit">提交</button>
          </div>
        </form>
      </div>
    </section>
  `;
}

function renderBatches() {
  return `
    <section class="panel">
      <div class="panel-head"><h3>采购批次</h3></div>
      <div class="panel-body">${renderBatchTable(state.purchaseBatches)}</div>
    </section>
  `;
}

function renderBatchTable(rows) {
  if (!rows.length) return `<div class="empty">暂无采购批次</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>批次编号</th><th>供应商</th><th>采购日期</th><th>采购方式</th>
            <th>采购数量</th><th>采购金额</th><th>进度</th><th>录入人</th><th>操作</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map((batch) => {
              const supplier = getSupplier(batch.supplierId);
              const user = state.users.find((item) => item.id === batch.createdBy);
              const progress = getBatchProgress(batch.id);
              return `
                <tr>
                  <td>${batch.batchNo}</td>
                  <td>${escapeHtml(supplier?.supplierName || "-")}</td>
                  <td>${formatDate(batch.purchaseDate)}</td>
                  <td>${batch.purchaseMethod}</td>
                  <td>${number(batch.purchaseQuantity, 3)} ${batch.purchaseUnit}</td>
                  <td>${money(batch.purchaseAmount)}</td>
                  <td>
                    ${statusBadge(batch.batchStatus)}
                    ${progressBar(progress.sortingPercent, "分选", `剩余 ${number(progress.remainingWeight, 3)} kg`)}
                    ${progress.totalMeasureItems ? progressBar(progress.measurePercent, "量尺", `剩余 ${progress.remainingMeasureCount} 项`) : ""}
                  </td>
                  <td>${escapeHtml(user?.realName || "-")}</td>
                  <td><div class="row-actions">
                    <button class="btn" data-detail-batch="${batch.id}">查看记录</button>
                    ${currentUser.role === "admin" ? `<button class="btn" data-edit-purchase="${batch.id}">修正采购</button>` : ""}
                    ${canBatchSort(batch) ? `<button class="btn primary" data-start-sort="${batch.id}">记录本次分选</button>` : ""}
                    ${canBatchMeasure(batch) ? `<button class="btn primary" data-start-measure="${batch.id}">全量量尺</button>` : ""}
                  </div></td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderRawInventory() {
  const rows = state.rawInventory.filter((item) => item.status !== "已转出");
  return `
    <section class="panel">
      <div class="panel-head"><h3>原料暂存仓</h3></div>
      <div class="panel-body">
        ${!rows.length ? `<div class="empty">暂无待分选原料</div>` : renderRawTable(rows)}
      </div>
    </section>
  `;
}

function renderRawTable(rows) {
  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>批次编号</th><th>供应商</th><th>材料名称</th><th>产地</th><th>入库湿度</th><th>采购数量</th><th>已分选 kg</th><th>剩余 kg</th><th>采购金额</th><th>状态</th><th>操作</th></tr>
        </thead>
        <tbody>
          ${rows
            .map((item) => {
              const batch = getBatch(item.batchId);
              const supplier = getSupplier(item.supplierId);
              const sortedWeight = getBatchSortedWeightKg(item.batchId);
              const remainingWeight = getBatchRemainingWeightKg(item.batchId);
              return `
                <tr>
                  <td>${batch?.batchNo || "-"}</td>
                  <td>${escapeHtml(supplier?.supplierName || "-")}</td>
                  <td>${escapeHtml(item.materialName)}</td>
                  <td>${escapeHtml(item.leatherOrigin || batch?.leatherOrigin || "-")}</td>
                  <td>${formatHumidity(item.inboundHumidityPercent ?? batch?.inboundHumidityPercent)}</td>
                  <td>${number(item.quantity, 3)} ${item.unit}</td>
                  <td>${number(sortedWeight, 3)}</td>
                  <td>${item.weightKg ? number(remainingWeight, 3) : "-"}</td>
                  <td>${money(item.amount)}</td>
                  <td>${statusBadge(item.status)}</td>
                  <td><div class="row-actions">
                    ${canBatchSort(batch) ? `<button class="btn primary" data-start-sort="${item.batchId}">记录本次分选</button>` : ""}
                    ${canReopenSorting(batch) ? `<button class="btn" data-reopen-sorting="${item.batchId}">继续分选</button>` : ""}
                    ${canBatchSort(batch) && sortedWeight > 0 ? `<button class="btn success" data-finish-sorting="${item.batchId}">结束分选</button>` : ""}
                    <button class="btn" data-detail-batch="${item.batchId}">查看批次</button>
                  </div></td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderSorting() {
  const pending = state.purchaseBatches.filter((batch) => canBatchSort(batch));
  return `
    <section class="panel">
      <div class="panel-head"><h3>待分选批次</h3></div>
      <div class="panel-body">${renderBatchTable(pending)}</div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>分选记录</h3></div>
      <div class="panel-body">${renderSortingRecords()}</div>
    </section>
  `;
}

function renderSortingRecords() {
  if (!state.sortingRecords.length) return `<div class="empty">暂无分选记录</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>批次编号</th><th>分选日期</th><th>分选人员</th><th>录入人</th><th>状态</th><th>明细</th>${currentUser.role === "admin" ? "<th>操作</th>" : ""}</tr></thead>
        <tbody>
          ${state.sortingRecords
            .map((record) => {
              const batch = getBatch(record.batchId);
              const user = state.users.find((item) => item.id === record.createdBy);
              const items = state.sortingItems.filter((item) => item.sortingRecordId === record.id);
              return `
                <tr>
                  <td>${batch?.batchNo || "-"}</td>
                  <td>${formatDate(record.sortingDate)}</td>
                  <td>${escapeHtml(record.sortingWorker)}</td>
                  <td>${escapeHtml(user?.realName || "-")}</td>
                  <td>${statusBadge(record.status)}</td>
                  <td>${items.map((item) => `${item.specCategory}: ${number(item.weightKg, 3)} kg`).join("<br>")}</td>
                  ${currentUser.role === "admin" ? `<td><button class="btn" data-edit-sorting="${record.id}">修正分选</button></td>` : ""}
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderFullMeasuring() {
  return renderMeasuring("待全量量尺批次", "全量量尺记录");
}

function renderMeasuring(pendingTitle = "待量尺批次", recordsTitle = "面积测量记录") {
  const pending = state.purchaseBatches.filter(
    (batch) => getPendingMeasureItems(batch.id).length > 0 || getReadyTransferRecords(batch.id).length > 0,
  );
  const records = state.measuringRecords;
  return `
    <section class="panel">
      <div class="panel-head"><h3>${pendingTitle}</h3></div>
      <div class="panel-body">${renderMeasuringBatchTable(pending)}</div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>${recordsTitle}</h3></div>
      <div class="panel-body">${renderMeasureRecords(records)}</div>
    </section>
  `;
}

function renderMeasuringBatchTable(rows) {
  if (!rows.length) return `<div class="empty">暂无待量尺批次</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>批次编号</th><th>供应商</th><th>量尺进度</th><th>剩余量</th><th>操作</th></tr></thead>
        <tbody>
          ${rows
            .map((batch) => {
              const supplier = getSupplier(batch.supplierId);
              const items = state.sortingItems.filter((item) => item.batchId === batch.id);
              const measured = state.measuringRecords.filter((item) => item.batchId === batch.id && ["已提交", "已转库存"].includes(item.status));
              const pendingMeasureItems = getPendingMeasureItems(batch.id);
              const readyTransferRecords = getReadyTransferRecords(batch.id);
              const progress = getBatchProgress(batch.id);
              return `
                <tr>
                  <td>${batch.batchNo}</td>
                  <td>${escapeHtml(supplier?.supplierName || "-")}</td>
                  <td>
                    ${progressBar(progress.measurePercent, "量尺", `${progress.measuredCount} / ${progress.totalMeasureItems} 项`)}
                    ${statusBadge(batch.batchStatus)}
                  </td>
                  <td>
                    <strong>${progress.remainingMeasureCount} 项未量尺</strong>
                    <div class="muted">${pendingMeasureItems.map((item) => shortSpecName(item.specCategory)).join("、") || "无"}</div>
                  </td>
                  <td><div class="row-actions">
                    ${pendingMeasureItems.length ? `<button class="btn primary" data-start-measure="${batch.id}">开始全量量尺</button>` : ""}
                    ${currentUser.role === "admin" && readyTransferRecords.length ? `<button class="btn success" data-transfer="${batch.id}">继续确认成本</button>` : ""}
                  </div></td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderMeasureRecords(rows = state.measuringRecords) {
  if (!rows.length) return `<div class="empty">暂无记录</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>批次编号</th><th>规格类别</th><th>总重量 kg</th><th>实测面积</th><th>每公斤出尺</th><th>测量人员</th><th>日期</th><th>状态</th>${currentUser.role === "admin" ? "<th>操作</th>" : ""}</tr>
        </thead>
        <tbody>
          ${rows
            .map((record) => {
              const batch = getBatch(record.batchId);
              return `
                <tr>
                  <td>${batch?.batchNo || "-"}</td>
                  <td>${record.specCategory}</td>
                  <td>${number(record.totalWeightKg, 3)}</td>
                  <td>${number(record.finalAreaSqft)} 平方尺</td>
                  <td>${record.totalWeightKg ? number(toNumber(record.finalAreaSqft) / toNumber(record.totalWeightKg), 4) : "-"}</td>
                  <td>${escapeHtml(record.measureWorker)}</td>
                  <td>${formatDate(record.measureDate)}</td>
                  <td>${statusBadge(record.status)}</td>
                  ${currentUser.role === "admin" ? `<td><button class="btn" data-edit-measure="${record.id}">修正量尺</button></td>` : ""}
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderFinishedInventory() {
  const rows = state.finishedInventory.filter((item) => item.status !== "作废");
  return `
    ${renderInventoryWarehouseSummary(rows)}
    ${renderInventorySpecSummary(rows)}
    ${renderInventorySupplierSummary(rows)}
    <section class="panel">
      <div class="panel-head"><h3>库存明细</h3><span class="muted">用于查批次和管理员修正</span></div>
      <div class="panel-body">${renderFinishedTable(state.finishedInventory)}</div>
    </section>
  `;
}

function getInventorySummaryRows(rows) {
  return rows.filter((item) => ["可用", "锁定", "已用完"].includes(item.status));
}

function sumInventory(rows) {
  return rows.reduce(
    (acc, item) => {
      acc.weightKg += item.status === "可用" ? getAvailableInventoryWeightKg(item) : toNumber(item.weightKg);
      acc.totalAreaSqft += toNumber(item.totalAreaSqft);
      acc.availableAreaSqft += item.status === "可用" ? toNumber(item.availableAreaSqft) : 0;
      return acc;
    },
    { weightKg: 0, totalAreaSqft: 0, availableAreaSqft: 0 },
  );
}

function renderInventoryWarehouseSummary(rows) {
  const availableRows = rows.filter((item) => item.status === "可用");
  const total = sumInventory(availableRows);
  const specTotals = SPEC_CATEGORIES.map((spec) => ({
    spec,
    ...sumInventory(availableRows.filter((item) => item.specCategory === spec)),
  }));
  return `
    <section class="inventory-hero">
      <div>
        <p>分选库存仓总可用</p>
        <strong>${number(total.availableAreaSqft)}</strong>
        <span>平方尺</span>
      </div>
      <div class="inventory-hero-grid">
        ${specTotals
          .map(
            (item) => `
              <div>
                <small>${shortSpecName(item.spec)}</small>
                <b>${number(item.availableAreaSqft)}</b>
                <span>平方尺</span>
              </div>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderInventorySpecSummary(rows) {
  const availableRows = rows.filter((item) => item.status === "可用");
  const specRows = SPEC_CATEGORIES.map((spec) => ({
    spec,
    ...sumInventory(availableRows.filter((item) => item.specCategory === spec)),
  }));
  return `
    <section class="panel">
      <div class="panel-head"><h3>按规格汇总</h3><span class="muted">老板先看这里</span></div>
      <div class="panel-body">
        <div class="summary-grid">
          ${specRows
            .map(
              (item) => `
                <div class="summary-card">
                  <div class="summary-title">${shortSpecName(item.spec)}</div>
                  <div class="summary-value">${number(item.availableAreaSqft)}</div>
                  <div class="summary-unit">可用平方尺</div>
                  <div class="summary-sub">重量 ${number(item.weightKg, 3)} kg</div>
                </div>
              `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

function renderInventorySupplierSummary(rows) {
  const availableRows = rows.filter((item) => item.status === "可用");
  if (!availableRows.length) {
    return `
      <section class="panel">
        <div class="panel-head"><h3>按供应商汇总</h3></div>
        <div class="panel-body"><div class="empty">暂无可用库存</div></div>
      </section>
    `;
  }

  const supplierMap = new Map();
  availableRows.forEach((item) => {
    const supplier = getSupplier(item.supplierId);
    const key = item.supplierId;
    if (!supplierMap.has(key)) {
      supplierMap.set(key, {
        supplierName: supplier?.supplierName || "未知供应商",
        total: { weightKg: 0, availableAreaSqft: 0 },
        specs: Object.fromEntries(SPEC_CATEGORIES.map((spec) => [spec, { weightKg: 0, availableAreaSqft: 0 }])),
      });
    }
    const row = supplierMap.get(key);
    row.total.weightKg += getAvailableInventoryWeightKg(item);
    row.total.availableAreaSqft += toNumber(item.availableAreaSqft);
    row.specs[item.specCategory].weightKg += getAvailableInventoryWeightKg(item);
    row.specs[item.specCategory].availableAreaSqft += toNumber(item.availableAreaSqft);
  });

  const supplierRows = [...supplierMap.values()].sort((a, b) => b.total.availableAreaSqft - a.total.availableAreaSqft);
  return `
    <section class="panel">
      <div class="panel-head"><h3>按供应商汇总</h3><span class="muted">每个老板一行</span></div>
      <div class="panel-body">
        <div class="table-wrap">
          <table class="summary-table">
            <thead>
              <tr>
                <th>供应商</th>
                <th>总可用面积</th>
                <th>平均尺/kg</th>
                <th>大皮</th>
                <th>中皮</th>
                <th>小皮</th>
                <th>次废料</th>
                <th>总重量 kg</th>
              </tr>
            </thead>
            <tbody>
              ${supplierRows
                .map(
                  (row) => `
                    <tr>
                      <td><strong>${escapeHtml(row.supplierName)}</strong></td>
                      <td><strong>${number(row.total.availableAreaSqft)} 平方尺</strong></td>
                      <td><strong>${formatSqftPerKg(row.total)}</strong></td>
                      <td>${formatSpecSummaryCell(row.specs["大规格牛二层"])}</td>
                      <td>${formatSpecSummaryCell(row.specs["中规格牛二层"])}</td>
                      <td>${formatSpecSummaryCell(row.specs["小规格牛二层"])}</td>
                      <td>${formatSpecSummaryCell(row.specs["次废料 / 不合格料"])}</td>
                      <td>${number(row.total.weightKg, 3)}</td>
                    </tr>
                  `,
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function formatSpecSummaryCell(item) {
  if (!item || item.availableAreaSqft <= 0) return `<span class="muted">-</span>`;
  return `
    <strong>${number(item.availableAreaSqft)}</strong>
    <span class="cell-unit">平方尺</span>
    <small>${number(item.weightKg, 3)} kg</small>
    <small>${formatSqftPerKg(item)} 尺/kg</small>
  `;
}

function formatSqftPerKg(item) {
  const weight = toNumber(item?.weightKg);
  if (weight <= 0) return "-";
  return number(toNumber(item.availableAreaSqft) / weight, 4);
}

function shortSpecName(spec) {
  return {
    "大规格牛二层": "大皮",
    "中规格牛二层": "中皮",
    "小规格牛二层": "小皮",
    "次废料 / 不合格料": "次废料",
  }[spec] || spec;
}

function renderFinishedTable(rows) {
  if (!rows.length) return `<div class="empty">暂无分选库存。完成量尺并填写单尺成本后会自动入库。</div>`;
  const supplierIds = [...new Set(rows.map((item) => item.supplierId))];
  return `
    <div class="inventory-detail-tools">
      <div class="field">
        <label>搜索明细</label>
        <input id="inventoryDetailSearch" placeholder="输入供应商、批次号或库存编号" />
      </div>
      <div class="field">
        <label>供应商</label>
        <select id="inventoryDetailSupplier">
          <option value="">全部供应商</option>
          ${supplierIds
            .map((supplierId) => {
              const supplier = getSupplier(supplierId);
              return `<option value="${supplierId}">${escapeHtml(supplier?.supplierName || "未知供应商")}</option>`;
            })
            .join("")}
        </select>
      </div>
      <div class="field">
        <label>规格</label>
        <select id="inventoryDetailSpec">
          <option value="">全部规格</option>
          ${SPEC_CATEGORIES.map((spec) => `<option value="${spec}">${shortSpecName(spec)}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label>状态</label>
        <select id="inventoryDetailStatus">
          <option value="">全部状态</option>
          ${["可用", "锁定", "已用完", "作废"].map((status) => `<option value="${status}">${status}</option>`).join("")}
        </select>
      </div>
    </div>
    <div class="inventory-detail-result" id="inventoryDetailResult">共 ${rows.length} 笔库存明细</div>
    <div class="table-wrap">
      <table class="inventory-detail-table">
        <thead>
          <tr>
            <th>来源</th>
            <th>规格</th>
            <th>可用库存</th>
            <th>状态 / 位置</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map((item) => {
              const batch = getBatch(item.batchId);
              const supplier = getSupplier(item.supplierId);
              const searchText = `${item.inventoryNo} ${batch?.batchNo || ""} ${supplier?.supplierName || ""} ${item.specCategory}`.toLowerCase();
              return `
                <tr
                  data-inventory-detail-row
                  data-search="${escapeHtml(searchText)}"
                  data-supplier="${item.supplierId}"
                  data-spec="${escapeHtml(item.specCategory)}"
                  data-status="${escapeHtml(item.status)}"
                >
                  <td>
                    <strong>${escapeHtml(supplier?.supplierName || "-")}</strong>
                    <span class="detail-line">批次 ${batch?.batchNo || "-"}</span>
                    <span class="detail-line">库存 ${item.inventoryNo}</span>
                  </td>
                  <td>
                    <strong>${shortSpecName(item.specCategory)}</strong>
                    <span class="detail-line">${item.materialName}</span>
                  </td>
                  <td>
                    <strong>${number(item.availableAreaSqft)} 平方尺</strong>
                    <span class="detail-line">可用 ${number(getAvailableInventoryWeightKg(item), 3)} kg · ${number(getInventorySqftPerKg(item), 4)} 尺/kg</span>
                    <span class="detail-line">入库重量 ${number(item.weightKg, 3)} kg</span>
                    <span class="detail-line">入库面积 ${number(item.totalAreaSqft)} 平方尺 · ${getInventoryUnitCostLabel(item)} ${money(item.unitCostPerSqft)} 元/尺</span>
                    ${item.costConfirmedAt ? `<span class="detail-line">成本确认 ${escapeHtml(item.costConfirmedByName || "-")} · ${formatDateTime(item.costConfirmedAt)}</span>` : ""}
                    ${item.costRemark ? `<span class="detail-line">备注 ${escapeHtml(item.costRemark)}</span>` : ""}
                  </td>
                  <td>
                    ${statusBadge(item.status)}
                    <span class="detail-line">位置 ${escapeHtml(item.location || "-")}</span>
                  </td>
                  <td>
                    <div class="row-actions">
                      <button class="btn" data-detail-batch="${item.batchId}">看批次</button>
                      ${currentUser.role === "admin" ? `<button class="btn" data-edit-inventory="${item.id}">修正</button>` : ""}
                    </div>
                  </td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
    <div class="empty inventory-detail-empty" id="inventoryDetailEmpty" hidden>没有找到匹配的库存明细</div>
  `;
}

function getProductionOrderIssueRows(productionOrderId) {
  return state.productionLeatherIssues.filter((issue) => issue.productionOrderId === Number(productionOrderId));
}

function getProductionIssueSummary(productionOrderId) {
  return getProductionOrderIssueRows(productionOrderId).reduce(
    (summary, issue) => {
      summary.issuedAreaSqft += toNumber(issue.issuedAreaSqft);
      summary.issuedWeightKg += toNumber(issue.issuedWeightKg);
      summary.materialCost += toNumber(issue.materialCost);
      return summary;
    },
    { issuedAreaSqft: 0, issuedWeightKg: 0, materialCost: 0 },
  );
}

function renderProductionOrders() {
  return `
    ${currentUser.role !== "manager" ? `
      <section class="panel">
        <div class="panel-head"><h3>新建生产单</h3></div>
        <div class="panel-body">
          <form id="productionOrderForm" class="form-grid">
            ${field("生产内容", "productName", "text", true)}
            ${field("生产师傅", "productionWorker", "text")}
            ${field("车间", "workshop", "text")}
            ${field("用途 / 备注", "purpose", "text")}
            ${field("人工费", "laborCost", "number", true, 0)}
            ${field("加工费", "processingFee", "number", true, 0)}
            ${field("包装费", "packagingFee", "number", true, 0)}
            ${field("其他费用", "otherCost", "number", true, 0)}
            <div class="field">
              <label>状态</label>
              <select name="status" required>
                ${["待领料", "生产中", "已回库", "已结算", "异常"].map((status) => `<option>${status}</option>`).join("")}
              </select>
            </div>
            <div class="field full"><button class="btn primary" type="submit">创建生产单</button></div>
          </form>
        </div>
      </section>
    ` : ""}
    <section class="panel">
      <div class="panel-head"><h3>生产单</h3><span class="muted">关联皮料领用、化料领用、费用和成品回库</span></div>
      <div class="panel-body">${renderProductionOrderTable(state.productionOrders)}</div>
    </section>
  `;
}

function renderProductionOrderTable(rows) {
  if (!rows.length) return `<div class="empty">暂无生产单。先创建生产单，再进行皮料领用。</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>生产单号</th><th>生产内容</th><th>师傅 / 车间</th><th>皮料领用</th><th>化料领用</th><th>人工 / 加工</th><th>成品回库面积</th><th>生产总成本</th><th>单尺成本</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
          ${rows.map((order) => {
            const summary = getProductionIssueSummary(order.id);
            return `
              <tr>
                <td>${order.orderNo}</td>
                <td>
                  <strong>${escapeHtml(order.productName || "-")}</strong>
                  <span class="detail-line">${escapeHtml(order.purpose || "-")}</span>
                </td>
                <td>${escapeHtml(order.productionWorker || "-")}<span class="detail-line">${escapeHtml(order.workshop || "-")}</span></td>
                <td>${number(summary.issuedAreaSqft)} 平方尺<span class="detail-line">${money(summary.materialCost)} 元</span></td>
                <td>${state.chemicalIssues.filter((issue) => issue.productionOrderId === order.id).length} 笔<span class="detail-line">${money(getProductionChemicalCost(order.id))} 元</span></td>
                <td>${money(order.laborCost)} / ${money(order.processingFee)}</td>
                <td>${number(getProductionReturnedArea(order.id))} 平方尺</td>
                <td>${money(getProductionTotalCost(order))} 元</td>
                <td>${getProductionReturnedArea(order.id) ? `${money(getProductionUnitCost(order))} 元/尺` : "-"}</td>
                <td>${statusBadge(order.status)}</td>
                <td><div class="row-actions">
                  <button class="btn" data-production-detail="${order.id}">查看详情</button>
                  ${currentUser.role !== "manager" ? `<button class="btn primary" data-issue-production="${order.id}">皮料领用</button>` : ""}
                </div></td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderLeatherIssue(selectedProductionOrderId = "") {
  const availableInventory = state.finishedInventory.filter((item) => item.status === "可用" && toNumber(item.availableAreaSqft) > 0);
  return `
    <section class="panel">
      <div class="panel-head"><h3>皮料领用</h3><span class="muted">提交后扣减分选库存，并把皮料成本计入生产单</span></div>
      <div class="panel-body">
        ${!state.productionOrders.length ? `<div class="notice">还没有生产单，请先到“生产单”创建。</div>` : ""}
        ${!availableInventory.length ? `<div class="notice">当前没有可领用的分选库存。</div>` : ""}
        <form id="leatherIssueForm" class="form-grid" style="margin-top: 16px;">
          ${renderVoiceAssistant("leather_issue")}
          <div class="field">
            <label>生产单</label>
            <select name="productionOrderId" id="issueProductionOrder" required>
              <option value="">请选择生产单</option>
              ${state.productionOrders.map((order) => `<option value="${order.id}" ${Number(selectedProductionOrderId) === order.id ? "selected" : ""}>${order.orderNo} · ${escapeHtml(order.productName || "未命名生产")}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>来源库存</label>
            <select name="inventoryId" id="issueInventory" required>
              <option value="">按规格、供应商、库位选择库存</option>
              ${availableInventory.map((inventory) => {
                const batch = getBatch(inventory.batchId);
                return `<option value="${inventory.id}" data-spec="${inventory.specCategory}">${getLeatherIssueInventoryOptionLabel(inventory, batch)}</option>`;
              }).join("")}
            </select>
          </div>
          <div class="field">
            <label>规格类别</label>
            <input id="issueLeatherType" value="-" disabled />
          </div>
          <div class="field full"><div class="notice" id="issueInventoryPreview">选中库存后显示可用面积、可用重量、每公斤出尺和单尺成本。</div></div>
          ${field("本次领用面积 sqft", "issuedAreaSqft", "number", true)}
          <div class="field">
            <label>折算重量 kg</label>
            <input id="issueWeightPreview" value="0.000" disabled />
          </div>
          <div class="field">
            <label>本次皮料成本 元</label>
            <input id="issueCostPreview" value="0.00" disabled />
          </div>
          ${field("生产师傅", "productionWorker", "text")}
          ${field("车间", "workshop", "text")}
          ${field("领用人", "receivedBy", "text", true)}
          ${field("发料人", "issuedBy", "text", true, currentUser.realName)}
          ${field("用途", "purpose", "text")}
          ${textareaField("备注", "remark")}
          <div class="field full"><button class="btn primary" type="submit" ${!state.productionOrders.length || !availableInventory.length ? "disabled" : ""}>确认领用</button></div>
        </form>
      </div>
    </section>
    ${renderLeatherIssueRecords()}
  `;
}

function getLeatherIssueInventoryOptionLabel(inventory, batch = getBatch(inventory.batchId)) {
  const supplier = getSupplier(inventory.supplierId);
  const location = inventory.location ? `库位 ${inventory.location}` : "未设库位";
  return `${shortSpecName(inventory.specCategory)} · ${supplier?.supplierName || "未知供应商"} · ${location} · 可用 ${number(inventory.availableAreaSqft)} 尺 · 批次 ${batch?.batchNo || "-"} · 库存单 ${inventory.inventoryNo}`;
}

function renderLeatherIssueRecords() {
  return `
    <section class="panel">
      <div class="panel-head"><h3>皮料领用记录</h3></div>
      <div class="panel-body">${renderLeatherIssueTable(state.productionLeatherIssues)}</div>
    </section>
  `;
}

function renderLeatherIssueTable(rows) {
  if (!rows.length) return `<div class="empty">暂无皮料领用记录</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>领用单号</th><th>生产单</th><th>来源库存</th><th>批次 / 供应商</th><th>规格</th><th>领用面积</th><th>折算重量</th><th>单尺成本</th><th>皮料成本</th><th>师傅 / 车间</th><th>领用 / 发料</th><th>状态</th><th>时间</th></tr></thead>
        <tbody>
          ${rows.map((issue) => {
            const order = getProductionOrder(issue.productionOrderId);
            const inventory = state.finishedInventory.find((item) => item.id === issue.inventoryId);
            const batch = getBatch(issue.batchId);
            const supplier = getSupplier(issue.supplierId);
            return `
              <tr>
                <td>${issue.issueNo}</td>
                <td>${order?.orderNo || "-"}</td>
                <td>${inventory?.inventoryNo || "-"}</td>
                <td>${batch?.batchNo || "-"}<span class="detail-line">${escapeHtml(supplier?.supplierName || "-")}</span></td>
                <td>${shortSpecName(issue.leatherType)}</td>
                <td>${number(issue.issuedAreaSqft)} 平方尺</td>
                <td>${number(issue.issuedWeightKg, 3)} kg</td>
                <td>${money(issue.costPerSqft)} 元/尺</td>
                <td>${money(issue.materialCost)} 元</td>
                <td>${escapeHtml(issue.productionWorker || "-")}<span class="detail-line">${escapeHtml(issue.workshop || "-")}</span></td>
                <td>${escapeHtml(issue.receivedBy || "-")}<span class="detail-line">${escapeHtml(issue.issuedBy || "-")}</span></td>
                <td>${statusBadge(issue.status)}</td>
                <td>${formatDateTime(issue.createdAt)}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function getChemicalMaterial(id) {
  return state.chemicalMaterials.find((material) => material.id === Number(id));
}

function getChemicalInventoryByMaterial(materialId) {
  return state.chemicalInventory.find((item) => item.materialId === Number(materialId));
}

function getChemicalInventoryAmount(item) {
  return toNumber(item?.currentQuantity) * toNumber(item?.averageUnitPrice);
}

function getChemicalStockStatus(item) {
  const material = getChemicalMaterial(item?.materialId);
  const quantity = toNumber(item?.currentQuantity);
  const safetyStock = toNumber(material?.safetyStock);
  if (quantity <= 0) return "无库存";
  if (safetyStock > 0 && quantity < safetyStock) return "库存不足";
  return item?.status === "停用" ? "停用" : "可用";
}

function getLowStockChemicalRows() {
  return state.chemicalInventory.filter((item) => ["库存不足", "无库存"].includes(getChemicalStockStatus(item)));
}

function renderChemicalMaterials() {
  return `
    ${currentUser.role === "admin" ? `
      <section class="panel">
        <div class="panel-head"><h3>新增化料资料</h3></div>
        <div class="panel-body">
          <form id="chemicalMaterialForm" class="form-grid">
            ${field("化料编号", "chemicalCode", "text", true)}
            ${field("化料名称", "chemicalName", "text", true)}
            <div class="field">
              <label>化料类别</label>
              <select name="category" required>${CHEMICAL_CATEGORIES.map((item) => `<option>${item}</option>`).join("")}</select>
            </div>
            ${field("规格型号", "specModel")}
            ${field("默认单位", "defaultUnit", "text", true, "kg")}
            ${field("安全库存", "safetyStock", "number", true, 0)}
            <div class="field">
              <label>状态</label>
              <select name="status" required><option>启用</option><option>停用</option></select>
            </div>
            ${textareaField("备注", "remark")}
            <div class="field full"><button class="btn primary" type="submit">保存化料资料</button></div>
          </form>
        </div>
      </section>
    ` : ""}
    <section class="panel">
      <div class="panel-head"><h3>化料资料</h3></div>
      <div class="panel-body">${renderChemicalMaterialTable()}</div>
    </section>
  `;
}

function renderChemicalMaterialTable() {
  if (!state.chemicalMaterials.length) return `<div class="empty">暂无化料资料，请先维护化料档案。</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>化料编号</th><th>化料名称</th><th>类别</th><th>规格型号</th><th>默认单位</th><th>安全库存</th><th>备注</th><th>状态</th></tr></thead>
        <tbody>
          ${state.chemicalMaterials.map((material) => `
            <tr>
              <td>${escapeHtml(material.chemicalCode)}</td>
              <td>${escapeHtml(material.chemicalName)}</td>
              <td>${escapeHtml(material.category)}</td>
              <td>${escapeHtml(material.specModel || "-")}</td>
              <td>${escapeHtml(material.defaultUnit)}</td>
              <td>${number(material.safetyStock, 3)}</td>
              <td>${escapeHtml(material.remark || "-")}</td>
              <td>${statusBadge(material.status)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderChemicalInbound() {
  const enabledMaterials = state.chemicalMaterials.filter((material) => material.status === "启用");
  return `
    <section class="module-banner chemical-banner">
      <strong>化料入库入口</strong>
      <span>这里只登记化料，不会写入牛二层皮原料仓。</span>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>化料入库</h3></div>
      <div class="panel-body">
        ${!enabledMaterials.length ? `<div class="empty">请先在“化料资料”新增启用状态的化料。</div>` : `
          <form id="chemicalInboundForm" class="form-grid">
            ${field("供应商", "supplierName", "text", true)}
            <div class="field">
              <label>化料名称</label>
              <select name="materialId" id="chemicalInboundMaterial" required>
                ${enabledMaterials.map((material) => `<option value="${material.id}" data-unit="${escapeHtml(material.defaultUnit)}">${escapeHtml(material.chemicalName)} / ${escapeHtml(material.chemicalCode)}</option>`).join("")}
              </select>
            </div>
            ${field("批号", "lotNo", "text", true)}
            ${field("入库日期", "inboundDate", "date", true, today())}
            ${field("数量", "quantity", "number", true)}
            ${field("单位", "unit", "text", true, enabledMaterials[0]?.defaultUnit || "kg")}
            ${field("单价", "unitPrice", "number", true)}
            ${field("有效期", "expiryDate", "date")}
            ${field("仓库位置", "warehouseLocation", "text", true)}
            ${field("入库人", "inboundBy", "text", true, currentUser.realName)}
            <div class="field full"><div class="notice" id="chemicalInboundPreview">总金额按数量乘单价自动计算，提交后更新移动加权平均单价。</div></div>
            ${textareaField("备注", "remark")}
            <div class="field full"><button class="btn primary" type="submit">提交化料入库</button></div>
          </form>
        `}
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>最近入库单</h3></div>
      <div class="panel-body">${renderChemicalReceiptTable(state.chemicalReceipts.slice(0, 10))}</div>
    </section>
  `;
}

function renderChemicalReceiptTable(rows) {
  if (!rows.length) return `<div class="empty">暂无化料入库记录</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>入库单号</th><th>供应商</th><th>化料名称</th><th>批号</th><th>入库日期</th><th>数量</th><th>单价</th><th>总金额</th><th>有效期</th><th>仓库位置</th><th>入库人</th></tr></thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td>${row.receiptNo}</td>
              <td>${escapeHtml(row.supplierName)}</td>
              <td>${escapeHtml(getChemicalMaterial(row.materialId)?.chemicalName || "-")}</td>
              <td>${escapeHtml(row.lotNo)}</td>
              <td>${formatDate(row.inboundDate)}</td>
              <td>${number(row.quantity, 3)} ${escapeHtml(row.unit)}</td>
              <td>${money(row.unitPrice)}</td>
              <td>${money(row.totalAmount)}</td>
              <td>${formatDate(row.expiryDate)}</td>
              <td>${escapeHtml(row.warehouseLocation)}</td>
              <td>${escapeHtml(row.inboundBy)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderChemicalInventory() {
  const lowStockRows = getLowStockChemicalRows();
  return `
    ${lowStockRows.length ? `<section class="notice stock-warning">当前有 ${lowStockRows.length} 种化料库存不足。</section>` : ""}
    <section class="panel">
      <div class="panel-head"><h3>化料库存</h3><button class="btn" data-jump="chemicalLowStock">低库存提醒</button></div>
      <div class="panel-body">${renderChemicalInventoryTable(state.chemicalInventory)}</div>
    </section>
  `;
}

function renderChemicalInventoryTable(rows) {
  if (!rows.length) return `<div class="empty">暂无化料库存。提交化料入库后会自动生成。</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>化料编号</th><th>化料名称</th><th>类别</th><th>当前库存</th><th>单位</th><th>平均单价</th><th>库存金额</th><th>安全库存</th><th>仓库位置</th><th>状态</th></tr></thead>
        <tbody>
          ${rows.map((item) => {
            const material = getChemicalMaterial(item.materialId);
            const stockStatus = getChemicalStockStatus(item);
            return `
              <tr class="${["库存不足", "无库存"].includes(stockStatus) ? "row-warning" : ""}">
                <td>${escapeHtml(material?.chemicalCode || "-")}</td>
                <td>${escapeHtml(material?.chemicalName || "-")}</td>
                <td>${escapeHtml(material?.category || "-")}</td>
                <td>${number(item.currentQuantity, 3)}</td>
                <td>${escapeHtml(item.unit || material?.defaultUnit || "-")}</td>
                <td>${money(item.averageUnitPrice)}</td>
                <td>${money(getChemicalInventoryAmount(item))}</td>
                <td>${number(material?.safetyStock, 3)}</td>
                <td>${escapeHtml(item.warehouseLocation || "-")}</td>
                <td>${statusBadge(stockStatus)}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderChemicalLowStock() {
  return `
    <section class="panel">
      <div class="panel-head"><h3>低库存提醒</h3><button class="btn" data-jump="chemicalInbound">去化料入库</button></div>
      <div class="panel-body">${renderChemicalLowStockTable(getLowStockChemicalRows())}</div>
    </section>
  `;
}

function renderChemicalLowStockTable(rows) {
  if (!rows.length) return `<div class="empty">当前没有低于安全库存的化料。</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>化料编号</th><th>化料名称</th><th>类别</th><th>当前库存</th><th>安全库存</th><th>缺口</th><th>仓库位置</th><th>状态</th></tr></thead>
        <tbody>
          ${rows.map((item) => {
            const material = getChemicalMaterial(item.materialId);
            const gap = Math.max(toNumber(material?.safetyStock) - toNumber(item.currentQuantity), 0);
            return `
              <tr class="row-warning">
                <td>${escapeHtml(material?.chemicalCode || "-")}</td>
                <td>${escapeHtml(material?.chemicalName || "-")}</td>
                <td>${escapeHtml(material?.category || "-")}</td>
                <td>${number(item.currentQuantity, 3)} ${escapeHtml(item.unit)}</td>
                <td>${number(material?.safetyStock, 3)} ${escapeHtml(item.unit)}</td>
                <td>${number(gap, 3)} ${escapeHtml(item.unit)}</td>
                <td>${escapeHtml(item.warehouseLocation || "-")}</td>
                <td>${statusBadge(getChemicalStockStatus(item))}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderChemicalIssue() {
  const availableInventory = state.chemicalInventory.filter((item) => toNumber(item.currentQuantity) > 0);
  return `
    <section class="panel">
      <div class="panel-head"><h3>化料领用</h3></div>
      <div class="panel-body">
        ${!state.productionOrders.length ? `<div class="empty">请先在“生产单”建立生产单。</div>` : !availableInventory.length ? `<div class="empty">暂无可领用化料，请先入库。</div>` : `
          <form id="chemicalIssueForm" class="form-grid">
            ${renderVoiceAssistant("chemical_issue")}
            <div class="field">
              <label>关联生产单号</label>
              <select name="productionOrderId" required>
                ${state.productionOrders.map((order) => `<option value="${order.id}">${order.orderNo} / ${escapeHtml(order.status)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label>化料名称</label>
              <select name="materialId" id="chemicalIssueMaterial" required>
                ${availableInventory.map((item) => {
                  const material = getChemicalMaterial(item.materialId);
                  return `<option value="${item.materialId}" data-unit="${escapeHtml(item.unit)}" data-average="${item.averageUnitPrice}" data-stock="${item.currentQuantity}">${escapeHtml(material?.chemicalName || "-")} / 可用 ${number(item.currentQuantity, 3)} ${escapeHtml(item.unit)}</option>`;
                }).join("")}
              </select>
            </div>
            ${field("领用数量", "quantity", "number", true)}
            ${field("单位", "unit", "text", true, availableInventory[0]?.unit || "kg")}
            ${field("当前平均单价", "averageUnitPrice", "number", true, availableInventory[0]?.averageUnitPrice || 0)}
            ${field("领用人", "receiverName", "text", true)}
            ${field("操作员", "operatorName", "text", true, currentUser.realName)}
            ${dateTimeField("领用时间", "issuedAt", new Date())}
            <div class="field full"><div class="notice" id="chemicalIssuePreview">领用成本按当前移动平均单价计算。</div></div>
            ${textareaField("备注", "remark")}
            <div class="field full"><button class="btn primary" type="submit">提交化料领用</button></div>
          </form>
        `}
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>化料领用记录</h3></div>
      <div class="panel-body">${renderChemicalIssueTable(state.chemicalIssues)}</div>
    </section>
  `;
}

function renderChemicalIssueTable(rows) {
  if (!rows.length) return `<div class="empty">暂无化料领用记录</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>领用单号</th><th>生产单</th><th>化料名称</th><th>领用数量</th><th>当前平均单价</th><th>领用成本</th><th>领用人</th><th>操作员</th><th>领用时间</th><th>备注</th></tr></thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td>${row.issueNo}</td>
              <td>${getProductionOrder(row.productionOrderId)?.orderNo || "-"}</td>
              <td>${escapeHtml(getChemicalMaterial(row.materialId)?.chemicalName || "-")}</td>
              <td>${number(row.quantity, 3)} ${escapeHtml(row.unit)}</td>
              <td>${money(row.averageUnitPrice)}</td>
              <td>${money(row.issueCost)}</td>
              <td>${escapeHtml(row.receiverName)}</td>
              <td>${escapeHtml(row.operatorName)}</td>
              <td>${formatDateTime(row.issuedAt)}</td>
              <td>${escapeHtml(row.remark || "-")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderChemicalTransactions() {
  if (!state.chemicalTransactions.length) return `<section class="panel"><div class="panel-body"><div class="empty">暂无化料库存流水</div></div></section>`;
  return `
    <section class="panel">
      <div class="panel-head"><h3>化料库存流水</h3></div>
      <div class="panel-body">
        <div class="table-wrap">
          <table>
            <thead><tr><th>流水号</th><th>化料</th><th>流水类型</th><th>方向</th><th>数量变化</th><th>金额变化</th><th>操作人</th><th>时间</th><th>备注</th></tr></thead>
            <tbody>
              ${state.chemicalTransactions.map((row) => `
                <tr>
                  <td>${row.transactionNo}</td>
                  <td>${escapeHtml(row.chemicalCode)} / ${escapeHtml(row.chemicalName)}</td>
                  <td>${row.actionType}</td>
                  <td>${row.direction}</td>
                  <td>${number(row.quantityChange, 3)} ${escapeHtml(row.unit)}</td>
                  <td>${money(row.amountChange)}</td>
                  <td>${escapeHtml(row.operatedByName)}</td>
                  <td>${formatDateTime(row.operatedAt)}</td>
                  <td>${escapeHtml(row.remark || "-")}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function getProductionLeatherCost(orderId) {
  return state.productionLeatherIssues
    .filter((row) => row.productionOrderId === Number(orderId))
    .reduce((sum, row) => sum + toNumber(row.materialCost ?? row.issueCost), 0);
}

function getProductionChemicalCost(orderId) {
  return state.chemicalIssues
    .filter((row) => row.productionOrderId === Number(orderId))
    .reduce((sum, row) => sum + toNumber(row.issueCost), 0);
}

function getProductionIssuedArea(orderId) {
  return state.productionLeatherIssues
    .filter((row) => row.productionOrderId === Number(orderId))
    .reduce((sum, row) => sum + toNumber(row.issuedAreaSqft), 0);
}

function getProductionReturnedArea(orderId) {
  return state.productionReturns
    .filter((row) => row.productionOrderId === Number(orderId))
    .reduce((sum, row) => sum + toNumber(row.returnedAreaSqft), 0);
}

function getProductionTotalCost(order) {
  if (!order) return 0;
  return getProductionLeatherCost(order.id) +
    getProductionChemicalCost(order.id) +
    toNumber(order.laborCost) +
    toNumber(order.processingFee) +
    toNumber(order.packagingFee) +
    toNumber(order.otherCost);
}

function getProductionUnitCost(order) {
  const returnedArea = getProductionReturnedArea(order.id);
  return returnedArea > 0 ? getProductionTotalCost(order) / returnedArea : 0;
}

function renderTransactions() {
  if (!state.inventoryTransactions.length) {
    return `<section class="panel"><div class="panel-body"><div class="empty">暂无库存流水</div></div></section>`;
  }
  return `
    <section class="panel">
      <div class="panel-head"><h3>库存流水</h3></div>
      <div class="panel-body">
        <div class="table-wrap">
          <table>
            <thead><tr><th>流水号</th><th>批次</th><th>动作</th><th>方向</th><th>重量变化 kg</th><th>面积变化</th><th>操作人</th><th>时间</th><th>备注</th></tr></thead>
            <tbody>
              ${state.inventoryTransactions
                .map((row) => {
                  const batch = getBatch(row.batchId);
                  return `
                    <tr>
                      <td>${row.transactionNo}</td>
                      <td>${batch?.batchNo || "-"}</td>
                      <td>${row.actionType}</td>
                      <td>${row.direction}</td>
                      <td>${number(row.weightChangeKg, 3)}</td>
                      <td>${number(row.areaChangeSqft)} 平方尺</td>
                      <td>${escapeHtml(row.operatedByName)}</td>
                      <td>${formatDateTime(row.operatedAt)}</td>
                      <td>${escapeHtml(row.remark)}</td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function renderProductionReturns() {
  return `
    <section class="panel">
      <div class="panel-head"><h3>成品回库</h3></div>
      <div class="panel-body">
        ${!state.productionOrders.length ? `<div class="empty">请先创建生产单。</div>` : `
          <form id="productionReturnForm" class="form-grid">
            <div class="field">
              <label>关联生产单号</label>
              <select name="productionOrderId" required>${state.productionOrders.map((order) => `<option value="${order.id}">${order.orderNo}</option>`).join("")}</select>
            </div>
            ${field("成品回库面积 平方尺", "returnedAreaSqft", "number", true)}
            ${field("回库人", "returnedByName", "text", true, currentUser.realName)}
            ${dateTimeField("回库时间", "returnedAt", new Date())}
            <div class="field">
              <label>回库后状态</label>
              <select name="orderStatus"><option>待回库</option><option>已完成</option></select>
            </div>
            ${textareaField("备注", "remark")}
            <div class="field full"><button class="btn primary" type="submit">提交成品回库</button></div>
          </form>
        `}
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>成品回库记录</h3></div>
      <div class="panel-body">${renderProductionReturnTable(state.productionReturns)}</div>
    </section>
  `;
}

function renderProductionReturnTable(rows) {
  if (!rows.length) return `<div class="empty">暂无成品回库记录</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>回库单号</th><th>生产单</th><th>回库面积</th><th>回库人</th><th>回库时间</th><th>备注</th></tr></thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td>${row.returnNo}</td>
              <td>${getProductionOrder(row.productionOrderId)?.orderNo || "-"}</td>
              <td>${number(row.returnedAreaSqft)} 平方尺</td>
              <td>${escapeHtml(row.returnedByName)}</td>
              <td>${formatDateTime(row.returnedAt)}</td>
              <td>${escapeHtml(row.remark || "-")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderProductionLoss() {
  if (!state.productionOrders.length) return `<section class="panel"><div class="panel-body"><div class="empty">暂无生产单可核算损耗</div></div></section>`;
  return `
    <section class="panel">
      <div class="panel-head"><h3>生产损耗</h3></div>
      <div class="panel-body">
        <div class="table-wrap">
          <table>
            <thead><tr><th>生产单号</th><th>皮料发料面积</th><th>成品回库面积</th><th>损耗面积</th><th>损耗率</th><th>状态</th></tr></thead>
            <tbody>
              ${state.productionOrders.map((order) => {
                const issuedArea = getProductionIssuedArea(order.id);
                const returnedArea = getProductionReturnedArea(order.id);
                const lossArea = Math.max(issuedArea - returnedArea, 0);
                return `
                  <tr>
                    <td>${order.orderNo}</td>
                    <td>${number(issuedArea)} 平方尺</td>
                    <td>${number(returnedArea)} 平方尺</td>
                    <td>${number(lossArea)} 平方尺</td>
                    <td>${issuedArea ? `${number((lossArea / issuedArea) * 100)}%` : "-"}</td>
                    <td>${statusBadge(order.status)}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function renderBatchCosts() {
  if (!state.purchaseBatches.length) return `<section class="panel"><div class="panel-body"><div class="empty">暂无皮料批次成本</div></div></section>`;
  return `
    <section class="panel">
      <div class="panel-head"><h3>批次成本</h3></div>
      <div class="panel-body">
        <div class="table-wrap">
          <table>
            <thead><tr><th>采购批次</th><th>供应商</th><th>采购金额</th><th>分选入库面积</th><th>分选库存成本</th><th>平均单尺成本</th></tr></thead>
            <tbody>
              ${state.purchaseBatches.map((batch) => {
                const inventories = state.finishedInventory.filter((item) => item.batchId === batch.id && item.status !== "作废");
                const area = inventories.reduce((sum, item) => sum + toNumber(item.totalAreaSqft), 0);
                const amount = inventories.reduce((sum, item) => sum + toNumber(item.totalAreaSqft) * toNumber(item.unitCostPerSqft), 0);
                return `
                  <tr>
                    <td>${batch.batchNo}</td>
                    <td>${escapeHtml(getSupplier(batch.supplierId)?.supplierName || "-")}</td>
                    <td>${money(batch.purchaseAmount)}</td>
                    <td>${number(area)} 平方尺</td>
                    <td>${money(amount)}</td>
                    <td>${area ? `${money(amount / area)} 元/尺` : "-"}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function renderProductionCosts() {
  return `
    <section class="panel">
      <div class="panel-head"><h3>生产单成本</h3></div>
      <div class="panel-body">
        <div class="notice" style="margin-bottom: 16px;">生产总成本 = 皮料成本 + 化料成本 + 人工费 + 加工费 + 包装费 + 其他费用。</div>
        ${!state.productionOrders.length ? `<div class="empty">暂无生产单成本</div>` : `
          <div class="table-wrap">
            <table>
              <thead><tr><th>生产单</th><th>皮料成本</th><th>化料成本</th><th>人工费</th><th>加工费</th><th>包装费</th><th>其他费用</th><th>生产总成本</th></tr></thead>
              <tbody>
                ${state.productionOrders.map((order) => `
                  <tr>
                    <td>${order.orderNo}</td>
                    <td>${money(getProductionLeatherCost(order.id))}</td>
                    <td>${money(getProductionChemicalCost(order.id))}</td>
                    <td>${money(order.laborCost)}</td>
                    <td>${money(order.processingFee)}</td>
                    <td>${money(order.packagingFee)}</td>
                    <td>${money(order.otherCost)}</td>
                    <td><strong>${money(getProductionTotalCost(order))}</strong></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `}
      </div>
    </section>
  `;
}

function renderUnitCosts() {
  return `
    <section class="panel">
      <div class="panel-head"><h3>单尺成本</h3></div>
      <div class="panel-body">
        <div class="notice" style="margin-bottom: 16px;">成品单尺成本 = 生产总成本 / 成品回库面积。</div>
        ${!state.productionOrders.length ? `<div class="empty">暂无生产单可计算单尺成本</div>` : `
          <div class="table-wrap">
            <table>
              <thead><tr><th>生产单</th><th>生产总成本</th><th>成品回库面积</th><th>成品单尺成本</th><th>状态</th></tr></thead>
              <tbody>
                ${state.productionOrders.map((order) => `
                  <tr>
                    <td>${order.orderNo}</td>
                    <td>${money(getProductionTotalCost(order))}</td>
                    <td>${number(getProductionReturnedArea(order.id))} 平方尺</td>
                    <td>${getProductionReturnedArea(order.id) ? `${money(getProductionUnitCost(order))} 元/尺` : "待回库"}</td>
                    <td>${statusBadge(order.status)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `}
      </div>
    </section>
  `;
}

function renderProfitAnalysis() {
  const totalCost = state.productionOrders.reduce((sum, order) => sum + getProductionTotalCost(order), 0);
  const returnedArea = state.productionOrders.reduce((sum, order) => sum + getProductionReturnedArea(order.id), 0);
  return `
    <section class="grid stats">
      ${statCard("已归集生产成本", money(totalCost), "元")}
      ${statCard("成品回库面积", number(returnedArea), "平方尺")}
      ${statCard("已回库平均成本", returnedArea ? money(totalCost / returnedArea) : "-", "元/尺")}
    </section>
    <section class="panel">
      <div class="panel-head"><h3>利润分析</h3></div>
      <div class="panel-body"><div class="notice">当前原型已归集生产成本。销售单价、销售出库和收入字段尚未接入，利润分析页先保留成本口径入口。</div></div>
    </section>
  `;
}

function renderAuditLogs() {
  if (!state.auditLogs.length) {
    return `<section class="panel"><div class="panel-body"><div class="empty">暂无操作日志</div></div></section>`;
  }
  return `
    <section class="panel">
      <div class="panel-head"><h3>操作日志</h3></div>
      <div class="panel-body">
        <div class="table-wrap">
          <table>
            <thead><tr><th>时间</th><th>操作人</th><th>模块</th><th>动作</th><th>目标表</th><th>修改前</th><th>修改后</th></tr></thead>
            <tbody>
              ${state.auditLogs
                .map(
                  (log) => `
                    <tr>
                      <td>${formatDateTime(log.createdAt)}</td>
                      <td>${escapeHtml(log.userName)}</td>
                      <td>${log.moduleName}</td>
                      <td>${log.action}</td>
                      <td>${log.targetTable} #${log.targetId}</td>
                      <td><pre>${escapeHtml(JSON.stringify(log.beforeData || {}, null, 2))}</pre></td>
                      <td><pre>${escapeHtml(JSON.stringify(log.afterData || {}, null, 2))}</pre></td>
                    </tr>
                  `,
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function renderUsers() {
  return `
    <section class="panel">
      <div class="panel-head"><h3>用户管理</h3></div>
      <div class="panel-body">
        <div class="notice">当前 MVP 为本地演示版，密码暂用明文存储。正式后端版本必须使用加密密码和服务端权限校验。</div>
        <div class="table-wrap" style="margin-top: 16px;">
          <table>
            <thead><tr><th>账号</th><th>姓名</th><th>角色</th><th>状态</th><th>创建时间</th></tr></thead>
            <tbody>
              ${state.users
                .map(
                  (user) => `
                    <tr>
                      <td>${escapeHtml(user.username)}</td>
                      <td>${escapeHtml(user.realName)}</td>
                      <td>${ROLE_LABELS[user.role]}</td>
                      <td>${statusBadge(user.status === "enabled" ? "可用" : "锁定")}</td>
                      <td>${formatDateTime(user.createdAt)}</td>
                    </tr>
                  `,
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function renderPermissionSettings() {
  return `
    <section class="panel">
      <div class="panel-head"><h3>权限设置</h3></div>
      <div class="panel-body">
        <div class="notice" style="margin-bottom: 16px;">当前 MVP 先按角色控制菜单入口，正式版本可在这里细化到按钮和数据范围。</div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>角色</th><th>皮料管理</th><th>化料管理</th><th>生产管理</th><th>成本核算</th><th>系统管理</th></tr></thead>
            <tbody>
              <tr><td>管理员</td><td>维护与操作</td><td>维护与操作</td><td>维护与操作</td><td>查看</td><td>维护</td></tr>
              <tr><td>仓库操作员</td><td>分选、量尺、查看库存</td><td>入库、领用、查看库存</td><td>发料、回库、查看生产单</td><td>-</td><td>-</td></tr>
              <tr><td>老板 / 管理者</td><td>查看</td><td>查看</td><td>查看</td><td>查看</td><td>日志查看</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function field(label, name, type = "text", required = false, value = "") {
  return `
    <div class="field">
      <label>${label}</label>
      <input name="${name}" type="${type}" value="${escapeHtml(value)}" ${required ? "required" : ""} ${type === "number" ? 'step="0.001" min="0"' : ""} />
    </div>
  `;
}

function dateTimeField(label, name, value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  const localValue = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  return `
    <div class="field">
      <label>${label}</label>
      <input name="${name}" type="datetime-local" value="${localValue}" required />
    </div>
  `;
}

function textareaField(label, name) {
  return `
    <div class="field full">
      <label>${label}</label>
      <textarea name="${name}"></textarea>
    </div>
  `;
}

function renderVoiceAssistant(scene, source = "form") {
  const label = VOICE_SCENE_LABELS[scene] || "语音录入";
  return `
    <div class="voice-assistant field full" data-voice-scene="${scene}" data-voice-source="${source}" data-voice-result="">
      <div class="voice-assistant-head">
        <div>
          <strong>${label}语音录入</strong>
          <span>使用浏览器自带语音识别，不调用后端 AI；识别结果只用于填表。</span>
        </div>
        <div class="voice-actions">
          <button class="btn voice-record-btn" type="button">${uiIcon("mic")}<span>免费语音录入</span></button>
          <button class="btn" type="button" data-voice-reset hidden>重新录入</button>
        </div>
      </div>
      <div class="voice-result-grid" hidden>
        <div>
          <label>识别文字</label>
          <div class="voice-text" data-voice-text>等待录入</div>
        </div>
        <div>
          <label>解析结果预览</label>
          <pre data-voice-parsed>{}</pre>
        </div>
      </div>
      <div class="voice-warning" data-voice-warning hidden></div>
      <div class="voice-confirm-row">
        <button class="btn success" type="button" data-voice-confirm hidden>确认填入</button>
      </div>
    </div>
  `;
}

function bindPageEvents(page) {
  document.querySelectorAll("[data-jump]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.jump === "leatherPurchase" && currentUser.role === "admin") {
        leatherPurchaseView = "purchase";
      }
      currentPage = button.dataset.jump;
      render();
    });
  });

  document.querySelectorAll("[data-leather-purchase-view]").forEach((button) => {
    button.addEventListener("click", () => {
      leatherPurchaseView = button.dataset.leatherPurchaseView;
      render();
    });
  });

  document.querySelectorAll("[data-scroll-target]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector(`#${button.dataset.scrollTarget}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.querySelectorAll("[data-start-sort]").forEach((button) => {
    button.addEventListener("click", () => openSortingForm(Number(button.dataset.startSort)));
  });

  document.querySelectorAll("[data-start-measure]").forEach((button) => {
    button.addEventListener("click", () => openMeasuringForm(Number(button.dataset.startMeasure)));
  });

  document.querySelectorAll("[data-finish-sorting]").forEach((button) => {
    button.addEventListener("click", () => finishSorting(Number(button.dataset.finishSorting)));
  });

  document.querySelectorAll("[data-reopen-sorting]").forEach((button) => {
    button.addEventListener("click", () => reopenSorting(Number(button.dataset.reopenSorting)));
  });

  document.querySelectorAll("[data-detail-batch]").forEach((button) => {
    button.addEventListener("click", () => openBatchDetail(Number(button.dataset.detailBatch)));
  });

  document.querySelectorAll("[data-transfer]").forEach((button) => {
    button.addEventListener("click", () => openTransferCostForm(Number(button.dataset.transfer)));
  });

  document.querySelectorAll("[data-edit-purchase]").forEach((button) => {
    button.addEventListener("click", () => openPurchaseCorrectionForm(Number(button.dataset.editPurchase)));
  });

  document.querySelectorAll("[data-edit-sorting]").forEach((button) => {
    button.addEventListener("click", () => openSortingCorrectionForm(Number(button.dataset.editSorting)));
  });

  document.querySelectorAll("[data-edit-measure]").forEach((button) => {
    button.addEventListener("click", () => openMeasureCorrectionForm(Number(button.dataset.editMeasure)));
  });

  document.querySelectorAll("[data-edit-inventory]").forEach((button) => {
    button.addEventListener("click", () => openInventoryCorrectionForm(Number(button.dataset.editInventory)));
  });

  document.querySelectorAll("[data-production-detail]").forEach((button) => {
    button.addEventListener("click", () => openProductionOrderDetail(Number(button.dataset.productionDetail)));
  });

  document.querySelectorAll("[data-issue-production]").forEach((button) => {
    button.addEventListener("click", () => {
      currentPage = "leatherIssue";
      render();
      setLeatherIssueProduction(Number(button.dataset.issueProduction));
    });
  });

  bindInventoryDetailFilters();
  bindVoiceAssistants();
  bindChemicalMaterialForm();
  bindChemicalInboundForm();
  bindChemicalIssueForm();
  bindProductionReturnForm();

  if (page === "suppliers" || page === "leatherPurchase") {
    bindSupplierForm();
  }
  if (page === "leatherPurchase") {
    bindPurchaseForm();
  }
  if (page === "productionOrders") bindProductionOrderForm();
  if (page === "leatherIssue") bindLeatherIssueForm();
}

function bindVoiceAssistants() {
  document.querySelectorAll(".voice-assistant").forEach((panel) => {
    if (panel.dataset.bound === "true") return;
    panel.dataset.bound = "true";
    const recordButton = panel.querySelector(".voice-record-btn");
    const resetButton = panel.querySelector("[data-voice-reset]");
    const confirmButton = panel.querySelector("[data-voice-confirm]");
    let speechRecognizer = null;
    let browserSpeechRunning = false;

    recordButton?.addEventListener("click", async () => {
      if (browserSpeechRunning && speechRecognizer) {
        speechRecognizer.stop();
        return;
      }

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setVoiceWarning(panel, "当前浏览器不支持自带语音识别。请使用 Chrome、Edge 或 Safari 打开。");
        return;
      }

      speechRecognizer = new SpeechRecognition();
      speechRecognizer.lang = "zh-CN";
      speechRecognizer.continuous = false;
      speechRecognizer.interimResults = false;
      speechRecognizer.maxAlternatives = 1;

      speechRecognizer.addEventListener("start", () => {
        browserSpeechRunning = true;
        setVoiceWarning(panel, "正在听，请按提示词说话。再次点击结束识别。");
        recordButton.innerHTML = `${uiIcon("mic")}<span>停止识别</span>`;
      });
      speechRecognizer.addEventListener("result", (event) => {
        const text = [...event.results]
          .map((result) => result[0]?.transcript || "")
          .join("")
          .trim();
        if (!text) {
          setVoiceWarning(panel, "没有听清，请重新录入或手动填写。");
          return;
        }
        setVoiceWarning(panel, `识别到：${text}。正在解析字段...`);
        parseVoiceText(panel, text);
      });
      speechRecognizer.addEventListener("error", (event) => {
        const message = event.error === "not-allowed"
          ? "浏览器没有麦克风权限，请允许麦克风后重试。"
          : "浏览器语音识别失败，请重新录入或手动填写。";
        setVoiceWarning(panel, message);
      });
      speechRecognizer.addEventListener("end", () => {
        browserSpeechRunning = false;
        recordButton.disabled = false;
        recordButton.innerHTML = `${uiIcon("mic")}<span>免费语音录入</span>`;
      });
      speechRecognizer.start();
    });

    resetButton?.addEventListener("click", () => {
      panel.dataset.voiceResult = "";
      panel.querySelector(".voice-result-grid").hidden = true;
      panel.querySelector("[data-voice-confirm]").hidden = true;
      panel.querySelector("[data-voice-reset]").hidden = true;
      setVoiceWarning(panel, "");
    });

    confirmButton?.addEventListener("click", () => {
      const result = JSON.parse(panel.dataset.voiceResult || "{}");
      if (!result.parsed) return;
      const extraWarnings = panel.dataset.voiceSource === "dashboard"
        ? openDashboardVoiceDraft(panel, result)
        : applyVoiceParsedFields(panel, result);
      setVoiceWarning(panel, ["已填入表单，请人工核对无误后再提交。", ...extraWarnings].join(" "));
    });
  });
}

function parseVoiceText(panel, text) {
  const scene = panel.dataset.voiceScene;
  try {
    const result = parseRecognizedVoiceText(text, scene);
    panel.dataset.voiceResult = JSON.stringify(result);
    renderVoiceResult(panel, result);
  } catch (error) {
    setVoiceWarning(panel, error.message || "文字解析失败，请手动填写。");
  }
}

function renderVoiceResult(panel, result) {
  const resultGrid = panel.querySelector(".voice-result-grid");
  const textBox = panel.querySelector("[data-voice-text]");
  const parsedBox = panel.querySelector("[data-voice-parsed]");
  const warnings = result.warnings || [];
  if (resultGrid) resultGrid.hidden = false;
  if (textBox) textBox.textContent = result.text || "未识别到文字";
  if (parsedBox) parsedBox.textContent = JSON.stringify(result.parsed || {}, null, 2);
  panel.querySelector("[data-voice-confirm]").hidden = false;
  panel.querySelector("[data-voice-reset]").hidden = false;
  setVoiceWarning(panel, warnings.length ? warnings.join(" ") : "请核对解析结果，确认后填入表单。");
}

function setVoiceWarning(panel, message) {
  const warning = panel.querySelector("[data-voice-warning]");
  if (!warning) return;
  warning.textContent = message || "";
  warning.hidden = !message;
}

function parseRecognizedVoiceText(text, scene) {
  const parser = {
    sorting: parseVoiceSorting,
    measuring: parseVoiceMeasuring,
    leather_issue: parseVoiceLeatherIssue,
    chemical_issue: parseVoiceChemicalIssue,
  }[scene];
  if (!parser) throw new Error("scene 参数不支持");
  const { parsed, warnings } = parser(text);
  return {
    text: String(text || ""),
    scene,
    parsed,
    warnings,
    need_confirm: true,
  };
}

function normalizeVoiceText(text) {
  return String(text || "")
    .replace(/\s+/g, "")
    .replace(/[，。；、]/g, ",")
    .replace(/ＫＧ|ｋｇ/gi, "kg")
    .replace(/公斤|千克/g, "kg")
    .replace(/平方尺/g, "sqft")
    .replace(/尺/g, "sqft");
}

function escapeVoiceRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function chineseVoiceIntegerToNumber(input) {
  const text = String(input || "");
  let total = 0;
  let section = 0;
  let current = 0;
  const units = { 十: 10, 百: 100, 千: 1000 };
  for (const char of text) {
    if (Object.prototype.hasOwnProperty.call(VOICE_CN_DIGITS, char)) {
      current = VOICE_CN_DIGITS[char];
    } else if (char === "万") {
      section = (section + current) || 1;
      total += section * 10000;
      section = 0;
      current = 0;
    } else if (Object.prototype.hasOwnProperty.call(units, char)) {
      section += (current || 1) * units[char];
      current = 0;
    }
  }
  return total + section + current;
}

function parseVoiceNumberToken(token) {
  const raw = String(token || "").trim();
  if (!raw) return null;
  if (/^\d+(\.\d+)?$/.test(raw)) return Number(raw);
  if (raw.includes("点")) {
    const [intPart, decimalPart] = raw.split("点");
    const integer = chineseVoiceIntegerToNumber(intPart);
    const decimal = [...(decimalPart || "")]
      .map((char) => (Object.prototype.hasOwnProperty.call(VOICE_CN_DIGITS, char) ? VOICE_CN_DIGITS[char] : ""))
      .join("");
    return Number(`${integer}.${decimal || "0"}`);
  }
  if (raw === "半") return 0.5;
  const value = chineseVoiceIntegerToNumber(raw);
  return Number.isFinite(value) ? value : null;
}

function findVoiceLeatherType(text) {
  for (const [type, aliases] of Object.entries(VOICE_LEATHER_ALIASES)) {
    if (aliases.some((alias) => text.includes(alias))) return type;
  }
  return null;
}

function findVoiceQuantityAfterAlias(text, aliases, unitPattern) {
  const numberPattern = "([0-9]+(?:\\.[0-9]+)?|[零〇一二两三四五六七八九十百千万点半]+)";
  for (const alias of aliases) {
    const match = text.match(new RegExp(`${escapeVoiceRegExp(alias)}${numberPattern}${unitPattern}`));
    if (match) return parseVoiceNumberToken(match[1]);
  }
  return null;
}

function parseVoiceSorting(text) {
  const parsed = {};
  const normalized = normalizeVoiceText(text);
  const keys = {
    large: "large_weight_kg",
    medium: "medium_weight_kg",
    small: "small_weight_kg",
    waste: "waste_weight_kg",
  };
  Object.entries(VOICE_LEATHER_ALIASES).forEach(([type, aliases]) => {
    const value = findVoiceQuantityAfterAlias(normalized, aliases, "(?:kg)?");
    if (value !== null && value > 0) parsed[keys[type]] = value;
  });
  return { parsed, warnings: getVoiceMissingWarnings(parsed, Object.values(keys), "分选重量") };
}

function parseVoiceMeasuring(text) {
  const normalized = normalizeVoiceText(text);
  const parsed = {};
  const leatherType = findVoiceLeatherType(normalized);
  const area = normalized.match(/([0-9]+(?:\.[0-9]+)?|[零〇一二两三四五六七八九十百千万点半]+)sqft/);
  if (leatherType) parsed.leather_type = leatherType;
  if (area) parsed.area_sqft = parseVoiceNumberToken(area[1]);
  return { parsed, warnings: getVoiceMissingWarnings(parsed, ["leather_type", "area_sqft"], "量尺信息") };
}

function parseVoiceLeatherIssue(text) {
  const normalized = normalizeVoiceText(text);
  const parsed = {};
  const worker = normalized.match(/^(.+?)领/);
  const leatherType = findVoiceLeatherType(normalized);
  const area = normalized.match(/([0-9]+(?:\.[0-9]+)?|[零〇一二两三四五六七八九十百千万点半]+)sqft/);
  if (worker?.[1]) parsed.worker_name = worker[1].replace(/师傅师傅$/, "师傅");
  if (leatherType) parsed.leather_type = leatherType;
  if (area) parsed.issued_area_sqft = parseVoiceNumberToken(area[1]);
  return { parsed, warnings: getVoiceMissingWarnings(parsed, ["worker_name", "leather_type", "issued_area_sqft"], "皮料领用信息") };
}

function parseVoiceChemicalIssue(text) {
  const normalized = normalizeVoiceText(text);
  const numberPattern = "([0-9]+(?:\\.[0-9]+)?|[零〇一二两三四五六七八九十百千万点半]+)";
  const chemicals = [];
  normalized.split(",").forEach((segment) => {
    const match = segment.match(new RegExp(`^(.+?)${numberPattern}(kg)$`, "i"));
    if (!match) return;
    const name = match[1].replace(/^(领用|领取|拿|取)/, "").trim();
    const quantity = parseVoiceNumberToken(match[2]);
    if (name && quantity !== null && quantity > 0) chemicals.push({ name, quantity, unit: "kg" });
  });
  return {
    parsed: chemicals.length ? { chemicals } : {},
    warnings: chemicals.length ? [] : ["识别到文字，但未能完整提取化料名称、数量和单位，请检查后手动补充。"],
  };
}

function getVoiceMissingWarnings(parsed, requiredKeys, label) {
  const missing = requiredKeys.filter((key) => parsed[key] === undefined || parsed[key] === null || parsed[key] === "");
  return missing.length ? [`识别到文字，但未能完整提取${label}，请检查后手动补充。`] : [];
}

function applyVoiceParsedFields(panel, result) {
  const scene = panel.dataset.voiceScene;
  const parsed = result.parsed || {};
  if (scene === "sorting") return applySortingVoiceFields(parsed);
  if (scene === "measuring") return applyMeasuringVoiceFields(parsed);
  if (scene === "leather_issue") return applyLeatherIssueVoiceFields(parsed);
  if (scene === "chemical_issue") return applyChemicalIssueVoiceFields(parsed);
  return [];
}

function openDashboardVoiceDraft(panel, result) {
  const scene = panel.dataset.voiceScene;
  const card = panel.closest(".voice-hub-card");
  const targetValue = card?.querySelector("[data-voice-target]")?.value;
  if (!targetValue) return ["请先选择第 1 步里的业务对象。"];

  if (scene === "sorting") {
    openSortingForm(Number(targetValue));
    return applySortingVoiceFields(result.parsed || {});
  }
  if (scene === "measuring") {
    openMeasuringForm(Number(targetValue));
    return applyMeasuringVoiceFields(result.parsed || {});
  }
  if (scene === "leather_issue") {
    currentPage = "leatherIssue";
    render();
    setLeatherIssueProduction(Number(targetValue));
    return applyLeatherIssueVoiceFields(result.parsed || {});
  }
  if (scene === "chemical_issue") {
    currentPage = "chemicalIssue";
    render();
    setControlValue(document.querySelector("#chemicalIssueForm [name='productionOrderId']"), targetValue);
    return applyChemicalIssueVoiceFields(result.parsed || {});
  }
  return [];
}

function setControlValue(control, value) {
  if (!control || value === undefined || value === null || value === "") return;
  control.value = value;
  control.dispatchEvent(new Event("input", { bubbles: true }));
  control.dispatchEvent(new Event("change", { bubbles: true }));
}

function applySortingVoiceFields(parsed) {
  const form = document.querySelector("#sortingForm");
  const mapping = {
    large_weight_kg: "大规格牛二层",
    medium_weight_kg: "中规格牛二层",
    small_weight_kg: "小规格牛二层",
    waste_weight_kg: "次废料 / 不合格料",
  };
  Object.entries(mapping).forEach(([key, spec]) => {
    setControlValue(form?.querySelector(`[name="weight_${spec}"]`), parsed[key]);
  });
  return [];
}

function applyMeasuringVoiceFields(parsed) {
  const form = document.querySelector("#measureForm");
  const warnings = [];
  const spec = VOICE_LEATHER_TYPE_TO_SPEC[parsed.leather_type];
  if (spec) {
    const option = [...(form?.querySelector("#sortingItemSelect")?.options || [])].find((item) => item.dataset.spec === spec);
    if (option) {
      setControlValue(form.querySelector("#sortingItemSelect"), option.value);
    } else {
      warnings.push(`当前待量尺列表里没有${shortSpecName(spec)}，请手动选择规格。`);
    }
  }
  setControlValue(form?.querySelector("[name='actualAreaSqft']"), parsed.area_sqft);
  updateMeasurePreview();
  return warnings;
}

function applyLeatherIssueVoiceFields(parsed) {
  const form = document.querySelector("#leatherIssueForm");
  const warnings = [];
  const spec = VOICE_LEATHER_TYPE_TO_SPEC[parsed.leather_type];
  if (spec) {
    const option = [...(form?.querySelector("#issueInventory")?.options || [])].find((item) => item.dataset.spec === spec);
    if (option) {
      setControlValue(form.querySelector("#issueInventory"), option.value);
    } else {
      warnings.push(`当前可领库存里没有${shortSpecName(spec)}，请手动选择来源库存。`);
    }
  }
  setControlValue(form?.querySelector("[name='issuedAreaSqft']"), parsed.issued_area_sqft);
  if (parsed.worker_name) {
    setControlValue(form?.querySelector("[name='receivedBy']"), parsed.worker_name);
    const worker = form?.querySelector("[name='productionWorker']");
    if (worker && !worker.value) setControlValue(worker, parsed.worker_name);
  }
  updateLeatherIssuePreview();
  return warnings;
}

function applyChemicalIssueVoiceFields(parsed) {
  const form = document.querySelector("#chemicalIssueForm");
  const materialSelect = form?.querySelector("#chemicalIssueMaterial");
  const warnings = [];
  const chemicals = parsed.chemicals || [];
  const first = chemicals[0];
  if (!first) return ["未能提取化料明细，请手动补充。"];

  const material = state.chemicalMaterials.find((item) => first.name.includes(item.chemicalName) || item.chemicalName.includes(first.name));
  if (material) {
    setControlValue(materialSelect, material.id);
  } else {
    warnings.push(`没有匹配到“${first.name}”的化料资料，请手动选择。`);
  }
  setControlValue(form?.querySelector("[name='quantity']"), first.quantity);
  setControlValue(form?.querySelector("[name='unit']"), first.unit);
  if (chemicals.length > 1) {
    const summary = chemicals.map((item) => `${item.name}${number(item.quantity, 3)}${item.unit}`).join("，");
    const remark = form?.querySelector("[name='remark']");
    if (remark && !remark.value) setControlValue(remark, `语音包含多项化料：${summary}。当前表单已填入第一项，请分次提交其余化料。`);
    warnings.push("当前表单一次只能提交一种化料，已填入第一项，其余请分次提交。");
  }
  return warnings;
}

function bindInventoryDetailFilters() {
  const search = document.querySelector("#inventoryDetailSearch");
  const supplier = document.querySelector("#inventoryDetailSupplier");
  const spec = document.querySelector("#inventoryDetailSpec");
  const status = document.querySelector("#inventoryDetailStatus");
  if (!search || !supplier || !spec || !status) return;

  const filterRows = () => {
    const query = search.value.trim().toLowerCase();
    const supplierId = supplier.value;
    const specValue = spec.value;
    const statusValue = status.value;
    const rows = [...document.querySelectorAll("[data-inventory-detail-row]")];
    let visibleCount = 0;
    rows.forEach((row) => {
      const matches =
        (!query || row.dataset.search.includes(query)) &&
        (!supplierId || row.dataset.supplier === supplierId) &&
        (!specValue || row.dataset.spec === specValue) &&
        (!statusValue || row.dataset.status === statusValue);
      row.hidden = !matches;
      if (matches) visibleCount += 1;
    });
    const result = document.querySelector("#inventoryDetailResult");
    const empty = document.querySelector("#inventoryDetailEmpty");
    if (result) result.textContent = `找到 ${visibleCount} 笔库存明细`;
    if (empty) empty.hidden = visibleCount > 0;
  };

  [search, supplier, spec, status].forEach((control) => control.addEventListener("input", filterRows));
  [supplier, spec, status].forEach((control) => control.addEventListener("change", filterRows));
}

function bindSupplierForm() {
  const form = document.querySelector("#supplierForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const supplier = {
      id: nextId("suppliers"),
      supplierName: formData.get("supplierName").trim(),
      contactName: formData.get("contactName").trim(),
      phone: formData.get("phone").trim(),
      remark: formData.get("remark").trim(),
      createdBy: currentUser.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.suppliers.unshift(supplier);
    addAuditLog("供应商管理", "create", "suppliers", supplier.id, null, supplier);
    saveState();
    render();
  });
}

function bindPurchaseForm() {
  const form = document.querySelector("#purchaseForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const supplierId = Number(formData.get("supplierId"));
    const purchaseQuantity = toNumber(formData.get("purchaseQuantity"));
    const purchaseUnit = formData.get("purchaseUnit");
    const purchaseAmount = toNumber(formData.get("purchaseAmount"));
    const batchNo = `PB${today().replaceAll("-", "")}${String(state.counters.purchaseBatch++).padStart(3, "0")}`;
    const now = new Date().toISOString();
    const batch = {
      id: nextId("purchaseBatches"),
      batchNo,
      supplierId,
      purchaseDate: formData.get("purchaseDate"),
      materialName: formData.get("materialName").trim() || "牛二层皮胚",
      leatherOrigin: formData.get("leatherOrigin").trim(),
      inboundHumidityPercent: optionalNumber(formData.get("inboundHumidityPercent")),
      purchaseMethod: formData.get("purchaseMethod"),
      purchaseQuantity,
      purchaseUnit,
      purchaseAmount,
      handledBy: formData.get("handledBy").trim(),
      createdBy: currentUser.id,
      batchStatus: "待分选",
      remark: formData.get("remark").trim(),
      createdAt: now,
      updatedAt: now,
    };
    const raw = {
      id: nextId("rawInventory"),
      batchId: batch.id,
      supplierId,
      materialName: batch.materialName,
      leatherOrigin: batch.leatherOrigin,
      inboundHumidityPercent: batch.inboundHumidityPercent,
      quantity: purchaseQuantity,
      unit: purchaseUnit,
      weightKg: normalizeWeightToKg(purchaseQuantity, purchaseUnit),
      areaSqft: purchaseUnit === "平方尺" ? purchaseQuantity : 0,
      amount: purchaseAmount,
      warehouseName: "原料暂存仓",
      status: "未分选",
      createdBy: currentUser.id,
      createdAt: now,
      updatedAt: now,
    };
    state.purchaseBatches.unshift(batch);
    state.rawInventory.unshift(raw);
    addTransaction({
      inventoryType: "raw",
      inventoryId: raw.id,
      batchId: batch.id,
      actionType: "采购入库",
      direction: "in",
      weightChangeKg: raw.weightKg,
      areaChangeSqft: raw.areaSqft,
      beforeData: null,
      afterData: raw,
      remark: "新建采购后进入原料暂存仓",
    });
    addAuditLog("采购批次", "create", "purchase_batches", batch.id, null, batch);
    saveState();
    currentPage = "rawInventory";
    render();
  });
}

function bindChemicalMaterialForm() {
  const form = document.querySelector("#chemicalMaterialForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const chemicalCode = formData.get("chemicalCode").trim();
    if (state.chemicalMaterials.some((material) => material.chemicalCode === chemicalCode)) {
      alert("化料编号已存在");
      return;
    }
    const now = new Date().toISOString();
    const material = {
      id: nextId("chemicalMaterials"),
      chemicalCode,
      chemicalName: formData.get("chemicalName").trim(),
      category: formData.get("category"),
      specModel: formData.get("specModel").trim(),
      defaultUnit: formData.get("defaultUnit").trim(),
      safetyStock: toNumber(formData.get("safetyStock")),
      remark: formData.get("remark").trim(),
      status: formData.get("status"),
      createdBy: currentUser.id,
      createdAt: now,
      updatedAt: now,
    };
    state.chemicalMaterials.unshift(material);
    addAuditLog("化料资料", "create", "chemical_materials", material.id, null, material);
    saveState();
    render();
  });
}

function bindChemicalInboundForm() {
  const form = document.querySelector("#chemicalInboundForm");
  const materialSelect = document.querySelector("#chemicalInboundMaterial");
  if (!form || !materialSelect) return;
  const updatePreview = () => {
    const quantity = toNumber(form.querySelector("[name='quantity']")?.value);
    const unitPrice = toNumber(form.querySelector("[name='unitPrice']")?.value);
    document.querySelector("#chemicalInboundPreview").textContent = `本次总金额 ${money(quantity * unitPrice)} 元，提交后更新移动加权平均单价并生成化料库存流水。`;
  };
  const syncUnit = () => {
    form.querySelector("[name='unit']").value = materialSelect.selectedOptions[0]?.dataset.unit || "";
    updatePreview();
  };
  materialSelect.addEventListener("change", syncUnit);
  form.addEventListener("input", updatePreview);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const materialId = Number(formData.get("materialId"));
    const quantity = toNumber(formData.get("quantity"));
    const unitPrice = toNumber(formData.get("unitPrice"));
    const unit = formData.get("unit").trim();
    let inventory = getChemicalInventoryByMaterial(materialId);
    if (!getChemicalMaterial(materialId) || quantity <= 0) {
      alert("请确认化料和入库数量");
      return;
    }
    if (inventory && inventory.unit !== unit) {
      alert(`当前库存单位为 ${inventory.unit}，请保持入库单位一致`);
      return;
    }
    const now = new Date().toISOString();
    const receipt = {
      id: nextId("chemicalReceipts"),
      receiptNo: `CI${today().replaceAll("-", "")}${String(state.counters.chemicalReceipt++).padStart(4, "0")}`,
      supplierName: formData.get("supplierName").trim(),
      materialId,
      lotNo: formData.get("lotNo").trim(),
      inboundDate: formData.get("inboundDate"),
      quantity,
      unit,
      unitPrice,
      totalAmount: quantity * unitPrice,
      expiryDate: formData.get("expiryDate"),
      warehouseLocation: formData.get("warehouseLocation").trim(),
      inboundBy: formData.get("inboundBy").trim(),
      remark: formData.get("remark").trim(),
      createdBy: currentUser.id,
      createdAt: now,
    };
    const beforeInventory = inventory ? { ...inventory } : null;
    if (!inventory) {
      inventory = {
        id: nextId("chemicalInventory"),
        materialId,
        currentQuantity: 0,
        unit,
        averageUnitPrice: 0,
        warehouseLocation: receipt.warehouseLocation,
        status: "可用",
        createdAt: now,
        updatedAt: now,
      };
      state.chemicalInventory.unshift(inventory);
    }
    const nextQuantity = toNumber(inventory.currentQuantity) + quantity;
    inventory.averageUnitPrice = nextQuantity > 0 ? (getChemicalInventoryAmount(inventory) + receipt.totalAmount) / nextQuantity : unitPrice;
    inventory.currentQuantity = nextQuantity;
    inventory.warehouseLocation = receipt.warehouseLocation;
    inventory.status = "可用";
    inventory.updatedAt = now;
    state.chemicalReceipts.unshift(receipt);
    addChemicalTransaction({
      inventoryId: inventory.id,
      materialId,
      actionType: "采购入库",
      direction: "in",
      quantityChange: quantity,
      unit,
      amountChange: receipt.totalAmount,
      beforeData: beforeInventory,
      afterData: { ...inventory },
      remark: `化料入库 ${receipt.receiptNo}，批号 ${receipt.lotNo}`,
    });
    addAuditLog("化料入库", "create", "chemical_receipts", receipt.id, beforeInventory, { receipt, inventory: { ...inventory } });
    saveState();
    currentPage = "chemicalInventory";
    render();
  });
  syncUnit();
}

function bindChemicalIssueForm() {
  const form = document.querySelector("#chemicalIssueForm");
  const materialSelect = document.querySelector("#chemicalIssueMaterial");
  if (!form || !materialSelect) return;
  form.querySelector("[name='averageUnitPrice']").readOnly = true;
  const updatePreview = () => {
    const selected = materialSelect.selectedOptions[0];
    const quantity = toNumber(form.querySelector("[name='quantity']")?.value);
    const average = toNumber(selected?.dataset.average);
    form.querySelector("[name='unit']").value = selected?.dataset.unit || "";
    form.querySelector("[name='averageUnitPrice']").value = average;
    document.querySelector("#chemicalIssuePreview").textContent = `当前可领 ${number(selected?.dataset.stock, 3)} ${selected?.dataset.unit || ""}，本次领用成本 ${money(quantity * average)} 元。`;
  };
  materialSelect.addEventListener("change", updatePreview);
  form.addEventListener("input", updatePreview);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const inventory = getChemicalInventoryByMaterial(formData.get("materialId"));
    const order = getProductionOrder(formData.get("productionOrderId"));
    const quantity = toNumber(formData.get("quantity"));
    if (!inventory || !order || quantity <= 0) {
      alert("请确认生产单、化料和领用数量");
      return;
    }
    if (quantity - toNumber(inventory.currentQuantity) > 0.001) {
      alert(`领用数量不能超过当前库存 ${number(inventory.currentQuantity, 3)} ${inventory.unit}`);
      return;
    }
    const now = new Date().toISOString();
    const beforeInventory = { ...inventory };
    const issue = {
      id: nextId("chemicalIssues"),
      issueNo: `CO${today().replaceAll("-", "")}${String(state.counters.chemicalIssue++).padStart(4, "0")}`,
      productionOrderId: order.id,
      materialId: inventory.materialId,
      quantity,
      unit: inventory.unit,
      averageUnitPrice: inventory.averageUnitPrice,
      issueCost: quantity * toNumber(inventory.averageUnitPrice),
      receiverName: formData.get("receiverName").trim(),
      operatorName: formData.get("operatorName").trim(),
      issuedAt: new Date(formData.get("issuedAt")).toISOString(),
      remark: formData.get("remark").trim(),
      createdBy: currentUser.id,
      createdAt: now,
    };
    inventory.currentQuantity = Math.max(toNumber(inventory.currentQuantity) - quantity, 0);
    inventory.updatedAt = now;
    order.updatedAt = now;
    state.chemicalIssues.unshift(issue);
    addChemicalTransaction({
      inventoryId: inventory.id,
      materialId: inventory.materialId,
      actionType: "生产领用",
      direction: "out",
      quantityChange: quantity,
      unit: inventory.unit,
      amountChange: issue.issueCost,
      beforeData: beforeInventory,
      afterData: { ...inventory },
      remark: `计入生产单 ${order.orderNo}`,
    });
    addAuditLog("化料领用", "create", "chemical_issues", issue.id, beforeInventory, { issue, inventory: { ...inventory }, productionOrder: { ...order } });
    saveState();
    render();
  });
  updatePreview();
}

function bindProductionOrderForm() {
  const form = document.querySelector("#productionOrderForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const now = new Date().toISOString();
    const order = {
      id: nextId("productionOrders"),
      orderNo: `PO${today().replaceAll("-", "")}${String(state.counters.productionOrder++).padStart(4, "0")}`,
      productName: formData.get("productName").trim(),
      productionWorker: formData.get("productionWorker").trim(),
      workshop: formData.get("workshop").trim(),
      purpose: formData.get("purpose").trim(),
      leatherMaterialCost: 0,
      laborCost: toNumber(formData.get("laborCost")),
      processingFee: toNumber(formData.get("processingFee")),
      packagingFee: toNumber(formData.get("packagingFee")),
      otherCost: toNumber(formData.get("otherCost")),
      status: formData.get("status"),
      createdBy: currentUser.id,
      createdByName: currentUser.realName,
      createdAt: now,
      updatedAt: now,
    };
    state.productionOrders.unshift(order);
    addAuditLog("生产单", "create", "production_orders", order.id, null, order);
    saveState();
    render();
  });
}

function setLeatherIssueProduction(productionOrderId) {
  const select = document.querySelector("#issueProductionOrder");
  if (!select) return;
  select.value = String(productionOrderId);
  hydrateLeatherIssueProductionFields();
}

function bindLeatherIssueForm() {
  const form = document.querySelector("#leatherIssueForm");
  if (!form) return;
  form.querySelector("#issueInventory")?.addEventListener("change", updateLeatherIssuePreview);
  form.querySelector("[name='issuedAreaSqft']")?.addEventListener("input", updateLeatherIssuePreview);
  form.querySelector("#issueProductionOrder")?.addEventListener("change", hydrateLeatherIssueProductionFields);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitLeatherIssue(form);
  });
  hydrateLeatherIssueProductionFields();
  updateLeatherIssuePreview();
}

function hydrateLeatherIssueProductionFields() {
  const form = document.querySelector("#leatherIssueForm");
  if (!form) return;
  const order = getProductionOrder(form.querySelector("#issueProductionOrder")?.value);
  if (!order) return;
  const worker = form.querySelector("[name='productionWorker']");
  const workshop = form.querySelector("[name='workshop']");
  const purpose = form.querySelector("[name='purpose']");
  if (worker && !worker.value) worker.value = order.productionWorker || "";
  if (workshop && !workshop.value) workshop.value = order.workshop || "";
  if (purpose && !purpose.value) purpose.value = order.purpose || "";
}

function updateLeatherIssuePreview() {
  const form = document.querySelector("#leatherIssueForm");
  if (!form) return;
  const inventory = state.finishedInventory.find((item) => item.id === Number(form.querySelector("#issueInventory")?.value));
  const issuedAreaSqft = toNumber(form.querySelector("[name='issuedAreaSqft']")?.value);
  const preview = form.querySelector("#issueInventoryPreview");
  const leatherType = form.querySelector("#issueLeatherType");
  const weightPreview = form.querySelector("#issueWeightPreview");
  const costPreview = form.querySelector("#issueCostPreview");
  if (!inventory) {
    if (preview) preview.textContent = "选中库存后显示可用面积、可用重量、每公斤出尺和单尺成本。";
    if (leatherType) leatherType.value = "-";
    if (weightPreview) weightPreview.value = number(0, 3);
    if (costPreview) costPreview.value = money(0);
    return;
  }
  const batch = getBatch(inventory.batchId);
  const supplier = getSupplier(inventory.supplierId);
  const sqftPerKg = getInventorySqftPerKg(inventory);
  const issuedWeightKg = sqftPerKg > 0 ? issuedAreaSqft / sqftPerKg : 0;
  const materialCost = issuedAreaSqft * toNumber(inventory.unitCostPerSqft);
  if (leatherType) leatherType.value = inventory.specCategory;
  if (preview) {
    preview.textContent = `${shortSpecName(inventory.specCategory)} / ${supplier?.supplierName || "未知供应商"} / ${inventory.location ? `库位 ${inventory.location}` : "未设库位"}：可用 ${number(inventory.availableAreaSqft)} 平方尺，${number(getAvailableInventoryWeightKg(inventory), 3)} kg；批次 ${batch?.batchNo || "-"}，库存单 ${inventory.inventoryNo}；每公斤出尺 ${number(sqftPerKg, 4)}；单尺成本 ${money(inventory.unitCostPerSqft)} 元。`;
  }
  if (weightPreview) weightPreview.value = number(issuedWeightKg, 3);
  if (costPreview) costPreview.value = money(materialCost);
}

function submitLeatherIssue(form) {
  const formData = new FormData(form);
  const productionOrder = getProductionOrder(formData.get("productionOrderId"));
  const inventory = state.finishedInventory.find((item) => item.id === Number(formData.get("inventoryId")));
  const issuedAreaSqft = toNumber(formData.get("issuedAreaSqft"));
  if (!productionOrder) {
    alert("请选择生产单");
    return;
  }
  if (!inventory || inventory.status !== "可用") {
    alert("请选择可用的分选库存");
    return;
  }
  if (issuedAreaSqft <= 0) {
    alert("请输入本次领用面积");
    return;
  }
  const sqftPerKg = getInventorySqftPerKg(inventory);
  if (sqftPerKg <= 0) {
    alert("该库存缺少每公斤出尺，不能领用");
    return;
  }
  const availableAreaSqft = toNumber(inventory.availableAreaSqft);
  const availableWeightKg = getAvailableInventoryWeightKg(inventory);
  const issuedWeightKg = issuedAreaSqft / sqftPerKg;
  if (issuedAreaSqft - availableAreaSqft > 0.001 || issuedWeightKg - availableWeightKg > 0.001) {
    alert(`库存不足：当前可用 ${number(availableAreaSqft)} 平方尺，${number(availableWeightKg, 3)} kg`);
    return;
  }

  const now = new Date().toISOString();
  const beforeInventory = { ...inventory };
  const beforeProductionOrder = { ...productionOrder };
  const costPerSqft = toNumber(inventory.unitCostPerSqft);
  const materialCost = issuedAreaSqft * costPerSqft;
  inventory.availableAreaSqft = Math.max(availableAreaSqft - issuedAreaSqft, 0);
  inventory.availableWeightKg = Math.max(availableWeightKg - issuedWeightKg, 0);
  inventory.status = inventory.availableAreaSqft <= 0.001 ? "已用完" : "可用";
  inventory.updatedAt = now;

  const issue = {
    id: nextId("productionLeatherIssues"),
    issueNo: `LI${today().replaceAll("-", "")}${String(state.counters.leatherIssue++).padStart(4, "0")}`,
    productionOrderId: productionOrder.id,
    inventoryId: inventory.id,
    batchId: inventory.batchId,
    supplierId: inventory.supplierId,
    leatherType: inventory.specCategory,
    issuedAreaSqft,
    issuedWeightKg,
    sqftPerKg,
    costPerSqft,
    materialCost,
    productionWorker: formData.get("productionWorker").trim(),
    workshop: formData.get("workshop").trim(),
    purpose: formData.get("purpose").trim(),
    receivedBy: formData.get("receivedBy").trim(),
    issuedBy: formData.get("issuedBy").trim(),
    createdBy: currentUser.id,
    createdByName: currentUser.realName,
    status: "已领用",
    remark: formData.get("remark").trim(),
    createdAt: now,
    updatedAt: now,
  };
  state.productionLeatherIssues.unshift(issue);
  productionOrder.leatherMaterialCost = toNumber(productionOrder.leatherMaterialCost) + materialCost;
  if (productionOrder.status === "待领料") productionOrder.status = "生产中";
  productionOrder.updatedAt = now;
  addTransaction({
    inventoryType: "finished",
    inventoryId: inventory.id,
    batchId: inventory.batchId,
    actionType: "皮料领用",
    transactionType: "leather_issue",
    direction: "out",
    leatherType: inventory.specCategory,
    areaChangeSqft: -issuedAreaSqft,
    weightChangeKg: -issuedWeightKg,
    beforeAreaSqft: availableAreaSqft,
    afterAreaSqft: inventory.availableAreaSqft,
    beforeWeightKg: availableWeightKg,
    afterWeightKg: inventory.availableWeightKg,
    relatedOrderType: "leather_issue_order",
    relatedOrderId: issue.id,
    beforeData: beforeInventory,
    afterData: { inventory: { ...inventory }, issue },
    remark: `生产单 ${productionOrder.orderNo} 领用 ${shortSpecName(inventory.specCategory)} ${number(issuedAreaSqft)} 平方尺`,
  });
  addAuditLog("皮料领用", "create", "leather_issue_orders", issue.id, { inventory: beforeInventory, productionOrder: beforeProductionOrder }, { issue, inventory: { ...inventory }, productionOrder: { ...productionOrder } });
  saveState();
  currentPage = "leatherIssue";
  render();
}

function bindProductionReturnForm() {
  const form = document.querySelector("#productionReturnForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const order = getProductionOrder(formData.get("productionOrderId"));
    const returnedAreaSqft = toNumber(formData.get("returnedAreaSqft"));
    if (!order || returnedAreaSqft <= 0) {
      alert("请确认生产单和成品回库面积");
      return;
    }
    const now = new Date().toISOString();
    const beforeOrder = { ...order };
    const returnRecord = {
      id: nextId("productionReturns"),
      returnNo: `PR${today().replaceAll("-", "")}${String(state.counters.productionReturn++).padStart(4, "0")}`,
      productionOrderId: order.id,
      returnedAreaSqft,
      returnedByName: formData.get("returnedByName").trim(),
      returnedAt: new Date(formData.get("returnedAt")).toISOString(),
      remark: formData.get("remark").trim(),
      createdBy: currentUser.id,
      createdAt: now,
    };
    order.status = formData.get("orderStatus");
    order.updatedAt = now;
    state.productionReturns.unshift(returnRecord);
    addAuditLog("成品回库", "create", "production_returns", returnRecord.id, beforeOrder, { returnRecord, productionOrder: { ...order } });
    saveState();
    render();
  });
}

function normalizeWeightToKg(quantity, unit) {
  if (unit === "吨") return quantity * 1000;
  if (unit === "公斤") return quantity;
  return 0;
}

function canBatchSort(batch) {
  if (currentUser?.role === "manager" || !batch) return false;
  const raw = getRawByBatch(batch.id);
  return raw && !["已分选", "已转出"].includes(raw.status);
}

function canBatchMeasure(batch) {
  return currentUser?.role !== "manager" && batch && getPendingMeasureItems(batch.id).length > 0;
}

function canReopenSorting(batch) {
  if (currentUser?.role === "manager" || !batch) return false;
  const raw = getRawByBatch(batch.id);
  return raw?.status === "已分选";
}

function openSortingForm(batchId) {
  const batch = getBatch(batchId);
  const raw = getRawByBatch(batchId);
  const supplier = getSupplier(batch.supplierId);
  if (!batch || !raw) return;
  const sortedWeight = getBatchSortedWeightKg(batchId);
  const remainingWeight = getBatchRemainingWeightKg(batchId);
  const totalWeight = getBatchTotalWeightKg(batchId);
  const nextRound = state.sortingRecords.filter((record) => record.batchId === batchId).length + 1;

  app.querySelector(".main").innerHTML = `
    <section class="panel">
      <div class="panel-head"><h3>第 ${nextRound} 次规格分选</h3><button class="btn" id="backToRaw">返回</button></div>
      <div class="panel-body">
        <div class="detail-list">
          ${detailItem("批次编号", batch.batchNo)}
          ${detailItem("供应商", supplier?.supplierName || "-")}
          ${detailItem("采购数量", `${number(batch.purchaseQuantity, 3)} ${batch.purchaseUnit}`)}
          ${detailItem("原料总重量", totalWeight ? `${number(totalWeight, 3)} kg` : "-")}
          ${detailItem("已分选重量", `${number(sortedWeight, 3)} kg`)}
          ${detailItem("剩余未分选", totalWeight ? `${number(remainingWeight, 3)} kg` : "未按重量采购")}
          ${detailItem("皮革产地", batch.leatherOrigin || raw.leatherOrigin || "-")}
          ${detailItem("入库湿度", formatHumidity(batch.inboundHumidityPercent ?? raw.inboundHumidityPercent))}
          ${detailItem("采购金额", `${money(batch.purchaseAmount)} 元`)}
          ${detailItem("材料名称", batch.materialName)}
          ${detailItem("当前状态", batch.batchStatus)}
        </div>
        <div class="notice" style="margin-top: 18px;">这张表只记录本次分选结果。今天分多少就提交多少，明天继续点“记录本次分选”追加新记录。</div>
        <form id="sortingForm" style="margin-top: 18px;">
          ${renderVoiceAssistant("sorting")}
          <div class="table-wrap">
            <table>
              <thead><tr><th>规格类别</th><th>重量 kg</th><th>数量</th><th>备注</th></tr></thead>
              <tbody>
                ${SPEC_CATEGORIES.map(
                  (spec) => `
                    <tr>
                      <td>${spec}</td>
                      <td><input name="weight_${spec}" type="number" min="0" step="0.001" value="0" /></td>
                      <td><input name="quantity_${spec}" type="number" min="0" step="0.001" value="0" /></td>
                      <td><input name="remark_${spec}" /></td>
                    </tr>
                  `,
                ).join("")}
              </tbody>
            </table>
          </div>
          <div class="form-grid" style="margin-top: 16px;">
            ${field("分选人员", "sortingWorker", "text", true, currentUser.realName)}
            ${field("分选日期", "sortingDate", "date", true, today())}
            <div class="field full">
              <label><input name="finishSorting" type="checkbox" /> 本次提交后，本批原料已全部分选完成</label>
            </div>
            ${textareaField("备注", "remark")}
          </div>
          <div class="actions">
            <button class="btn primary" type="submit">提交本次分选</button>
          </div>
        </form>
      </div>
    </section>
  `;
  document.querySelector("#backToRaw").addEventListener("click", () => render());
  document.querySelector("#sortingForm").addEventListener("submit", (event) => {
    event.preventDefault();
    submitSorting(batchId, event.currentTarget);
  });
  bindVoiceAssistants();
}

function submitSorting(batchId, form) {
  const formData = new FormData(form);
  const now = new Date().toISOString();
  const batch = getBatch(batchId);
  const raw = getRawByBatch(batchId);
  const beforeBatch = { ...batch };
  const beforeRaw = { ...raw };
  const record = {
    id: nextId("sortingRecords"),
    batchId,
    sortingDate: formData.get("sortingDate"),
    sortingWorker: formData.get("sortingWorker").trim(),
    createdBy: currentUser.id,
    status: "已提交",
    remark: formData.get("remark").trim(),
    createdAt: now,
    updatedAt: now,
  };
  const sortingItemBaseId = nextId("sortingItems");
  const items = SPEC_CATEGORIES.map((spec, index) => ({
    id: sortingItemBaseId + index,
    sortingRecordId: record.id,
    batchId,
    specCategory: spec,
    weightKg: toNumber(formData.get(`weight_${spec}`)),
    quantity: toNumber(formData.get(`quantity_${spec}`)),
    unit: "公斤",
    remark: formData.get(`remark_${spec}`)?.trim() || "",
  })).filter((item) => item.weightKg > 0 || item.quantity > 0);

  if (!items.length) {
    alert("请至少录入一个规格的重量或数量");
    return;
  }

  const submittedWeight = items.reduce((sum, item) => sum + item.weightKg, 0);
  const totalWeight = getBatchTotalWeightKg(batchId);
  const remainingBefore = getBatchRemainingWeightKg(batchId);
  if (totalWeight > 0 && submittedWeight - remainingBefore > 0.001) {
    alert(`本次分选重量 ${number(submittedWeight, 3)} kg 已超过剩余未分选重量 ${number(remainingBefore, 3)} kg`);
    return;
  }

  state.sortingRecords.unshift(record);
  state.sortingItems.unshift(...items);
  const finishSorting = formData.get("finishSorting") === "on" || (totalWeight > 0 && remainingBefore - submittedWeight <= 0.001);
  raw.status = finishSorting ? "已分选" : "分选中";
  raw.updatedAt = now;
  refreshBatchProgress(batchId);
  addTransaction({
    inventoryType: "raw",
    inventoryId: raw.id,
    batchId,
    actionType: "规格分选",
    direction: "adjust",
    weightChangeKg: submittedWeight,
    areaChangeSqft: 0,
    beforeData: beforeRaw,
    afterData: raw,
    remark: finishSorting ? "提交本次分选，并结束本批分选" : "提交本次分选，剩余原料继续暂存",
  });
  addAuditLog("规格分选", "submit", "sorting_records", record.id, { batch: beforeBatch, raw: beforeRaw }, { record, items });
  saveState();
  currentPage = currentUser.role === "operator" ? "dashboard" : "fullMeasuring";
  render();
}

function finishSorting(batchId) {
  const batch = getBatch(batchId);
  const raw = getRawByBatch(batchId);
  if (!batch || !raw) return;
  if (!confirm("确认这批原料已经全部分选完成吗？确认后不能再继续录入新的分选记录。")) return;

  const beforeBatch = { ...batch };
  const beforeRaw = { ...raw };
  raw.status = "已分选";
  raw.updatedAt = new Date().toISOString();
  refreshBatchProgress(batchId);
  addAuditLog("规格分选", "submit", "raw_inventory", raw.id, { batch: beforeBatch, raw: beforeRaw }, { batch, raw });
  saveState();
  currentPage = currentUser.role === "operator" ? "dashboard" : "fullMeasuring";
  render();
}

function reopenSorting(batchId) {
  const batch = getBatch(batchId);
  const raw = getRawByBatch(batchId);
  if (!batch || !raw) return;
  const beforeBatch = { ...batch };
  const beforeRaw = { ...raw };
  raw.status = "分选中";
  raw.updatedAt = new Date().toISOString();
  refreshBatchProgress(batchId);
  addAuditLog("规格分选", "update", "raw_inventory", raw.id, { batch: beforeBatch, raw: beforeRaw }, { batch, raw });
  saveState();
  openSortingForm(batchId);
}

function openMeasuringForm(batchId) {
  const batch = getBatch(batchId);
  if (!batch) return;
  const supplier = getSupplier(batch.supplierId);
  const items = state.sortingItems.filter((item) => item.batchId === batchId);
  const measuredItemIds = new Set(
    state.measuringRecords
      .filter((record) => record.batchId === batchId && ["已提交", "已转库存"].includes(record.status))
      .map((record) => record.sortingItemId),
  );
  const pendingItems = items.filter((item) => !measuredItemIds.has(item.id));

  if (!pendingItems.length) {
    alert("该批次所有规格已经完成量尺。新量尺记录会在提交后自动入库。");
    return;
  }

  app.querySelector(".main").innerHTML = `
    <section class="panel">
      <div class="panel-head"><h3>全量量尺</h3><button class="btn" id="backToMeasure">返回</button></div>
      <div class="panel-body">
        <div class="detail-list">
          ${detailItem("批次编号", batch.batchNo)}
          ${detailItem("供应商", supplier?.supplierName || "-")}
          ${detailItem("采购金额", `${money(batch.purchaseAmount)} 元`)}
          ${detailItem("待量尺规格", `${pendingItems.length} 项`)}
        </div>
        <form id="measureForm" class="form-grid" style="margin-top: 18px;">
          ${renderVoiceAssistant("measuring")}
          <div class="field">
            <label>规格类别</label>
            <select name="sortingItemId" id="sortingItemSelect" required>
              ${pendingItems.map((item) => `<option value="${item.id}" data-spec="${item.specCategory}" data-weight="${item.weightKg}" data-quantity="${item.quantity || 0}">${item.specCategory}，${number(item.weightKg, 3)} kg，${number(item.quantity, 3)} 张</option>`).join("")}
            </select>
          </div>
          ${field("总重量 kg", "totalWeightKg", "number", true, pendingItems[0].weightKg)}
          ${field("总张数", "totalQuantity", "number", false, pendingItems[0].quantity || 0)}
          <div class="field full">
            <label>实测总面积 平方尺</label>
            <input name="actualAreaSqft" type="number" step="0.01" min="0" value="0" />
          </div>
          ${currentUser.role === "admin" ? `
            <div class="field">
              <label>手工单尺成本 元/尺</label>
              <input name="unitCostPerSqft" type="number" min="0" step="0.0001" required />
            </div>
            ${field("成本备注", "costRemark")}
          ` : `
            <div class="field full">
              <div class="notice">仓库操作员只提交量尺结果，成本由管理员确认后转入分选库存仓。</div>
            </div>
          `}
          ${field("测量人员", "measureWorker", "text", true, currentUser.realName)}
          ${field("测量日期", "measureDate", "date", true, today())}
          <div class="field full">
            <div class="notice" id="measurePreview">录入实测总面积后，系统自动计算每公斤出尺。</div>
          </div>
          <div class="field full">
            <button class="btn primary" type="submit">提交量尺</button>
          </div>
        </form>
      </div>
    </section>
  `;

  const updateWeight = () => {
    const selected = document.querySelector("#sortingItemSelect").selectedOptions[0];
    document.querySelector("[name='totalWeightKg']").value = selected.dataset.weight || 0;
    document.querySelector("[name='totalQuantity']").value = selected.dataset.quantity || 0;
    updateMeasurePreview();
  };
  document.querySelector("#backToMeasure").addEventListener("click", () => render());
  document.querySelector("#sortingItemSelect").addEventListener("change", updateWeight);
  document.querySelector("#measureForm").addEventListener("input", updateMeasurePreview);
  document.querySelector("#measureForm").addEventListener("submit", (event) => {
    event.preventDefault();
    submitMeasure(batchId, event.currentTarget);
  });
  bindVoiceAssistants();
  updateMeasurePreview();
}

function updateMeasurePreview() {
  const form = document.querySelector("#measureForm") || document.querySelector("#measureCorrectionForm");
  if (!form) return;
  const formData = new FormData(form);
  const totalWeight = toNumber(formData.get("totalWeightKg"));
  const actualArea = toNumber(formData.get("actualAreaSqft"));
  const sqftPerKg = totalWeight > 0 ? actualArea / totalWeight : 0;
  const text = `全量测量：实测总面积 = ${number(actualArea)} 平方尺，每公斤出尺 = ${number(sqftPerKg, 4)} 平方尺/kg`;
  document.querySelector("#measurePreview").textContent = text;
}

function submitMeasure(batchId, form) {
  const formData = new FormData(form);
  const sortingItemId = Number(formData.get("sortingItemId"));
  const sortingItem = state.sortingItems.find((item) => item.id === sortingItemId);
  const batch = getBatch(batchId);
  const beforeBatch = { ...batch };
  const totalWeightKg = toNumber(formData.get("totalWeightKg"));
  const totalQuantity = toNumber(formData.get("totalQuantity"));
  const actualAreaSqft = toNumber(formData.get("actualAreaSqft"));
  const unitCostText = String(formData.get("unitCostPerSqft") || "").trim();
  if (actualAreaSqft <= 0) {
    alert("请输入实测总面积");
    return;
  }
  if (currentUser.role === "admin" && !unitCostText) {
    alert("请输入手工单尺成本");
    return;
  }
  const finalAreaSqft = actualAreaSqft;

  const now = new Date().toISOString();
  const record = {
    id: nextId("measuringRecords"),
    batchId,
    sortingItemId,
    specCategory: sortingItem.specCategory,
    measureMethod: "全量测量",
    totalWeightKg,
    totalQuantity,
    sqftPerKg: totalWeightKg > 0 ? finalAreaSqft / totalWeightKg : 0,
    actualAreaSqft,
    finalAreaSqft,
    measureWorker: formData.get("measureWorker").trim(),
    createdBy: currentUser.id,
    measureDate: formData.get("measureDate"),
    status: "已提交",
    createdAt: now,
    updatedAt: now,
  };
  state.measuringRecords.unshift(record);
  refreshBatchProgress(batchId);

  addTransaction({
    inventoryType: "finished",
    inventoryId: null,
    batchId,
    actionType: "面积测量",
    direction: "adjust",
    weightChangeKg: totalWeightKg,
    areaChangeSqft: finalAreaSqft,
    beforeData: null,
    afterData: record,
    remark: `${sortingItem.specCategory}完成全量测量`,
  });
  addAuditLog("面积测量", "submit", "measuring_records", record.id, { batch: beforeBatch }, record);
  if (currentUser.role === "admin") {
    transferToFinishedInventory(
      batchId,
      {
        [record.id]: {
          unitCostPerSqft: toNumber(unitCostText),
          costRemark: formData.get("costRemark")?.trim() || "",
        },
      },
      [record.id],
    );
    return;
  }
  saveState();
  currentPage = "dashboard";
  render();
}

function openTransferCostForm(batchId) {
  if (!ensureAdminCorrection()) return;
  const batch = getBatch(batchId);
  const records = getReadyTransferRecords(batchId);
  if (!records.length) {
    alert("该批次暂无待确认成本的量尺记录");
    return;
  }

  const supplier = getSupplier(batch.supplierId);
  app.querySelector(".main").innerHTML = `
    <section class="panel">
      <div class="panel-head"><h3>分选入库成本确认</h3><button class="btn" id="backToMeasure">返回</button></div>
      <div class="panel-body">
        <div class="detail-list">
          ${detailItem("批次编号", batch.batchNo)}
          ${detailItem("供应商", supplier?.supplierName || "-")}
          ${detailItem("皮革产地", batch.leatherOrigin || "-")}
          ${detailItem("待入库记录", `${records.length} 项`)}
        </div>
        <div class="notice" style="margin-top: 18px;">正常量尺提交时会直接填写成本并入库。这里用于继续处理已量尺但中途退出、还没确认成本的记录。</div>
        <form id="transferCostForm" style="margin-top: 18px;">
          <div class="table-wrap">
            <table>
              <thead><tr><th>规格</th><th>重量 kg</th><th>实测面积</th><th>每公斤出尺</th><th>手工单尺成本 元/尺</th><th>成本备注</th></tr></thead>
              <tbody>
                ${records.map((record) => `
                  <tr>
                    <td>${shortSpecName(record.specCategory)}</td>
                    <td>${number(record.totalWeightKg, 3)}</td>
                    <td>${number(record.finalAreaSqft)} 平方尺</td>
                    <td>${record.totalWeightKg ? number(toNumber(record.finalAreaSqft) / toNumber(record.totalWeightKg), 4) : "-"}</td>
                    <td><input name="unitCost_${record.id}" type="number" min="0" step="0.0001" required placeholder="请输入" /></td>
                    <td><input name="costRemark_${record.id}" placeholder="例如供应商报价/老板确认" /></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
          <div class="actions">
            <button class="btn primary" type="submit">确认成本并转入库存</button>
          </div>
        </form>
      </div>
    </section>
  `;
  document.querySelector("#backToMeasure").addEventListener("click", () => render());
  document.querySelector("#transferCostForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const transferCosts = Object.fromEntries(records.map((record) => [
      record.id,
      {
        unitCostPerSqft: toNumber(formData.get(`unitCost_${record.id}`)),
        costRemark: formData.get(`costRemark_${record.id}`)?.trim() || "",
      },
    ]));
    transferToFinishedInventory(batchId, transferCosts);
  });
}

function transferToFinishedInventory(batchId, transferCosts = {}, recordIds = null) {
  const batch = getBatch(batchId);
  const raw = getRawByBatch(batchId);
  const readyRecords = getReadyTransferRecords(batchId);
  const selectedRecordIds = recordIds ? new Set(recordIds.map(Number)) : null;
  const records = selectedRecordIds
    ? readyRecords.filter((record) => selectedRecordIds.has(record.id))
    : readyRecords;
  if (!records.length) {
    alert("该批次暂无待确认成本的量尺记录");
    return;
  }
  const missingCostRecord = records.find((record) => transferCosts[record.id] === undefined || transferCosts[record.id].unitCostPerSqft < 0);
  if (missingCostRecord) {
    alert(`请先确认 ${shortSpecName(missingCostRecord.specCategory)} 的单尺成本`);
    return;
  }

  const now = new Date().toISOString();
  const beforeBatch = { ...batch };
  const beforeRaw = raw ? { ...raw } : null;
  const inventoryBaseId = nextId("finishedInventory");
  const inventories = records.map((record, index) => {
    const inventoryNo = `FI${today().replaceAll("-", "")}${String(state.counters.inventory++).padStart(4, "0")}`;
    const confirmedCost = transferCosts[record.id];
    return {
      id: inventoryBaseId + index,
      inventoryNo,
      measuringRecordId: record.id,
      batchId,
      supplierId: batch.supplierId,
      materialName: "牛二层皮",
      specCategory: record.specCategory,
      weightKg: record.totalWeightKg,
      availableWeightKg: record.totalWeightKg,
      sqftPerKg: record.sqftPerKg || (record.totalWeightKg ? record.finalAreaSqft / record.totalWeightKg : 0),
      totalAreaSqft: record.finalAreaSqft,
      availableAreaSqft: record.finalAreaSqft,
      unitCostPerSqft: confirmedCost.unitCostPerSqft,
      costRemark: confirmedCost.costRemark,
      costConfirmedBy: currentUser.id,
      costConfirmedByName: currentUser.realName,
      costConfirmedAt: now,
      warehouseName: "分选库存仓",
      location: "",
      status: "可用",
      createdBy: currentUser.id,
      createdAt: now,
      updatedAt: now,
    };
  });
  state.finishedInventory.unshift(...inventories);
  records.forEach((record) => {
    record.status = "已转库存";
    record.updatedAt = now;
  });
  if (raw && raw.status === "已分选") {
    const allItems = state.sortingItems.filter((item) => item.batchId === batchId);
    const transferredItemIds = new Set(
      state.measuringRecords
        .filter((record) => record.batchId === batchId && record.status === "已转库存")
        .map((record) => record.sortingItemId),
    );
    if (allItems.length > 0 && allItems.every((item) => transferredItemIds.has(item.id))) {
      raw.status = "已转出";
    }
  }
  if (raw) {
    raw.updatedAt = now;
  }
  refreshBatchProgress(batchId);

  inventories.forEach((inventory) => {
    addTransaction({
      inventoryType: "finished",
      inventoryId: inventory.id,
      batchId,
      actionType: "库存转入",
      direction: "in",
      weightChangeKg: inventory.weightKg,
      areaChangeSqft: inventory.totalAreaSqft,
      beforeData: null,
      afterData: inventory,
      remark: `由面积测量结果转入分选库存仓，手工确认成本 ${money(inventory.unitCostPerSqft)} 元/尺`,
    });
  });
  addAuditLog("分选库存仓", "create", "finished_inventory", batchId, { batch: beforeBatch, raw: beforeRaw }, { batch, inventories });
  saveState();
  currentPage = "finishedInventory";
  render();
}

function ensureAdminCorrection() {
  if (currentUser?.role === "admin") return true;
  alert("只有管理员可以修正数据");
  return false;
}

function option(value, selectedValue) {
  return `<option value="${escapeHtml(value)}" ${value === selectedValue ? "selected" : ""}>${escapeHtml(value)}</option>`;
}

function openPurchaseCorrectionForm(batchId) {
  if (!ensureAdminCorrection()) return;
  const batch = getBatch(batchId);
  const raw = getRawByBatch(batchId);
  if (!batch) return;
  app.querySelector(".main").innerHTML = `
    <section class="panel">
      <div class="panel-head"><h3>修正采购：${batch.batchNo}</h3><button class="btn" id="backFromCorrection">返回</button></div>
      <div class="panel-body">
        <div class="notice">管理员修正会写入操作日志。采购数量改小前，请确认不会小于已分选重量。</div>
        <form id="purchaseCorrectionForm" class="form-grid" style="margin-top: 16px;">
          <div class="field">
            <label>供应商</label>
            <select name="supplierId" required>
              ${state.suppliers.map((supplier) => `<option value="${supplier.id}" ${supplier.id === batch.supplierId ? "selected" : ""}>${escapeHtml(supplier.supplierName)}</option>`).join("")}
            </select>
          </div>
          ${field("采购日期", "purchaseDate", "date", true, batch.purchaseDate)}
          ${field("材料类型", "materialName", "text", true, batch.materialName)}
          ${field("皮革产地", "leatherOrigin", "text", false, batch.leatherOrigin)}
          ${field("入库湿度 %", "inboundHumidityPercent", "number", false, batch.inboundHumidityPercent)}
          <div class="field">
            <label>采购方式</label>
            <select name="purchaseMethod" required>
              ${["按重量采购", "按面积采购", "按批次采购"].map((item) => option(item, batch.purchaseMethod)).join("")}
            </select>
          </div>
          ${field("采购数量", "purchaseQuantity", "number", true, batch.purchaseQuantity)}
          <div class="field">
            <label>采购单位</label>
            <select name="purchaseUnit" required>
              ${["吨", "公斤", "平方尺", "批"].map((item) => option(item, batch.purchaseUnit)).join("")}
            </select>
          </div>
          ${field("采购金额", "purchaseAmount", "number", true, batch.purchaseAmount)}
          ${field("经办人", "handledBy", "text", false, batch.handledBy)}
          ${textareaField("备注", "remark")}
          <div class="field full"><button class="btn primary" type="submit">保存修正</button></div>
        </form>
      </div>
    </section>
  `;
  document.querySelector("[name='remark']").value = batch.remark || "";
  document.querySelector("#backFromCorrection").addEventListener("click", () => render());
  document.querySelector("#purchaseCorrectionForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const before = { batch: { ...batch }, raw: raw ? { ...raw } : null };
    const purchaseQuantity = toNumber(formData.get("purchaseQuantity"));
    const purchaseUnit = formData.get("purchaseUnit");
    const weightKg = normalizeWeightToKg(purchaseQuantity, purchaseUnit);
    const sortedWeight = getBatchSortedWeightKg(batchId);
    if (weightKg > 0 && sortedWeight - weightKg > 0.001) {
      alert(`采购重量不能小于已分选重量 ${number(sortedWeight, 3)} kg`);
      return;
    }

    batch.supplierId = Number(formData.get("supplierId"));
    batch.purchaseDate = formData.get("purchaseDate");
    batch.materialName = formData.get("materialName").trim() || "牛二层皮胚";
    batch.leatherOrigin = formData.get("leatherOrigin").trim();
    batch.inboundHumidityPercent = optionalNumber(formData.get("inboundHumidityPercent"));
    batch.purchaseMethod = formData.get("purchaseMethod");
    batch.purchaseQuantity = purchaseQuantity;
    batch.purchaseUnit = purchaseUnit;
    batch.purchaseAmount = toNumber(formData.get("purchaseAmount"));
    batch.handledBy = formData.get("handledBy").trim();
    batch.remark = formData.get("remark").trim();
    batch.updatedAt = new Date().toISOString();

    if (raw) {
      raw.supplierId = batch.supplierId;
      raw.materialName = batch.materialName;
      raw.leatherOrigin = batch.leatherOrigin;
      raw.inboundHumidityPercent = batch.inboundHumidityPercent;
      raw.quantity = batch.purchaseQuantity;
      raw.unit = batch.purchaseUnit;
      raw.weightKg = weightKg;
      raw.areaSqft = purchaseUnit === "平方尺" ? purchaseQuantity : 0;
      raw.amount = batch.purchaseAmount;
      raw.updatedAt = batch.updatedAt;
    }
    refreshBatchProgress(batchId);
    addAuditLog("数据修正", "update", "purchase_batches", batch.id, before, { batch: { ...batch }, raw: raw ? { ...raw } : null });
    saveState();
    currentPage = "batches";
    render();
  });
}

function openSortingCorrectionForm(recordId) {
  if (!ensureAdminCorrection()) return;
  const record = state.sortingRecords.find((item) => item.id === recordId);
  if (!record) return;
  const batch = getBatch(record.batchId);
  const items = state.sortingItems.filter((item) => item.sortingRecordId === record.id);
  app.querySelector(".main").innerHTML = `
    <section class="panel">
      <div class="panel-head"><h3>修正分选：${batch?.batchNo || "-"}</h3><button class="btn" id="backFromCorrection">返回</button></div>
      <div class="panel-body">
        <div class="notice">如果这个分选明细已经做过量尺，修正重量后请同步检查量尺记录。</div>
        <form id="sortingCorrectionForm" style="margin-top: 16px;">
          <div class="table-wrap">
            <table>
              <thead><tr><th>规格类别</th><th>重量 kg</th><th>数量</th><th>备注</th></tr></thead>
              <tbody>
                ${items.map((item) => `
                  <tr>
                    <td>${item.specCategory}</td>
                    <td><input name="weight_${item.id}" type="number" step="0.001" min="0" value="${item.weightKg}" /></td>
                    <td><input name="quantity_${item.id}" type="number" step="0.001" min="0" value="${item.quantity}" /></td>
                    <td><input name="remark_${item.id}" value="${escapeHtml(item.remark || "")}" /></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
          <div class="form-grid" style="margin-top: 16px;">
            ${field("分选人员", "sortingWorker", "text", true, record.sortingWorker)}
            ${field("分选日期", "sortingDate", "date", true, record.sortingDate)}
            ${textareaField("备注", "remark")}
          </div>
          <div class="actions"><button class="btn primary" type="submit">保存修正</button></div>
        </form>
      </div>
    </section>
  `;
  document.querySelector("[name='remark']").value = record.remark || "";
  document.querySelector("#backFromCorrection").addEventListener("click", () => render());
  document.querySelector("#sortingCorrectionForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const before = { record: { ...record }, items: items.map((item) => ({ ...item })) };
    const otherWeight = state.sortingItems
      .filter((item) => item.batchId === record.batchId && item.sortingRecordId !== record.id)
      .reduce((sum, item) => sum + toNumber(item.weightKg), 0);
    const newWeight = items.reduce((sum, item) => sum + toNumber(formData.get(`weight_${item.id}`)), 0);
    const rawWeight = getBatchTotalWeightKg(record.batchId);
    if (rawWeight > 0 && otherWeight + newWeight - rawWeight > 0.001) {
      alert(`分选总重量不能超过原料总重量 ${number(rawWeight, 3)} kg`);
      return;
    }

    record.sortingWorker = formData.get("sortingWorker").trim();
    record.sortingDate = formData.get("sortingDate");
    record.remark = formData.get("remark").trim();
    record.updatedAt = new Date().toISOString();
    items.forEach((item) => {
      item.weightKg = toNumber(formData.get(`weight_${item.id}`));
      item.quantity = toNumber(formData.get(`quantity_${item.id}`));
      item.remark = formData.get(`remark_${item.id}`)?.trim() || "";
    });
    refreshBatchProgress(record.batchId);
    addAuditLog("数据修正", "update", "sorting_records", record.id, before, { record: { ...record }, items: items.map((item) => ({ ...item })) });
    saveState();
    currentPage = "sorting";
    render();
  });
}

function findLinkedInventoryForMeasure(record) {
  const exact = state.finishedInventory.find((item) => item.measuringRecordId === record.id);
  if (exact) return exact;
  const candidates = state.finishedInventory.filter((item) => item.batchId === record.batchId && item.specCategory === record.specCategory);
  return candidates.length === 1 ? candidates[0] : null;
}

function openMeasureCorrectionForm(recordId) {
  if (!ensureAdminCorrection()) return;
  const record = state.measuringRecords.find((item) => item.id === recordId);
  if (!record) return;
  const batch = getBatch(record.batchId);
  app.querySelector(".main").innerHTML = `
    <section class="panel">
      <div class="panel-head"><h3>修正量尺：${batch?.batchNo || "-"} / ${record.specCategory}</h3><button class="btn" id="backFromCorrection">返回</button></div>
      <div class="panel-body">
        <div class="notice">如果这条量尺已经转入库存，系统会同步修正对应库存面积，并写入库存流水。</div>
        <form id="measureCorrectionForm" class="form-grid" style="margin-top: 16px;">
          ${field("总重量 kg", "totalWeightKg", "number", true, record.totalWeightKg)}
          ${field("总张数", "totalQuantity", "number", false, record.totalQuantity || 0)}
          <div class="field">
            <label>实测总面积 平方尺</label>
            <input name="actualAreaSqft" type="number" step="0.01" min="0" value="${record.actualAreaSqft || record.finalAreaSqft || 0}" />
          </div>
          ${field("测量人员", "measureWorker", "text", true, record.measureWorker)}
          ${field("测量日期", "measureDate", "date", true, record.measureDate)}
          <div class="field full"><div class="notice" id="measurePreview"></div></div>
          <div class="field full"><button class="btn primary" type="submit">保存修正</button></div>
        </form>
      </div>
    </section>
  `;
  document.querySelector("#backFromCorrection").addEventListener("click", () => render());
  document.querySelector("#measureCorrectionForm").addEventListener("input", updateMeasurePreview);
  document.querySelector("#measureCorrectionForm").addEventListener("submit", (event) => {
    event.preventDefault();
    saveMeasureCorrection(record.id, event.currentTarget);
  });
  updateMeasurePreview();
}

function saveMeasureCorrection(recordId, form) {
  const record = state.measuringRecords.find((item) => item.id === recordId);
  const linkedInventory = findLinkedInventoryForMeasure(record);
  const before = { record: { ...record }, inventory: linkedInventory ? { ...linkedInventory } : null };
  const formData = new FormData(form);
  const totalWeightKg = toNumber(formData.get("totalWeightKg"));
  const totalQuantity = toNumber(formData.get("totalQuantity"));
  const actualAreaSqft = toNumber(formData.get("actualAreaSqft"));
  if (actualAreaSqft <= 0) {
    alert("请输入实测总面积");
    return;
  }
  const finalAreaSqft = actualAreaSqft;

  record.measureMethod = "全量测量";
  record.totalWeightKg = totalWeightKg;
  record.totalQuantity = totalQuantity;
  record.sqftPerKg = totalWeightKg > 0 ? finalAreaSqft / totalWeightKg : 0;
  record.actualAreaSqft = actualAreaSqft;
  record.finalAreaSqft = finalAreaSqft;
  record.measureWorker = formData.get("measureWorker").trim();
  record.measureDate = formData.get("measureDate");
  record.updatedAt = new Date().toISOString();

  if (linkedInventory) {
    const usedArea = Math.max(toNumber(linkedInventory.totalAreaSqft) - toNumber(linkedInventory.availableAreaSqft), 0);
    linkedInventory.weightKg = totalWeightKg;
    linkedInventory.totalAreaSqft = finalAreaSqft;
    linkedInventory.availableAreaSqft = Math.max(finalAreaSqft - usedArea, 0);
    linkedInventory.availableWeightKg = estimateAvailableWeightKg(linkedInventory);
    linkedInventory.updatedAt = record.updatedAt;
    addTransaction({
      inventoryType: "finished",
      inventoryId: linkedInventory.id,
      batchId: record.batchId,
      actionType: "库存调整",
      direction: "adjust",
      weightChangeKg: toNumber(linkedInventory.weightKg) - toNumber(before.inventory?.weightKg),
      areaChangeSqft: toNumber(linkedInventory.totalAreaSqft) - toNumber(before.inventory?.totalAreaSqft),
      beforeData: before.inventory,
      afterData: linkedInventory,
      remark: "管理员修正量尺后同步库存",
    });
  }
  refreshBatchProgress(record.batchId);
  addAuditLog("数据修正", "update", "measuring_records", record.id, before, { record: { ...record }, inventory: linkedInventory ? { ...linkedInventory } : null });
  saveState();
  currentPage = "fullMeasuring";
  render();
}

function openInventoryCorrectionForm(inventoryId) {
  if (!ensureAdminCorrection()) return;
  const inventory = state.finishedInventory.find((item) => item.id === inventoryId);
  if (!inventory) return;
  app.querySelector(".main").innerHTML = `
    <section class="panel">
      <div class="panel-head"><h3>修正库存：${inventory.inventoryNo}</h3><button class="btn" id="backFromCorrection">返回</button></div>
      <div class="panel-body">
        <div class="notice">库存修正适合改库位、可用面积或异常库存。来源量尺录错时，建议优先修正量尺记录。</div>
        <form id="inventoryCorrectionForm" class="form-grid" style="margin-top: 16px;">
          ${field("库存重量 kg", "weightKg", "number", false, inventory.weightKg)}
          ${field("可用重量 kg", "availableWeightKg", "number", true, getAvailableInventoryWeightKg(inventory))}
          ${field("库存面积 平方尺", "totalAreaSqft", "number", true, inventory.totalAreaSqft)}
          ${field("可用面积 平方尺", "availableAreaSqft", "number", true, inventory.availableAreaSqft)}
          ${field("手工单尺成本 元/尺", "unitCostPerSqft", "number", true, inventory.unitCostPerSqft)}
          ${field("仓库位置", "location", "text", false, inventory.location)}
          <div class="field">
            <label>库存状态</label>
            <select name="status" required>
              ${["可用", "锁定", "已用完", "作废"].map((item) => option(item, inventory.status)).join("")}
            </select>
          </div>
          <div class="field full"><button class="btn primary" type="submit">保存修正</button></div>
        </form>
      </div>
    </section>
  `;
  document.querySelector("#backFromCorrection").addEventListener("click", () => render());
  document.querySelector("#inventoryCorrectionForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const before = { ...inventory };
    const totalArea = toNumber(formData.get("totalAreaSqft"));
    const availableArea = toNumber(formData.get("availableAreaSqft"));
    const totalWeight = toNumber(formData.get("weightKg"));
    const availableWeight = toNumber(formData.get("availableWeightKg"));
    if (availableArea - totalArea > 0.001) {
      alert("可用面积不能大于库存面积");
      return;
    }
    if (availableWeight - totalWeight > 0.001) {
      alert("可用重量不能大于库存重量");
      return;
    }
    inventory.weightKg = totalWeight;
    inventory.availableWeightKg = availableWeight;
    inventory.totalAreaSqft = totalArea;
    inventory.availableAreaSqft = availableArea;
    inventory.unitCostPerSqft = toNumber(formData.get("unitCostPerSqft"));
    inventory.costConfirmedBy = currentUser.id;
    inventory.costConfirmedByName = currentUser.realName;
    inventory.costConfirmedAt = new Date().toISOString();
    inventory.location = formData.get("location").trim();
    inventory.status = formData.get("status");
    inventory.updatedAt = new Date().toISOString();
    addTransaction({
      inventoryType: "finished",
      inventoryId: inventory.id,
      batchId: inventory.batchId,
      actionType: "库存调整",
      direction: "adjust",
      weightChangeKg: toNumber(inventory.weightKg) - toNumber(before.weightKg),
      areaChangeSqft: toNumber(inventory.totalAreaSqft) - toNumber(before.totalAreaSqft),
      beforeData: before,
      afterData: inventory,
      remark: "管理员直接修正库存",
    });
    addAuditLog("数据修正", "update", "finished_inventory", inventory.id, before, { ...inventory });
    saveState();
    currentPage = "finishedInventory";
    render();
  });
}

function detailItem(label, value) {
  return `<div class="detail-item"><small>${label}</small><strong>${escapeHtml(value)}</strong></div>`;
}

function openBatchDetail(batchId) {
  const batch = getBatch(batchId);
  if (!batch) return;
  const supplier = getSupplier(batch.supplierId);
  const raw = getRawByBatch(batchId);
  const sortingItems = state.sortingItems.filter((item) => item.batchId === batchId);
  const measures = state.measuringRecords.filter((item) => item.batchId === batchId);
  const inventories = state.finishedInventory.filter((item) => item.batchId === batchId);
  const logs = state.auditLogs.filter((log) => JSON.stringify(log.afterData).includes(batch.batchNo) || log.targetId === batch.id);

  app.querySelector(".main").innerHTML = `
    <section class="panel">
      <div class="panel-head"><h3>批次详情：${batch.batchNo}</h3><button class="btn" id="backFromDetail">返回</button></div>
      <div class="panel-body">
        <div class="detail-list">
          ${detailItem("供应商", supplier?.supplierName || "-")}
          ${detailItem("采购日期", formatDate(batch.purchaseDate))}
          ${detailItem("材料名称", batch.materialName)}
          ${detailItem("皮革产地", batch.leatherOrigin || raw?.leatherOrigin || "-")}
          ${detailItem("入库湿度", formatHumidity(batch.inboundHumidityPercent ?? raw?.inboundHumidityPercent))}
          ${detailItem("采购方式", batch.purchaseMethod)}
          ${detailItem("采购数量", `${number(batch.purchaseQuantity, 3)} ${batch.purchaseUnit}`)}
          ${detailItem("采购金额", `${money(batch.purchaseAmount)} 元`)}
          ${detailItem("批次状态", batch.batchStatus)}
          ${detailItem("经办人", batch.handledBy || "-")}
          ${detailItem("原料暂存状态", raw?.status || "-")}
        </div>
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>分选明细</h3></div>
      <div class="panel-body">${renderSimpleItems(sortingItems, ["specCategory", "weightKg", "quantity", "remark"])}</div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>量尺记录</h3></div>
      <div class="panel-body">${renderSimpleItems(measures, ["specCategory", "totalWeightKg", "finalAreaSqft", "sqftPerKg", "measureWorker"])}</div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>库存结果</h3></div>
      <div class="panel-body">${renderFinishedTable(inventories)}</div>
    </section>
  `;
  document.querySelector("#backFromDetail").addEventListener("click", () => render());
  document.querySelectorAll("[data-edit-inventory]").forEach((button) => {
    button.addEventListener("click", () => openInventoryCorrectionForm(Number(button.dataset.editInventory)));
  });
  bindInventoryDetailFilters();
}

function openProductionOrderDetail(productionOrderId) {
  const order = getProductionOrder(productionOrderId);
  if (!order) return;
  const issueRows = getProductionOrderIssueRows(order.id);
  const chemicalIssueRows = state.chemicalIssues.filter((issue) => issue.productionOrderId === order.id);
  const returnRows = state.productionReturns.filter((row) => row.productionOrderId === order.id);
  const summary = getProductionIssueSummary(order.id);
  app.querySelector(".main").innerHTML = `
    <section class="panel">
      <div class="panel-head">
        <h3>生产单详情：${order.orderNo}</h3>
        <div class="row-actions">
          ${currentUser.role !== "manager" ? `<button class="btn primary" id="detailIssueLeather">皮料领用</button>` : ""}
          <button class="btn" id="backFromProductionDetail">返回</button>
        </div>
      </div>
      <div class="panel-body">
        <div class="detail-list">
          ${detailItem("生产内容", order.productName || "-")}
          ${detailItem("生产师傅", order.productionWorker || "-")}
          ${detailItem("车间", order.workshop || "-")}
          ${detailItem("用途", order.purpose || "-")}
          ${detailItem("领用总面积", `${number(summary.issuedAreaSqft)} 平方尺`)}
          ${detailItem("折算总重量", `${number(summary.issuedWeightKg, 3)} kg`)}
          ${detailItem("皮料总成本", `${money(summary.materialCost)} 元`)}
          ${detailItem("化料总成本", `${money(getProductionChemicalCost(order.id))} 元`)}
          ${detailItem("人工费", `${money(order.laborCost)} 元`)}
          ${detailItem("加工费", `${money(order.processingFee)} 元`)}
          ${detailItem("包装费", `${money(order.packagingFee)} 元`)}
          ${detailItem("其他费用", `${money(order.otherCost)} 元`)}
          ${detailItem("成品回库面积", `${number(getProductionReturnedArea(order.id))} 平方尺`)}
          ${detailItem("生产总成本", `${money(getProductionTotalCost(order))} 元`)}
          ${detailItem("成品单尺成本", getProductionReturnedArea(order.id) ? `${money(getProductionUnitCost(order))} 元/尺` : "待回库")}
          ${detailItem("状态", order.status || "-")}
        </div>
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>皮料领用明细</h3></div>
      <div class="panel-body">${renderLeatherIssueTable(issueRows)}</div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>化料领用明细</h3></div>
      <div class="panel-body">${renderChemicalIssueTable(chemicalIssueRows)}</div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>成品回库明细</h3></div>
      <div class="panel-body">${renderProductionReturnTable(returnRows)}</div>
    </section>
  `;
  document.querySelector("#backFromProductionDetail")?.addEventListener("click", () => {
    currentPage = "productionOrders";
    render();
  });
  document.querySelector("#detailIssueLeather")?.addEventListener("click", () => {
    currentPage = "leatherIssue";
    render();
    setLeatherIssueProduction(order.id);
  });
}

function renderSimpleItems(rows, keys) {
  if (!rows.length) return `<div class="empty">暂无记录</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr>${keys.map((key) => `<th>${keyLabel(key)}</th>`).join("")}</tr></thead>
        <tbody>
          ${rows
            .map(
              (row) => `<tr>${keys.map((key) => `<td>${formatValueByKey(key, row[key])}</td>`).join("")}</tr>`,
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function keyLabel(key) {
  return {
    specCategory: "规格类别",
    weightKg: "重量 kg",
    quantity: "数量",
    remark: "备注",
    measureMethod: "测量方式",
    totalWeightKg: "总重量 kg",
    finalAreaSqft: "最终面积",
    sqftPerKg: "每公斤出尺",
    measureWorker: "测量人员",
  }[key] || key;
}

function formatValueByKey(key, value) {
  if (["weightKg", "quantity", "totalWeightKg"].includes(key)) return number(value, 3);
  if (key === "finalAreaSqft") return `${number(value)} 平方尺`;
  if (key === "sqftPerKg") return `${number(value, 4)} 平方尺/kg`;
  return escapeHtml(value || "-");
}

render();
