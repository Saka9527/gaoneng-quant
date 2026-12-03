import {
  QUANT_API_BASE_CPOLAR,
  QUANT_API_BASE_LOCAL,
  isLocalDocsHost,
  resolveQuantApiBase,
} from "/snippets/quant-backtest-config.jsx";

const API_BASE_KEY = "gn-quant-api-base-v4";
// 字面量双保险：即使 config snippet 缓存未刷新，本地也绝不走 cpolar。
const LOCAL_BACKTEST_URL = "http://127.0.0.1:8080";

const FALLBACK_BUY_PRIORITY = [
  { value: "CHANGE_DESC", label: "涨幅由大到小" },
  { value: "CHANGE_ASC", label: "涨幅由小到大" },
  { value: "FLOAT_CAP_DESC", label: "流通市值由大到小" },
  { value: "FLOAT_CAP_ASC", label: "流通市值由小到大" },
  { value: "PE_DESC", label: "市盈率由大到小" },
  { value: "PE_ASC", label: "市盈率由小到大" },
  { value: "AMOUNT_DESC", label: "成交额由大到小" },
  { value: "AMOUNT_ASC", label: "成交额由小到大" },
  { value: "TURNOVER_DESC", label: "换手率由大到小" },
  { value: "TURNOVER_ASC", label: "换手率由小到大" },
  { value: "TOTAL_CAP_DESC", label: "总市值由大到小" },
  { value: "TOTAL_CAP_ASC", label: "总市值由小到大" },
];

const FALLBACK_SELL = [
  { value: "MA_BREAK_5", label: "MA跌破5日线" },
  { value: "MA_BREAK_10", label: "MA跌破10日线" },
  { value: "MA_DEATH", label: "MA死叉日线" },
  { value: "MA_BREAK_20", label: "MA跌破20日线" },
  { value: "MA_BREAK_30", label: "MA跌破30日线" },
  { value: "MA_BREAK_60", label: "MA跌破60日线" },
  { value: "MACD_DEATH", label: "MACD死叉" },
  { value: "KDJ_DEATH", label: "KDJ死叉" },
  { value: "HOLD_PERIOD", label: "仅持股周期卖出" },
];

const FALLBACK_BENCHMARK = [
  { value: "000300", label: "沪深300" },
  { value: "000001", label: "上证指数" },
  { value: "399001", label: "深证指数" },
  { value: "399006", label: "创业板指" },
  { value: "000016", label: "上证50" },
  { value: "000905", label: "中证500" },
];

const FALLBACK_LOOKBACK = [
  { value: "6", label: "2021至今" },
  { value: "3", label: "最近三年" },
  { value: "2", label: "最近两年" },
  { value: "1", label: "最近一年" },
];

const FALLBACK_BUY_TIMING = [
  { value: "OPEN", label: "开盘买入" },
];

const FALLBACK_BUY_TIME = [
  { value: "09:30", label: "09:30" },
  { value: "09:35", label: "09:35" },
  { value: "10:00", label: "10:00" },
  { value: "10:30", label: "10:30" },
  { value: "11:00", label: "11:00" },
  { value: "13:00", label: "13:00" },
  { value: "13:30", label: "13:30" },
  { value: "14:00", label: "14:00" },
  { value: "14:30", label: "14:30" },
];

const FALLBACK_POSITION_MODE = [
  { value: "TRADE", label: "交易仓位" },
  { value: "INDICATOR", label: "指标仓位" },
];

const FALLBACK_POSITION_RATIO = [
  { value: "1", label: "满仓" },
  { value: "0.9", label: "9成" },
  { value: "0.8", label: "8成" },
  { value: "0.7", label: "7成" },
  { value: "0.6", label: "6成" },
  { value: "0.5", label: "5成" },
  { value: "0.4", label: "4成" },
  { value: "0.3", label: "3成" },
  { value: "0.2", label: "2成" },
  { value: "0.1", label: "1成" },
];

const FALLBACK_MAX_WEIGHT = [
  { value: "0.1", label: "10%" },
  { value: "0.2", label: "20%" },
  { value: "0.3", label: "30%" },
  { value: "0.5", label: "50%" },
  { value: "1", label: "100%" },
];

const FALLBACK_MAX_HOLDINGS = [1, 2, 3, 5, 10, 20, 30, 50].map((v) => ({
  value: String(v),
  label: String(v),
}));

const FALLBACK_MAX_DAILY_BUYS = [1, 2, 3, 5, 10].map((v) => ({
  value: String(v),
  label: String(v),
}));

function normalizeApiBase(url) {
  return String(url || "")
    .trim()
    .replace(/\/+$/, "");
}

function defaultApiBase() {
  return normalizeApiBase(resolveQuantApiBase());
}

function readStoredApiBase() {
  // 本地 Mintlify 预览：永远直连本机回测，忽略任何已保存的 cpolar/覆盖。
  if (isLocalDocsHost()) {
    try {
      localStorage.removeItem(API_BASE_KEY);
      localStorage.removeItem("gn-quant-api-base-v3");
      localStorage.removeItem("gn-quant-api-base-v2");
      localStorage.removeItem("gn-quant-api-base");
    } catch (e) {}
    return QUANT_API_BASE_LOCAL;
  }
  const fallback = defaultApiBase();
  try {
    const saved = normalizeApiBase(localStorage.getItem(API_BASE_KEY));
    if (!saved) return fallback;
    // 线上站点若误存了 localhost，浏览器也访问不到开发机。
    if (/^(http:\/\/)?(127\.0\.0\.1|localhost)(:|\/|$)/i.test(saved)) {
      localStorage.removeItem(API_BASE_KEY);
      return fallback;
    }
    return saved;
  } catch (e) {}
  return fallback;
}

function pct(v, digits) {
  if (v == null || Number.isNaN(Number(v))) return "--";
  const n = Number(v) * 100;
  const d = digits == null ? 2 : digits;
  const s = n.toFixed(d) + "%";
  return n > 0 ? "+" + s : s;
}

function num(v, digits) {
  if (v == null || Number.isNaN(Number(v))) return "--";
  return Number(v).toFixed(digits == null ? 2 : digits);
}

function toneClass(v) {
  if (v == null || Number.isNaN(Number(v)) || Number(v) === 0) return "";
  return Number(v) > 0 ? " up" : " down";
}

function parseCodes(text) {
  return String(text || "")
    .split(/[\s,，;；]+/)
    .map((s) => s.trim().replace(/\.(SH|SZ)$/i, "").replace(/^ths_/i, ""))
    .filter((s) => /^\d{6}$/.test(s));
}

function ymd(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}

function buildDailySelections(codes, lookbackYears) {
  const end = new Date();
  end.setDate(end.getDate() - 1);
  const start = new Date(end);
  start.setFullYear(start.getFullYear() - Math.max(1, Number(lookbackYears) || 3));
  const days = [];
  const cur = new Date(start);
  while (cur <= end) {
    const wd = cur.getDay();
    if (wd !== 0 && wd !== 6) {
      days.push({ date: ymd(cur), codes: codes.slice() });
    }
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

function unwrap(json) {
  if (!json || typeof json !== "object") return null;
  if (json.data != null) return json.data;
  return json;
}

function optionLabel(item) {
  if (!item) return "";
  if (typeof item === "string") return item;
  return item.label || item.name || item.value || item.id || item.code || String(item);
}

function optionValue(item) {
  if (!item) return "";
  if (typeof item === "string") return item;
  if (item.value != null) return String(item.value);
  if (item.id != null) return String(item.id);
  if (item.code != null) return String(item.code);
  return "";
}

function mapOptions(list, fallback) {
  if (!Array.isArray(list) || list.length === 0) return fallback;
  return list.map((it) => ({
    value: optionValue(it),
    label: optionLabel(it) || optionValue(it),
  }));
}

function mapLookbackOptions(list, fallback) {
  if (!Array.isArray(list) || list.length === 0) return fallback;
  return list.map((it) => ({
    value: String(it.years != null ? it.years : optionValue(it)),
    label: optionLabel(it) || String(it.years || ""),
  }));
}

function mapNumericOptions(list, fallback, labelFn) {
  if (!Array.isArray(list) || list.length === 0) return fallback;
  return list.map((it) => {
    if (it != null && typeof it === "object") {
      const v = it.value != null ? it.value : optionValue(it);
      return {
        value: String(v),
        label: it.label || labelFn(Number(v)),
      };
    }
    return { value: String(it), label: labelFn(Number(it)) };
  });
}

function menuCoordsFor(el) {
  const rect = el.getBoundingClientRect();
  const gap = 6;
  const maxH = 260;
  const spaceBelow = window.innerHeight - rect.bottom - 12;
  const spaceAbove = rect.top - 12;
  // 优先贴在触发器下方；仅当下方不足约两行时才上翻。
  const openUp = spaceBelow < 72 && spaceAbove > spaceBelow;
  const avail = openUp ? spaceAbove : spaceBelow;
  const height = Math.min(maxH, Math.max(72, avail));
  return {
    left: Math.round(rect.left),
    width: Math.round(rect.width),
    top: openUp
      ? Math.max(8, Math.round(rect.top - gap - height))
      : Math.round(rect.bottom + gap),
    maxHeight: height,
  };
}

function applyMenuBox(node, box) {
  node.style.position = "fixed";
  node.style.left = box.left + "px";
  node.style.top = box.top + "px";
  node.style.width = box.width + "px";
  node.style.maxHeight = box.maxHeight + "px";
  node.style.zIndex = "9999";
  node.style.right = "auto";
  node.style.bottom = "auto";
}

function QbtSelect({ value, options, onChange, disabled, placeholder }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const optsRef = useRef([]);
  const opts = Array.isArray(options) ? options : [];
  const current = opts.find((o) => String(o.value) === String(value));
  onChangeRef.current = onChange;
  optsRef.current = opts;

  useEffect(() => {
    if (!open) return undefined;
    const anchor = rootRef.current;
    if (!anchor || typeof document === "undefined") return undefined;

    const menu = document.createElement("div");
    menu.className = "qbt-dd-menu";
    menu.setAttribute("role", "listbox");
    applyMenuBox(menu, menuCoordsFor(anchor));

    optsRef.current.forEach((o) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "qbt-dd-item" + (String(o.value) === String(value) ? " active" : "");
      btn.setAttribute("role", "option");
      btn.textContent = o.label;
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        onChangeRef.current(String(o.value));
        setOpen(false);
      });
      menu.appendChild(btn);
    });

    document.body.appendChild(menu);
    menuRef.current = menu;

    function reposition() {
      if (rootRef.current && menuRef.current) {
        applyMenuBox(menuRef.current, menuCoordsFor(rootRef.current));
      }
    }
    function onDoc(e) {
      const inRoot = rootRef.current && rootRef.current.contains(e.target);
      const inMenu = menuRef.current && menuRef.current.contains(e.target);
      if (!inRoot && !inMenu) setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);

    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
      if (menu.parentNode) menu.parentNode.removeChild(menu);
      menuRef.current = null;
    };
  }, [open, value]);

  return (
    <div
      className={
        "qbt-dd" + (open ? " open" : "") + (disabled ? " disabled" : "")
      }
      ref={rootRef}
    >
      <button
        type="button"
        className="qbt-dd-trigger"
        disabled={!!disabled}
        aria-expanded={open}
        onClick={() => {
          if (disabled) return;
          setOpen(!open);
        }}
      >
        <span className="qbt-dd-value">
          {current ? current.label : placeholder || "请选择"}
        </span>
        <span className="qbt-dd-caret" aria-hidden="true">
          ▾
        </span>
      </button>
    </div>
  );
}

function EquityChart({ curve }) {
  const pts = Array.isArray(curve) ? curve : [];
  if (pts.length < 2) {
    return <div className="qbt-empty">暂无净值曲线</div>;
  }
  const w = 640;
  const h = 220;
  const pad = { t: 12, r: 12, b: 28, l: 44 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const init = Number(pts[0].equity) || 1;
  const rets = pts.map((p) => Number(p.equity) / init - 1);
  const benchRets = pts.map((p) => {
    const b = Number(p.benchmarkEquity);
    return b > 0 ? b / init - 1 : 0;
  });
  const all = rets.concat(benchRets);
  let min = Math.min(...all);
  let max = Math.max(...all);
  if (min === max) {
    min -= 0.01;
    max += 0.01;
  }
  const xAt = (i) => pad.l + (i / (pts.length - 1)) * innerW;
  const yAt = (v) => pad.t + ((max - v) / (max - min)) * innerH;
  const pathOf = (arr) =>
    arr
      .map((v, i) => (i === 0 ? "M" : "L") + xAt(i).toFixed(1) + " " + yAt(v).toFixed(1))
      .join(" ");
  const zeroY = yAt(0);
  const [hover, setHover] = useState(null);
  return (
    <div className="qbt-chart-wrap">
      <svg
        viewBox={"0 0 " + w + " " + h}
        className="qbt-chart"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * w;
          let best = 0;
          let bestDist = 1e9;
          for (let i = 0; i < pts.length; i++) {
            const d = Math.abs(xAt(i) - x);
            if (d < bestDist) {
              bestDist = d;
              best = i;
            }
          }
          setHover(best);
        }}
      >
        <line x1={pad.l} y1={zeroY} x2={w - pad.r} y2={zeroY} className="qbt-axis-zero" />
        <path d={pathOf(benchRets)} className="qbt-line-bench" fill="none" />
        <path d={pathOf(rets)} className="qbt-line-strat" fill="none" />
        {hover != null ? (
          <g>
            <line
              x1={xAt(hover)}
              y1={pad.t}
              x2={xAt(hover)}
              y2={h - pad.b}
              className="qbt-cross"
            />
            <circle cx={xAt(hover)} cy={yAt(rets[hover])} r="3.5" className="qbt-dot-strat" />
            <circle cx={xAt(hover)} cy={yAt(benchRets[hover])} r="3.5" className="qbt-dot-bench" />
          </g>
        ) : null}
        <text x={pad.l} y={h - 8} className="qbt-axis-label">
          {pts[0].date}
        </text>
        <text x={w - pad.r} y={h - 8} textAnchor="end" className="qbt-axis-label">
          {pts[pts.length - 1].date}
        </text>
      </svg>
      <div className="qbt-chart-legend">
        <span className="qbt-leg strat">策略</span>
        <span className="qbt-leg bench">基准</span>
        {hover != null ? (
          <span className="qbt-hover-tip">
            {pts[hover].date} · 策略 {pct(rets[hover])} · 基准 {pct(benchRets[hover])}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function QuantBacktestWorkbench() {
  // 本地预览：初始化就钉死本机，避免旧 bundle / localStorage 残留把请求打到 cpolar。
  const localFixed = LOCAL_BACKTEST_URL || QUANT_API_BASE_LOCAL;
  const initialBase = isLocalDocsHost() ? localFixed : readStoredApiBase();
  const [apiBase, setApiBase] = useState(initialBase);
  const [apiDraft, setApiDraft] = useState(initialBase);
  const [showApi, setShowApi] = useState(false);
  const [apiNote, setApiNote] = useState("");

  const [codesText, setCodesText] = useState("600519,000001");
  const [lookbackYears, setLookbackYears] = useState("3");
  const [benchmarkCode, setBenchmarkCode] = useState("000300");
  const [buyPriority, setBuyPriority] = useState("CHANGE_DESC");
  const [buyTiming, setBuyTiming] = useState("OPEN");
  const [useBuyDate, setUseBuyDate] = useState(false);
  const [buyDate, setBuyDate] = useState("");
  const [useBuyTime, setUseBuyTime] = useState(false);
  const [buyTime, setBuyTime] = useState("09:30");
  const [sellOnIndicator, setSellOnIndicator] = useState(true);
  const [sellSignal, setSellSignal] = useState("MA_DEATH");
  const [useStop, setUseStop] = useState(true);
  const [takeProfit, setTakeProfit] = useState("9");
  const [takeProfitTrail, setTakeProfitTrail] = useState("1");
  const [stopLoss, setStopLoss] = useState("5");
  const [usePeakTrail, setUsePeakTrail] = useState(false);
  const [peakTrail, setPeakTrail] = useState("1");
  const [holdingPeriodDays, setHoldingPeriodDays] = useState("2");
  const [initialCash, setInitialCash] = useState("1000000");
  const [positionMode, setPositionMode] = useState("TRADE");
  const [positionRatio, setPositionRatio] = useState("1");
  const [maxStockWeight, setMaxStockWeight] = useState("0.1");
  const [maxHoldings, setMaxHoldings] = useState("10");
  const [maxDailyBuys, setMaxDailyBuys] = useState("2");
  const [feeOn, setFeeOn] = useState(true);
  const [feeRate, setFeeRate] = useState("0.00015");
  const [slipOn, setSlipOn] = useState(false);
  const [slippage, setSlippage] = useState("0.001");
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const [lookbackOpts, setLookbackOpts] = useState(FALLBACK_LOOKBACK);
  const [buyPriorityOpts, setBuyPriorityOpts] = useState(FALLBACK_BUY_PRIORITY);
  const [buyTimingOpts] = useState(FALLBACK_BUY_TIMING);
  const [buyTimeOpts] = useState(FALLBACK_BUY_TIME);
  const [sellOpts, setSellOpts] = useState(FALLBACK_SELL);
  const [benchOpts, setBenchOpts] = useState(FALLBACK_BENCHMARK);
  const [positionModeOpts, setPositionModeOpts] = useState(FALLBACK_POSITION_MODE);
  const [positionRatioOpts, setPositionRatioOpts] = useState(FALLBACK_POSITION_RATIO);
  const [maxWeightOpts, setMaxWeightOpts] = useState(FALLBACK_MAX_WEIGHT);
  const [maxHoldingsOpts, setMaxHoldingsOpts] = useState(FALLBACK_MAX_HOLDINGS);
  const [maxDailyBuysOpts, setMaxDailyBuysOpts] = useState(FALLBACK_MAX_DAILY_BUYS);

  const [strategies, setStrategies] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [saveName, setSaveName] = useState("");
  const [showSave, setShowSave] = useState(false);
  const [tab, setTab] = useState("metrics");

  function applyApiBase(next, persist) {
    // 本地预览不允许改成 cpolar / 其它远程地址。
    if (isLocalDocsHost()) {
      const n = localFixed;
      setApiBase(n);
      setApiDraft(n);
      try {
        localStorage.removeItem(API_BASE_KEY);
      } catch (e) {}
      setApiNote("本地预览固定：" + n);
      return;
    }
    const n = normalizeApiBase(next);
    if (!n) {
      setApiNote("请输入有效地址");
      return;
    }
    setApiBase(n);
    setApiDraft(n);
    if (persist) {
      try {
        localStorage.setItem(API_BASE_KEY, n);
      } catch (e) {}
      setApiNote("已保存：" + n);
    }
  }

  function resetApiBase() {
    try {
      localStorage.removeItem(API_BASE_KEY);
    } catch (e) {}
    const n = defaultApiBase();
    setApiBase(n);
    setApiDraft(n);
    setApiNote("已恢复默认：" + n);
  }

  useEffect(() => {
    if (!isLocalDocsHost()) return;
    if (apiBase !== localFixed) {
      setApiBase(localFixed);
      setApiDraft(localFixed);
    }
  }, [apiBase]);

  async function api(path, opts) {
    // 最终防线：本地 hostname 时忽略 state，永远打本机回测。
    const root = isLocalDocsHost() ? localFixed : apiBase;
    const url = root + path;
    let resp;
    try {
      resp = await fetch(url, opts);
    } catch (e) {
      throw new Error("无法连接 " + url + "（" + (e.message || e) + "）");
    }
    const text = await resp.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch (e) {
      throw new Error("非 JSON 响应 HTTP " + resp.status + " @ " + url);
    }
    if (!resp.ok) {
      const gateway404 =
        resp.status === 404 && json && json.path && !json.success && json.error;
      const msg = gateway404
        ? "Not Found @ " +
          url +
          "（当前地址不是回测服务。localhost 请用 http://127.0.0.1:8080；线上站点才用 cpolar）"
        : (json && (json.message || json.error || json.msg)) ||
          "HTTP " + resp.status + " @ " + url;
      throw new Error(msg);
    }
    if (json && json.success === false) {
      throw new Error((json.message || "请求失败") + " @ " + url);
    }
    return unwrap(json);
  }

  async function loadMeta() {
    try {
      const meta = await api("/api/v1/portfolio/meta");
      if (!meta) return;
      const opts = meta.options || meta;
      setLookbackOpts(
        mapLookbackOptions(meta.lookbackPresets || opts.lookbackPresets, FALLBACK_LOOKBACK)
      );
      setBuyPriorityOpts(
        mapOptions(opts.buyPriority || meta.buyPriority, FALLBACK_BUY_PRIORITY)
      );
      setSellOpts(mapOptions(opts.sellSignal || meta.sellSignal, FALLBACK_SELL));
      setBenchOpts(
        mapOptions(
          opts.benchmark || meta.benchmark || meta.benchmarks,
          FALLBACK_BENCHMARK
        )
      );
      setPositionModeOpts(
        mapOptions(opts.positionMode || meta.positionMode, FALLBACK_POSITION_MODE)
      );
      setPositionRatioOpts(
        mapNumericOptions(
          opts.positionRatioOptions || meta.positionRatioOptions,
          FALLBACK_POSITION_RATIO,
          (n) => (n === 1 ? "满仓" : Math.round(n * 10) + "成")
        )
      );
      setMaxWeightOpts(
        mapNumericOptions(
          opts.maxStockWeightOptions || meta.maxStockWeightOptions,
          FALLBACK_MAX_WEIGHT,
          (n) => Math.round(n * 100) + "%"
        )
      );
      setMaxHoldingsOpts(
        mapNumericOptions(
          opts.maxHoldingsOptions || meta.maxHoldingsOptions,
          FALLBACK_MAX_HOLDINGS,
          (n) => String(n)
        )
      );
      setMaxDailyBuysOpts(
        mapNumericOptions(
          opts.maxDailyBuysOptions || meta.maxDailyBuysOptions,
          FALLBACK_MAX_DAILY_BUYS,
          (n) => String(n)
        )
      );
      const d = meta.defaults || {};
      if (d.buyPriority) setBuyPriority(String(d.buyPriority));
      if (d.buyDate) {
        setUseBuyDate(true);
        setBuyDate(String(d.buyDate));
      }
      if (d.buyTime) {
        setUseBuyTime(true);
        setBuyTime(String(d.buyTime));
      }
      if (d.sellSignal) setSellSignal(String(d.sellSignal));
      if (d.benchmarkCode) setBenchmarkCode(String(d.benchmarkCode));
      if (d.lookbackYears) setLookbackYears(String(d.lookbackYears));
      if (d.holdingPeriodDays) setHoldingPeriodDays(String(d.holdingPeriodDays));
      if (d.initialCash) setInitialCash(String(d.initialCash));
      if (d.positionMode) setPositionMode(String(d.positionMode));
      if (d.maxHoldings) setMaxHoldings(String(d.maxHoldings));
      if (d.maxDailyBuys) setMaxDailyBuys(String(d.maxDailyBuys));
      if (d.positionRatio != null) setPositionRatio(String(d.positionRatio));
      if (d.maxStockWeight != null) setMaxStockWeight(String(d.maxStockWeight));
      if (d.sellOnIndicator != null) setSellOnIndicator(!!d.sellOnIndicator);
      if (d.stopLoss != null || d.takeProfit != null) {
        setUseStop(Number(d.stopLoss) > 0 || Number(d.takeProfit) > 0);
      }
      if (d.stopLoss != null) setStopLoss(String(Number(d.stopLoss) * 100));
      if (d.takeProfit != null) setTakeProfit(String(Number(d.takeProfit) * 100));
      if (d.takeProfitTrail != null) {
        setTakeProfitTrail(String(Number(d.takeProfitTrail) * 100));
      }
      if (d.peakTrail != null && Number(d.peakTrail) > 0) {
        setUsePeakTrail(true);
        setPeakTrail(String(Number(d.peakTrail) * 100));
      }
      if (d.feeRate != null) {
        setFeeOn(Number(d.feeRate) > 0);
        if (Number(d.feeRate) > 0) setFeeRate(String(d.feeRate));
      }
      if (d.slippage != null) {
        setSlipOn(Number(d.slippage) > 0);
        if (Number(d.slippage) > 0) setSlippage(String(d.slippage));
      }
    } catch (e) {
      setError(
        "加载 meta 失败：" +
          (e.message || e) +
          "。请确认 D:\\project\\gn_quant\\gaoneng-quant-backtest 已在 8080 启动；当前 API：" +
          apiBase
      );
    }
  }

  async function loadStrategies() {
    try {
      const list = await api("/api/v1/portfolio/strategies");
      setStrategies(Array.isArray(list) ? list : []);
    } catch (e) {
      setStrategies([]);
    }
  }

  useEffect(() => {
    loadMeta();
    loadStrategies();
  }, [apiBase]);

  function buildConfig() {
    const codes = parseCodes(codesText);
    if (codes.length === 0) {
      throw new Error("请至少输入一只 6 位股票代码");
    }
    if (!sellOnIndicator && !useStop && !usePeakTrail) {
      throw new Error("请至少勾选「指标卖出」「止盈止损」或「回落卖出」");
    }
    const years = Math.max(1, Number(lookbackYears) || 3);
    const dailySelections = buildDailySelections(codes, years);
    return {
      lookbackYears: years,
      benchmarkCode,
      buyPriority,
      // 引擎字段：产品首期固定开盘买入，买入信号用目录默认。
      buySignal: "SMA_GOLDEN",
      buyDate: useBuyDate && buyDate ? String(buyDate).trim() : null,
      buyTime: useBuyTime && buyTime ? String(buyTime).trim() : null,
      sellOnIndicator: !!sellOnIndicator,
      sellSignal: sellOnIndicator ? sellSignal : "HOLD_PERIOD",
      holdingPeriodDays: Math.max(1, Number(holdingPeriodDays) || 2),
      initialCash: Math.max(10000, Number(initialCash) || 1000000),
      positionMode: positionMode || "TRADE",
      positionRatio: Number(positionRatio) || 1,
      maxStockWeight: Number(maxStockWeight) || 0.1,
      maxHoldings: Math.max(1, Number(maxHoldings) || 10),
      maxDailyBuys: Math.max(1, Number(maxDailyBuys) || 2),
      feeRate: feeOn ? Math.max(0, Number(feeRate) || 0) : 0,
      slippage: slipOn ? Math.max(0, Number(slippage) || 0) : 0,
      // 止盈止损：止盈 / 止盈回落 / 止损
      stopLoss: useStop ? Math.max(0, Number(stopLoss) || 0) / 100 : 0,
      takeProfit: useStop ? Math.max(0, Number(takeProfit) || 0) / 100 : 0,
      takeProfitTrail: useStop ? Math.max(0, Number(takeProfitTrail) || 0) / 100 : 0,
      // 回落卖出：无门槛，从持仓最高价回落
      peakTrail: usePeakTrail ? Math.max(0, Number(peakTrail) || 0) / 100 : 0,
      dailySelections,
    };
  }

  async function runBacktest() {
    setError("");
    setStatus("回测中…");
    setBusy(true);
    setResult(null);
    try {
      const cfg = buildConfig();
      const data = await api("/api/v1/portfolio/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cfg),
      });
      setResult(data);
      setTab("metrics");
      setStatus(
        "完成 · " +
          (data.tradingDays || 0) +
          " 日 · " +
          (data.computeMs != null ? data.computeMs + "ms" : "--")
      );
    } catch (e) {
      setError(e.message || String(e));
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  async function saveStrategy() {
    const name = String(saveName || "").trim();
    if (!name) {
      setError("请输入量化策略名称");
      return;
    }
    if (name.length > 10) {
      setError("策略名称不超过 10 个字");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const cfg = buildConfig();
      await api("/api/v1/portfolio/strategies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, config: cfg }),
      });
      setShowSave(false);
      setSaveName("");
      setStatus("已保存");
      await loadStrategies();
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setBusy(false);
    }
  }

  async function openStrategy(row) {
    setActiveId(String(row.strategyId || row.id || ""));
    const cfg = row.config || row.tradeConfig || {};
    if (cfg.lookbackYears != null) setLookbackYears(String(cfg.lookbackYears));
    if (cfg.benchmarkCode) setBenchmarkCode(String(cfg.benchmarkCode));
    if (cfg.buyPriority) setBuyPriority(String(cfg.buyPriority));
    if (cfg.buyDate) {
      setUseBuyDate(true);
      setBuyDate(String(cfg.buyDate));
    } else {
      setUseBuyDate(false);
    }
    if (cfg.buyTime) {
      setUseBuyTime(true);
      setBuyTime(String(cfg.buyTime));
    } else {
      setUseBuyTime(false);
    }
    if (cfg.sellSignal) setSellSignal(String(cfg.sellSignal));
    if (cfg.sellOnIndicator != null) setSellOnIndicator(!!cfg.sellOnIndicator);
    if (cfg.holdingPeriodDays != null) setHoldingPeriodDays(String(cfg.holdingPeriodDays));
    if (cfg.initialCash != null) setInitialCash(String(cfg.initialCash));
    if (cfg.positionMode) setPositionMode(String(cfg.positionMode));
    if (cfg.positionRatio != null) setPositionRatio(String(cfg.positionRatio));
    if (cfg.maxStockWeight != null) setMaxStockWeight(String(cfg.maxStockWeight));
    if (cfg.maxHoldings != null) setMaxHoldings(String(cfg.maxHoldings));
    if (cfg.maxDailyBuys != null) setMaxDailyBuys(String(cfg.maxDailyBuys));
    if (cfg.stopLoss != null || cfg.takeProfit != null) {
      setUseStop(Number(cfg.stopLoss) > 0 || Number(cfg.takeProfit) > 0);
    }
    if (cfg.stopLoss != null) setStopLoss(String(Number(cfg.stopLoss) * 100));
    if (cfg.takeProfit != null) setTakeProfit(String(Number(cfg.takeProfit) * 100));
    if (cfg.takeProfitTrail != null) setTakeProfitTrail(String(Number(cfg.takeProfitTrail) * 100));
    if (cfg.peakTrail != null && Number(cfg.peakTrail) > 0) {
      setUsePeakTrail(true);
      setPeakTrail(String(Number(cfg.peakTrail) * 100));
    } else {
      setUsePeakTrail(false);
    }
    const days = cfg.dailySelections;
    if (Array.isArray(days) && days[0] && Array.isArray(days[0].codes)) {
      setCodesText(days[0].codes.join(","));
    }
    if (row.totalReturn != null || row.result) {
      setResult({
        totalReturn: row.totalReturn,
        annualizedReturn: row.annualizedReturn,
        winRate: row.winRate,
        maxDrawdown: row.maxDrawdown,
        tradeCount: row.tradeCount,
        equityCurve: row.equityCurve || (row.result && row.result.equityCurve) || [],
        trades: row.trades || [],
        holdingPeriodDays: cfg.holdingPeriodDays,
      });
    }
  }

  const trades = result && Array.isArray(result.trades) ? result.trades : [];
  const sells = trades.filter((t) => String(t.side || t.type || "").toUpperCase().indexOf("SELL") >= 0 || t.pnl != null);

  const apiTitle = isLocalDocsHost() ? localFixed : apiBase;

  return (
    <div className="qbt-shell not-prose">
      <style>{`
/* spacing also enforced in /quant-backtest.css (!important) for Mintlify cache */
.qbt-shell {
  --qbt-line: color-mix(in srgb, currentColor 14%, transparent);
  --qbt-line-strong: color-mix(in srgb, currentColor 22%, transparent);
  --qbt-fill: color-mix(in srgb, currentColor 4%, transparent);
  --qbt-fill-2: color-mix(in srgb, currentColor 7%, transparent);
  --qbt-accent: rgb(var(--primary));
  color: inherit;
  font-size: 13px;
  line-height: 1.45;
}
html.dark .qbt-shell { --qbt-accent: rgb(var(--primary-light)); }
.qbt-side, .qbt-main {
  border: 1px solid var(--qbt-line);
  border-radius: 16px;
  background: var(--qbt-fill);
  backdrop-filter: blur(8px);
}
.qbt-side { padding: 16px; display:flex; flex-direction:column; gap:14px; }
.qbt-main { padding: 22px 24px 28px; position:relative; }
.qbt-side-head, .qbt-head {
  display:flex; align-items:center; justify-content:space-between; gap:12px;
  margin-bottom: 4px;
}
.qbt-title { font-weight:650; font-size:13.5px; letter-spacing:.01em; }
.qbt-pill {
  display:inline-flex; align-items:center; gap:6px;
  border: 1px solid var(--qbt-line);
  border-radius: 999px;
  padding: 3px 9px;
  font-size: 11.5px;
  opacity: .85;
  max-width: 16rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.qbt-pill::before {
  content:""; width:6px; height:6px; border-radius:50%;
  background: #22c55e; flex: 0 0 auto;
}
.qbt-pill.remote::before { background: #f59e0b; }
.qbt-gear, .qbt-btn, .qbt-linkish {
  border: 1px solid var(--qbt-line-strong);
  background: transparent;
  color: inherit;
  border-radius: 10px;
  padding: 9px 14px;
  font: inherit;
  cursor: pointer;
  transition: background .15s ease, border-color .15s ease, opacity .15s ease;
}
.qbt-gear { padding: 7px 10px; line-height: 1; opacity:.8; }
.qbt-gear:hover, .qbt-btn:hover { background: var(--qbt-fill-2); }
.qbt-btn.primary {
  background: var(--qbt-accent);
  border-color: transparent;
  color: #fff;
  font-weight: 600;
}
html.dark .qbt-btn.primary { color: #0f172a; }
.qbt-btn:not(.primary) {
  background: color-mix(in srgb, currentColor 3%, transparent);
}
html:not(.dark) .qbt-btn:not(.primary):hover {
  background: color-mix(in srgb, currentColor 6%, #fff);
}
html.dark .qbt-btn:not(.primary):hover {
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.qbt-btn:disabled, .qbt-gear:disabled { opacity:.45; cursor:not-allowed; }
.qbt-api-box {
  border: 1px solid var(--qbt-line);
  border-radius: 12px;
  padding: 12px;
  display: grid;
  gap: 10px;
  background: var(--qbt-fill-2);
}
.qbt-input, .qbt-select, .qbt-textarea {
  width: 100%;
  border: 1px solid var(--qbt-line-strong);
  background: color-mix(in srgb, currentColor 2.5%, transparent);
  color: inherit;
  border-radius: 10px;
  padding: 11px 12px;
  font: inherit;
  box-sizing: border-box;
  outline: none;
  transition: border-color .15s ease, background .15s ease;
}
.qbt-input:focus, .qbt-select:focus, .qbt-textarea:focus {
  border-color: color-mix(in srgb, var(--qbt-accent) 55%, var(--qbt-line-strong));
  background: color-mix(in srgb, var(--qbt-accent) 6%, transparent);
}
.qbt-input:disabled, .qbt-select:disabled, .qbt-textarea:disabled { opacity:.55; }
.qbt-textarea { min-height: 72px; resize: vertical; line-height: 1.5; }
.qbt-dd { position: relative; width: 100%; }
.qbt-dd-trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border: 1px solid var(--qbt-line-strong);
  background: color-mix(in srgb, currentColor 2.5%, transparent);
  color: inherit;
  border-radius: 10px;
  padding: 11px 12px;
  font: inherit;
  text-align: left;
  cursor: pointer;
  box-sizing: border-box;
  transition: border-color .15s ease, background .15s ease, box-shadow .15s ease;
}
.qbt-dd.open .qbt-dd-trigger,
.qbt-dd-trigger:focus {
  outline: none;
  border-color: color-mix(in srgb, var(--qbt-accent) 55%, var(--qbt-line-strong));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--qbt-accent) 18%, transparent);
}
.qbt-dd.disabled .qbt-dd-trigger {
  opacity: .55;
  cursor: not-allowed;
}
.qbt-dd-value {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.qbt-dd-caret {
  flex: 0 0 auto;
  opacity: .55;
  font-size: 11px;
  transform: translateY(-1px);
  transition: transform .15s ease;
}
.qbt-dd.open .qbt-dd-caret { transform: rotate(180deg); }
.qbt-dd-menu {
  z-index: 80;
  overflow: auto;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid var(--qbt-line-strong);
  background: #fff;
  box-shadow: 0 12px 32px rgba(15, 23, 42, .14);
  box-sizing: border-box;
}
html.dark .qbt-dd-menu {
  background: #18181b;
  box-shadow: 0 14px 36px rgba(0, 0, 0, .45);
}
.qbt-dd-item {
  width: 100%;
  display: block;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  border-radius: 8px;
  padding: 10px 12px;
  font: inherit;
  cursor: pointer;
  line-height: 1.35;
}
.qbt-dd-item:hover {
  background: color-mix(in srgb, var(--qbt-accent) 10%, transparent);
}
.qbt-dd-item.active {
  background: color-mix(in srgb, var(--qbt-accent) 16%, transparent);
  font-weight: 600;
}
.qbt-hist { display:grid; gap:10px; flex:1; min-height:0; overflow:auto; padding-top: 2px; }
.qbt-hist-item {
  text-align:left;
  border: 1px solid transparent;
  border-radius: 12px;
  padding: 12px 14px;
  background: var(--qbt-fill-2);
  color: inherit;
  cursor: pointer;
  transition: border-color .15s ease, background .15s ease;
}
.qbt-hist-item:hover { border-color: var(--qbt-line-strong); }
.qbt-hist-item.active {
  border-color: color-mix(in srgb, var(--qbt-accent) 55%, transparent);
  background: color-mix(in srgb, var(--qbt-accent) 10%, transparent);
}
.qbt-hist-name { font-weight:600; margin-bottom:6px; }
.qbt-muted { opacity:.62; font-size:12px; }
.qbt-grid {
  display:grid;
  grid-template-columns: repeat(auto-fit, minmax(168px, 1fr));
  gap: 18px 20px;
}
.qbt-field { display:grid; gap:8px; min-width:0; }
.qbt-label {
  font-size:12px; opacity:.78; letter-spacing:.01em;
  line-height: 1.4; padding-bottom: 1px;
}
.qbt-section {
  margin-top: 28px;
  padding-top: 22px;
  border-top: 1px solid var(--qbt-line);
}
.qbt-section:first-of-type {
  margin-top: 22px;
  padding-top: 0;
  border-top: 0;
}
.qbt-section-title {
  font-weight:650;
  font-size:13px;
  margin-bottom:16px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
}
.qbt-row {
  display:flex; flex-wrap:wrap; gap:16px 28px; align-items:center;
  margin-bottom:16px;
}
.qbt-check {
  display:inline-flex; align-items:center; gap:9px;
  font-size:13px; cursor:pointer; user-select:none;
  min-height: 28px;
}
.qbt-check input { accent-color: var(--qbt-accent); width:15px; height:15px; }
.qbt-linkish {
  border:0; padding:4px 0; background:transparent; opacity:.75; font-size:12.5px;
}
.qbt-linkish:hover { opacity:1; background:transparent; }
.qbt-actions {
  display:flex; flex-wrap:wrap; gap:12px; align-items:center;
  margin-top:28px; padding-top:18px; padding-bottom: 6px;
  border-top: 1px solid var(--qbt-line);
  position: sticky; bottom: 0;
  background: rgba(255,255,255,.94);
  backdrop-filter: blur(10px);
  z-index: 2;
}
html.dark .qbt-actions {
  background: rgba(24,24,27,.92);
}
.qbt-status { margin-top:12px; opacity:.72; font-size:12.5px; }
.qbt-error { margin-top:12px; color:#ef4444; font-size:13px; line-height:1.5; }
.qbt-metrics {
  display:grid;
  grid-template-columns: repeat(auto-fit, minmax(132px, 1fr));
  gap:12px;
}
.qbt-metric {
  border: 1px solid var(--qbt-line);
  border-radius: 12px;
  padding: 14px 14px;
  background: var(--qbt-fill-2);
}
.qbt-metric .k { font-size:11.5px; opacity:.62; margin-bottom: 2px; }
.qbt-metric .v { font-weight:700; margin-top:8px; font-variant-numeric: tabular-nums; }
.qbt-metric .v.up { color:#ef4444; }
.qbt-metric .v.down { color:#10b981; }
.qbt-tabs {
  display:inline-flex; gap:4px; margin:0 0 16px;
  padding:4px; border-radius:12px; background: var(--qbt-fill-2);
  border: 1px solid var(--qbt-line);
}
.qbt-tab {
  border: 0;
  background: transparent;
  color: inherit;
  border-radius: 9px;
  padding: 7px 14px;
  font: inherit;
  cursor: pointer;
  opacity: .72;
}
.qbt-tab.active {
  opacity: 1;
  background: color-mix(in srgb, var(--qbt-accent) 14%, transparent);
  font-weight: 600;
}
.qbt-table-wrap {
  overflow:auto; max-height: 320px;
  border: 1px solid var(--qbt-line);
  border-radius: 12px;
}
.qbt-table { width:100%; border-collapse: collapse; font-size:12.5px; }
.qbt-table th, .qbt-table td {
  border-bottom: 1px solid var(--qbt-line);
  padding: 11px 14px;
  text-align: left;
  white-space: nowrap;
}
.qbt-table th {
  opacity:.65; font-weight:600; position:sticky; top:0;
  background: rgba(255,255,255,.96);
}
html.dark .qbt-table th { background: rgba(24,24,27,.96); }
.qbt-table tr:last-child td { border-bottom:0; }
.qbt-empty { opacity:.55; padding: 36px 12px; text-align:center; font-size:13px; }
.qbt-chart-wrap { margin-top: 2px; }
.qbt-chart { width:100%; height:auto; display:block; }
.qbt-line-strat { stroke:#3b82f6; stroke-width:2; }
.qbt-line-bench { stroke:#f59e0b; stroke-width:1.6; }
.qbt-axis-zero { stroke: rgba(127,127,127,.35); stroke-dasharray: 4 4; }
.qbt-cross { stroke: rgba(127,127,127,.45); }
.qbt-dot-strat { fill:#3b82f6; }
.qbt-dot-bench { fill:#f59e0b; }
.qbt-axis-label { fill: currentColor; font-size:10px; opacity:.7; }
.qbt-chart-legend { display:flex; flex-wrap:wrap; gap:10px; align-items:center; margin-top:6px; font-size:12px; }
.qbt-leg::before {
  content:""; display:inline-block;
  width:10px; height:2px; margin-right:5px; vertical-align:middle;
}
.qbt-leg.strat::before { background:#3b82f6; }
.qbt-leg.bench::before { background:#f59e0b; }
.qbt-hover-tip { opacity:.8; }
.qbt-modal-backdrop {
  position:absolute; inset:0; background:rgba(0,0,0,.42);
  display:flex; align-items:center; justify-content:center; z-index:5;
  backdrop-filter: blur(2px);
}
.qbt-modal {
  width: min(400px, 92%);
  border-radius: 14px;
  border: 1px solid var(--qbt-line-strong);
  background: #fff;
  color: inherit;
  padding: 20px;
  display:grid; gap:16px;
  box-shadow: 0 18px 48px rgba(15,23,42,.18);
}
html.dark .qbt-modal {
  background: #18181b;
  color: #e4e4e7;
  box-shadow: 0 18px 48px rgba(0,0,0,.45);
}
.qbt-modal-actions { display:flex; gap:10px; justify-content:flex-end; margin-top: 4px; }
      `}</style>

      <aside className="qbt-side">
        <div className="qbt-side-head">
          <div className="qbt-title">我的策略</div>
          <button
            type="button"
            className="qbt-gear"
            title="API"
            aria-label="API"
            onClick={() => {
              setApiDraft(apiBase);
              setApiNote("");
              setShowApi(!showApi);
            }}
          >
            ⚙
          </button>
        </div>
        {showApi ? (
          <div className="qbt-api-box">
            {isLocalDocsHost() ? (
              <div className="qbt-muted">{localFixed}</div>
            ) : (
              <>
                <input
                  className="qbt-input"
                  value={apiDraft}
                  placeholder={QUANT_API_BASE_CPOLAR}
                  onChange={(e) => setApiDraft(e.target.value)}
                />
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="qbt-btn primary"
                    onClick={() => applyApiBase(apiDraft, true)}
                  >
                    保存
                  </button>
                  <button type="button" className="qbt-btn" onClick={resetApiBase}>
                    默认
                  </button>
                  <button
                    type="button"
                    className="qbt-btn"
                    onClick={() => applyApiBase(QUANT_API_BASE_CPOLAR, true)}
                  >
                    cpolar
                  </button>
                </div>
              </>
            )}
            {apiNote ? <div className="qbt-muted">{apiNote}</div> : null}
          </div>
        ) : null}
        <div className="qbt-hist">
          {strategies.length === 0 ? (
            <div className="qbt-empty">暂无策略</div>
          ) : (
            strategies.map((s) => {
              const id = String(s.strategyId || s.id || s.name || Math.random());
              return (
                <button
                  key={id}
                  type="button"
                  className={"qbt-hist-item" + (id === activeId ? " active" : "")}
                  onClick={() => openStrategy(s)}
                >
                  <div className="qbt-hist-name">{s.name || "未命名"}</div>
                  <div className={"qbt-muted" + toneClass(s.totalReturn)}>
                    {pct(s.totalReturn)} · {pct(s.annualizedReturn)}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      <main className="qbt-main">
        <div className="qbt-head">
          <div className="qbt-title">策略配置</div>
          <span
            className={"qbt-pill" + (isLocalDocsHost() ? "" : " remote")}
            title={apiTitle}
          >
            {isLocalDocsHost() ? "本地" : "远程"}
          </span>
        </div>

        <div className="qbt-section">
          <div className="qbt-section-title">选股池</div>
          <div className="qbt-field">
            <textarea
              className="qbt-textarea"
              value={codesText}
              onChange={(e) => setCodesText(e.target.value)}
              placeholder="600519,000001"
            />
          </div>
        </div>

        <div className="qbt-section">
          <div className="qbt-section-title">参数</div>
          <div className="qbt-grid">
            <div className="qbt-field">
              <label className="qbt-label">回测周期</label>
              <QbtSelect
                value={lookbackYears}
                options={lookbackOpts}
                onChange={setLookbackYears}
              />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">对比指数</label>
              <QbtSelect
                value={benchmarkCode}
                options={benchOpts}
                onChange={setBenchmarkCode}
              />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">买入排序</label>
              <QbtSelect
                value={buyPriority}
                options={buyPriorityOpts}
                onChange={setBuyPriority}
              />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">买入时机</label>
              <QbtSelect
                value={buyTiming}
                options={buyTimingOpts}
                onChange={setBuyTiming}
              />
            </div>
            <div className="qbt-field">
              <label className="qbt-check" style={{ marginBottom: 8 }}>
                <input
                  type="checkbox"
                  checked={useBuyDate}
                  onChange={(e) => setUseBuyDate(e.target.checked)}
                />
                买入日期
              </label>
              <input
                className="qbt-input"
                type="date"
                value={buyDate}
                disabled={!useBuyDate}
                onChange={(e) => setBuyDate(e.target.value)}
              />
            </div>
            <div className="qbt-field">
              <label className="qbt-check" style={{ marginBottom: 8 }}>
                <input
                  type="checkbox"
                  checked={useBuyTime}
                  onChange={(e) => setUseBuyTime(e.target.checked)}
                />
                买入时间
              </label>
              <QbtSelect
                value={buyTime}
                options={buyTimeOpts}
                disabled={!useBuyTime}
                onChange={setBuyTime}
              />
            </div>
          </div>
        </div>

        <div className="qbt-section">
          <div className="qbt-section-title">卖出</div>
          <div className="qbt-row">
            <label className="qbt-check">
              <input type="checkbox" checked={sellOnIndicator} onChange={(e) => setSellOnIndicator(e.target.checked)} />
              指标卖出
            </label>
            <label className="qbt-check">
              <input type="checkbox" checked={useStop} onChange={(e) => setUseStop(e.target.checked)} />
              止盈止损
            </label>
            <label className="qbt-check">
              <input type="checkbox" checked={usePeakTrail} onChange={(e) => setUsePeakTrail(e.target.checked)} />
              回落卖出
            </label>
          </div>
          <div className="qbt-grid">
            <div className="qbt-field">
              <label className="qbt-label">卖出条件</label>
              <QbtSelect
                value={sellSignal}
                options={sellOpts}
                disabled={!sellOnIndicator}
                onChange={setSellSignal}
              />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">止盈 %</label>
              <input className="qbt-input" value={takeProfit} disabled={!useStop} onChange={(e) => setTakeProfit(e.target.value)} />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">止盈回落 %</label>
              <input className="qbt-input" value={takeProfitTrail} disabled={!useStop} onChange={(e) => setTakeProfitTrail(e.target.value)} />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">止损 %</label>
              <input className="qbt-input" value={stopLoss} disabled={!useStop} onChange={(e) => setStopLoss(e.target.value)} />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">回落 %</label>
              <input className="qbt-input" value={peakTrail} disabled={!usePeakTrail} onChange={(e) => setPeakTrail(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="qbt-section">
          <div className="qbt-section-title">仓位</div>
          <div className="qbt-grid">
            <div className="qbt-field">
              <label className="qbt-label">资金</label>
              <input className="qbt-input" value={initialCash} onChange={(e) => setInitialCash(e.target.value)} />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">持股天数</label>
              <input className="qbt-input" value={holdingPeriodDays} onChange={(e) => setHoldingPeriodDays(e.target.value)} />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">仓位模式</label>
              <QbtSelect
                value={positionMode}
                options={positionModeOpts}
                onChange={setPositionMode}
              />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">仓位</label>
              <QbtSelect
                value={positionRatio}
                options={positionRatioOpts}
                onChange={setPositionRatio}
              />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">单票上限</label>
              <QbtSelect
                value={maxStockWeight}
                options={maxWeightOpts}
                onChange={setMaxStockWeight}
              />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">最大持股</label>
              <QbtSelect
                value={maxHoldings}
                options={maxHoldingsOpts}
                onChange={setMaxHoldings}
              />
            </div>
            <div className="qbt-field">
              <label className="qbt-label">日买入上限</label>
              <QbtSelect
                value={maxDailyBuys}
                options={maxDailyBuysOpts}
                onChange={setMaxDailyBuys}
              />
            </div>
          </div>
        </div>

        <div className="qbt-section">
          <button type="button" className="qbt-linkish" onClick={() => setAdvancedOpen(!advancedOpen)}>
            {advancedOpen ? "收起高级" : "高级设置"}
          </button>
          {advancedOpen ? (
            <div className="qbt-grid" style={{ marginTop: 16 }}>
              <label className="qbt-check">
                <input type="checkbox" checked={feeOn} onChange={(e) => setFeeOn(e.target.checked)} />
                手续费
              </label>
              <div className="qbt-field">
                <label className="qbt-label">费率</label>
                <input className="qbt-input" value={feeRate} disabled={!feeOn} onChange={(e) => setFeeRate(e.target.value)} />
              </div>
              <label className="qbt-check">
                <input type="checkbox" checked={slipOn} onChange={(e) => setSlipOn(e.target.checked)} />
                滑点
              </label>
              <div className="qbt-field">
                <label className="qbt-label">滑点率</label>
                <input className="qbt-input" value={slippage} disabled={!slipOn} onChange={(e) => setSlippage(e.target.value)} />
              </div>
            </div>
          ) : null}
        </div>

        <div className="qbt-actions">
          <button type="button" className="qbt-btn primary" disabled={busy} onClick={runBacktest}>
            {busy ? "回测中…" : "立即回测"}
          </button>
          <button type="button" className="qbt-btn" disabled={busy} onClick={() => setShowSave(true)}>
            保存
          </button>
          <button type="button" className="qbt-btn" disabled={busy} onClick={loadStrategies}>
            刷新
          </button>
        </div>
        {status ? <div className="qbt-status">{status}</div> : null}
        {error ? <div className="qbt-error">{error}</div> : null}

        {result ? (
          <div className="qbt-section">
            <div className="qbt-section-title">结果</div>
            <div className="qbt-tabs">
              {[
                ["metrics", "指标"],
                ["curve", "曲线"],
                ["trades", "成交"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={"qbt-tab" + (tab === id ? " active" : "")}
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "metrics" ? (
              <div className="qbt-metrics">
                <div className="qbt-metric">
                  <div className="k">持有期</div>
                  <div className="v">{(result.holdingPeriodDays || holdingPeriodDays) + "天"}</div>
                </div>
                <div className="qbt-metric">
                  <div className="k">累计收益</div>
                  <div className={"v" + toneClass(result.totalReturn)}>{pct(result.totalReturn)}</div>
                </div>
                <div className="qbt-metric">
                  <div className="k">年化</div>
                  <div className={"v" + toneClass(result.annualizedReturn)}>{pct(result.annualizedReturn)}</div>
                </div>
                <div className="qbt-metric">
                  <div className="k">胜率</div>
                  <div className="v up">{pct(result.winRate)}</div>
                </div>
                <div className="qbt-metric">
                  <div className="k">平均收益</div>
                  <div className={"v" + toneClass(result.avgTradeReturn)}>{pct(result.avgTradeReturn)}</div>
                </div>
                <div className="qbt-metric">
                  <div className="k">盈亏比</div>
                  <div className="v">{num(result.payoffRatio)}</div>
                </div>
                <div className="qbt-metric">
                  <div className="k">最大回撤</div>
                  <div className="v down">{pct(result.maxDrawdown)}</div>
                </div>
                <div className="qbt-metric">
                  <div className="k">最大单笔</div>
                  <div className={"v" + toneClass(result.maxTradeReturn)}>{pct(result.maxTradeReturn)}</div>
                </div>
                <div className="qbt-metric">
                  <div className="k">最小单笔</div>
                  <div className={"v" + toneClass(result.minTradeReturn)}>{pct(result.minTradeReturn)}</div>
                </div>
                <div className="qbt-metric">
                  <div className="k">交易次数</div>
                  <div className="v">{result.tradeCount != null ? result.tradeCount : sells.length}</div>
                </div>
              </div>
            ) : null}

            {tab === "curve" ? <EquityChart curve={result.equityCurve || []} /> : null}

            {tab === "trades" ? (
              <div className="qbt-table-wrap">
                {trades.length === 0 ? (
                  <div className="qbt-empty">暂无成交</div>
                ) : (
                  <table className="qbt-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>代码</th>
                        <th>方向</th>
                        <th>时间</th>
                        <th>价格</th>
                        <th>数量</th>
                        <th>收益</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trades.slice(0, 200).map((t, i) => (
                        <tr key={i}>
                          <td>{t.index != null ? t.index : i + 1}</td>
                          <td>{t.code || t.secCode || "--"}</td>
                          <td>{t.side || t.type || "--"}</td>
                          <td>{t.date || t.time || "--"}</td>
                          <td>{num(t.price)}</td>
                          <td>{t.shares != null ? t.shares : "--"}</td>
                          <td className={toneClass(t.returnPct)}>{t.returnPct == null ? "--" : pct(t.returnPct)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ) : null}
          </div>
        ) : null}

        {showSave ? (
          <div className="qbt-modal-backdrop" onClick={() => setShowSave(false)}>
            <div className="qbt-modal" onClick={(e) => e.stopPropagation()}>
              <div className="qbt-title">保存策略</div>
              <div className="qbt-field">
                <label className="qbt-label">名称</label>
                <input
                  className="qbt-input"
                  value={saveName}
                  maxLength={10}
                  onChange={(e) => setSaveName(e.target.value)}
                  placeholder="最多 10 字"
                />
              </div>
              <div className="qbt-modal-actions">
                <button type="button" className="qbt-btn" onClick={() => setShowSave(false)}>
                  取消
                </button>
                <button type="button" className="qbt-btn primary" disabled={busy} onClick={saveStrategy}>
                  保存
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
