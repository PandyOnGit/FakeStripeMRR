"use client";

import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from "chart.js";
import { Line } from "react-chartjs-2";
import html2canvas from "html2canvas-pro";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement);

type MetricType = "mrr" | "net_volume";
type Trend = "up" | "down" | "flat";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function fmtDate(d: Date) {
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

function makeNoise(n: number) {
  return Array.from({ length: n }, () => Math.random() - 0.5);
}

function buildLine(
  noise: number[],
  target: number,
  vol: number,
  trend: Trend,
  isCurrent: boolean
) {
  const len = noise.length;
  const range = target > 0 ? target * (vol / 100) * 0.08 : 0.005;
  return noise.map((n, i) => {
    const t = len > 1 ? i / (len - 1) : 0;
    let drift = 0;
    if (isCurrent) {
      if (trend === "up") drift = range * 1.2 * (t - 0.5);
      else if (trend === "down") drift = -range * 1.2 * (t - 0.5);
    }
    return Math.max(0, +(target + n * range + drift).toFixed(2));
  });
}

export default function Generator() {
  const [bizName, setBizName] = useState("StealthBypass");
  const [handle, setHandle] = useState("stealthbypassdotapp");
  const [initials, setInitials] = useState("ST");
  const [avatarColor, setAvatarColor] = useState("#3d5a99");
  const [avatarImg, setAvatarImg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [metric, setMetric] = useState<MetricType>("mrr");
  const [curVal, setCurVal] = useState(11.35);
  const [pct, setPct] = useState(0.89);
  const [prevVal, setPrevVal] = useState(11.25);
  const [startDate, setStartDate] = useState("2025-02-23");
  const [endDate, setEndDate] = useState("2025-03-05");
  const [pts, setPts] = useState(12);
  const [vol, setVol] = useState(15);
  const [trend, setTrend] = useState<Trend>("up");

  const [curNoise, setCurNoise] = useState(() => makeNoise(12));
  const [prevNoise, setPrevNoise] = useState(() => makeNoise(12));

  const previewRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setCurNoise(makeNoise(pts));
    setPrevNoise(makeNoise(pts));
  }, [pts]);

  const dateLabels = useMemo(() => {
    const s = new Date(startDate);
    const e = new Date(endDate);
    const span = e.getTime() - s.getTime();
    return Array.from({ length: pts }, (_, i) => {
      const d = new Date(s.getTime() + (span * i) / Math.max(pts - 1, 1));
      return fmtDate(d);
    });
  }, [startDate, endDate, pts]);

  const curLine = useMemo(
    () => buildLine(curNoise, curVal, vol, trend, true),
    [curNoise, curVal, vol, trend]
  );
  const prevLine = useMemo(
    () => buildLine(prevNoise, prevVal, vol * 0.8, "flat", false),
    [prevNoise, prevVal, vol]
  );

  const regen = useCallback(() => {
    setCurNoise(makeNoise(pts));
    setPrevNoise(makeNoise(pts));
  }, [pts]);

  const doExport = async () => {
    if (!previewRef.current || exporting) return;
    setExporting(true);
    try {
      await new Promise((r) => setTimeout(r, 100));
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const a = document.createElement("a");
      a.download = `stripe-${metric === "mrr" ? "mrr" : "net-volume"}.png`;
      a.href = canvas.toDataURL("image/png");
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setExporting(false);
    }
  };

  const onIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarImg(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const label = metric === "mrr" ? "MRR" : "Net volume";
  const changeClass = pct > 0 ? "pos" : pct < 0 ? "neg" : "zero";
  const changeTxt =
    pct > 0
      ? `+${pct.toFixed(2)}%`
      : pct < 0
        ? `${pct.toFixed(2)}%`
        : `${pct.toFixed(2)}%`;

  const chartData = {
    labels: dateLabels,
    datasets: [
      {
        data: curLine,
        borderColor: "#635BFF",
        borderWidth: 2,
        pointRadius: 0,
        tension: 0,
        fill: false,
      },
      {
        data: prevLine,
        borderColor: "#a3acb9",
        borderWidth: 1.5,
        borderDash: [4, 4],
        pointRadius: 0,
        tension: 0,
        fill: false,
      },
    ],
  };

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 0 } as const,
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: "#8898aa",
          font: { size: 11 },
          maxTicksLimit: 3,
          maxRotation: 0,
        },
      },
      y: {
        position: "right" as const,
        grid: { color: "#f0f2f5" },
        border: { display: false },
        ticks: {
          color: "#8898aa",
          font: { size: 11 },
          maxTicksLimit: 4,
          padding: 8,
          callback: (v: string | number) => `$${Number(v).toFixed(2)}`,
        },
      },
    },
    layout: { padding: { left: 0, right: 0, top: 4, bottom: 0 } },
  };

  /* ─── FORM HELPERS ─── */
  const inp =
    "w-full px-3 py-2 border border-[#e3e8ee] rounded-lg text-sm text-[#0a2540] bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 focus:border-[#635BFF] transition";

  const togBtn = (active: boolean) =>
    `flex-1 py-1.5 text-sm font-medium rounded-md transition-all cursor-pointer ${
      active ? "bg-white text-[#0a2540] shadow-sm" : "text-[#697386] hover:text-[#425466]"
    }`;

  return (
    <div className="flex h-screen">
      {/* ── FORM PANEL ── */}
      <aside className="w-[400px] shrink-0 bg-white border-r border-[#e3e8ee] flex flex-col">
        {/* header */}
        <div className="px-6 pt-6 pb-5 border-b border-[#e3e8ee]">
          <div className="flex items-center gap-2.5 mb-1.5">
            <div className="w-8 h-8 bg-[#635BFF] rounded-lg flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
                <path d="M3 2h10a1 1 0 011 1v1H2V3a1 1 0 011-1zm-1 4h12v7a1 1 0 01-1 1H3a1 1 0 01-1-1V6zm3 2v2h3V8H5z"/>
              </svg>
            </div>
            <h1 className="text-lg font-semibold text-[#0a2540]">
              Dashboard Generator
            </h1>
          </div>
          <p className="text-[13px] text-[#697386] leading-snug">
            Create realistic Stripe-style dashboard screenshots for
            entertainment.
          </p>
        </div>

        {/* scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Account */}
          <section>
            <h3 className="text-[11px] font-semibold text-[#8898aa] uppercase tracking-wider mb-3">
              Account
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-[#425466] mb-1">
                  Business Name
                </label>
                <input
                  className={inp}
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#425466] mb-1">
                  Handle
                </label>
                <div className="flex">
                  <span className="px-3 py-2 bg-[#f6f8fa] border border-r-0 border-[#e3e8ee] rounded-l-lg text-sm text-[#8898aa] select-none">
                    @
                  </span>
                  <input
                    className={inp + " !rounded-l-none"}
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#425466] mb-1.5">
                  Avatar
                </label>
                <div className="flex items-center gap-3">
                  {/* avatar preview */}
                  <div
                    className="shrink-0 rounded-lg flex items-center justify-center overflow-hidden"
                    style={{
                      width: 38,
                      height: 38,
                      backgroundColor: avatarImg ? "transparent" : avatarColor,
                    }}
                  >
                    {avatarImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarImg}
                        alt=""
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <span className="text-white text-xs font-bold tracking-wide">
                        {initials}
                      </span>
                    )}
                  </div>

                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onIconUpload}
                  />
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="px-3 py-1.5 text-xs font-medium border border-[#e3e8ee] rounded-lg text-[#425466] hover:bg-[#f6f8fa] transition-colors cursor-pointer"
                  >
                    Upload Icon
                  </button>
                  {avatarImg && (
                    <button
                      onClick={() => {
                        setAvatarImg(null);
                        if (fileRef.current) fileRef.current.value = "";
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-[#df1b41] hover:bg-[#fde8ec] rounded-lg transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              {!avatarImg && (
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-[#425466] mb-1">
                      Initials
                    </label>
                    <input
                      className={inp + " text-center"}
                      value={initials}
                      maxLength={2}
                      onChange={(e) =>
                        setInitials(e.target.value.toUpperCase().slice(0, 2))
                      }
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-[#425466] mb-1">
                      Color
                    </label>
                    <input
                      type="color"
                      className="w-full h-[38px] rounded-lg border border-[#e3e8ee] cursor-pointer"
                      value={avatarColor}
                      onChange={(e) => setAvatarColor(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Metric */}
          <section>
            <h3 className="text-[11px] font-semibold text-[#8898aa] uppercase tracking-wider mb-3">
              Metric
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-[#425466] mb-1">
                  Type
                </label>
                <div className="flex gap-1 bg-[#f6f8fa] p-1 rounded-lg">
                  <button
                    className={togBtn(metric === "mrr")}
                    onClick={() => setMetric("mrr")}
                  >
                    MRR
                  </button>
                  <button
                    className={togBtn(metric === "net_volume")}
                    onClick={() => setMetric("net_volume")}
                  >
                    Net Volume
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#425466] mb-1">
                  Current Value ($)
                </label>
                <input
                  type="number"
                  className={inp}
                  value={curVal}
                  step="0.01"
                  min="0"
                  onChange={(e) => setCurVal(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#425466] mb-1">
                  Change (%)
                </label>
                <input
                  type="number"
                  className={inp}
                  value={pct}
                  step="0.01"
                  onChange={(e) => setPct(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#425466] mb-1">
                  Previous Period ($)
                </label>
                <input
                  type="number"
                  className={inp}
                  value={prevVal}
                  step="0.01"
                  min="0"
                  onChange={(e) => setPrevVal(Number(e.target.value))}
                />
              </div>
            </div>
          </section>

          {/* Chart */}
          <section>
            <h3 className="text-[11px] font-semibold text-[#8898aa] uppercase tracking-wider mb-3">
              Chart
            </h3>
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-[#425466] mb-1">
                    Start
                  </label>
                  <input
                    type="date"
                    className={inp}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-[#425466] mb-1">
                    End
                  </label>
                  <input
                    type="date"
                    className={inp}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#425466] mb-1">
                  Data Points:{" "}
                  <span className="text-[#0a2540] font-semibold">{pts}</span>
                </label>
                <input
                  type="range"
                  className="w-full"
                  value={pts}
                  min={5}
                  max={30}
                  onChange={(e) => setPts(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#425466] mb-1">
                  Volatility:{" "}
                  <span className="text-[#0a2540] font-semibold">{vol}%</span>
                </label>
                <input
                  type="range"
                  className="w-full"
                  value={vol}
                  min={0}
                  max={100}
                  onChange={(e) => setVol(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#425466] mb-1">
                  Trend
                </label>
                <div className="flex gap-1 bg-[#f6f8fa] p-1 rounded-lg">
                  {(["down", "flat", "up"] as Trend[]).map((t) => (
                    <button
                      key={t}
                      className={togBtn(trend === t) + " capitalize"}
                      onClick={() => setTrend(t)}
                    >
                      {t === "up" ? "↑ Up" : t === "down" ? "↓ Down" : "— Flat"}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={regen}
                className="w-full flex items-center justify-center gap-2 py-2 border border-[#e3e8ee] rounded-lg text-sm font-medium text-[#425466] hover:bg-[#f6f8fa] transition-colors cursor-pointer"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                >
                  <path d="M14 1v5h-5l1.8-1.8A5.5 5.5 0 1 0 13.5 8h1.5a7 7 0 1 1-2.1-5L14 1z" />
                </svg>
                Regenerate Chart Data
              </button>
            </div>
          </section>
        </div>

        {/* footer */}
        <div className="px-6 py-5 border-t border-[#e3e8ee]">
          <button
            onClick={doExport}
            disabled={exporting}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#635BFF] text-white rounded-lg text-sm font-semibold hover:bg-[#5851ea] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {exporting ? (
              "Exporting…"
            ) : (
              <>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                >
                  <path d="M8 12L3 7h3V1h4v6h3L8 12zM1 14h14v2H1v-2z" />
                </svg>
                Export as PNG
              </>
            )}
          </button>
        </div>
      </aside>

      {/* ── PREVIEW PANEL ── */}
      <main className="flex-1 flex items-center justify-center bg-[#f6f8fa] overflow-auto p-8">
        <div
          ref={previewRef}
          style={{
            width: 880,
            height: 510,
            position: "relative",
            overflow: "hidden",
            borderRadius: 12,
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            background:
              "radial-gradient(ellipse at 22% 42%, rgba(195,215,248,0.55) 0%, transparent 58%), " +
              "radial-gradient(ellipse at 78% 58%, rgba(218,198,242,0.45) 0%, transparent 52%), " +
              "radial-gradient(ellipse at 50% 28%, rgba(240,240,252,0.7) 0%, transparent 65%), " +
              "linear-gradient(148deg, #e6ecf5 0%, #ece6f3 50%, #e6ecf5 100%)",
          }}
        >
          {/* Cards row */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              flexWrap: "nowrap",
              gap: 16,
              padding: "65px 80px 0",
              alignItems: "flex-start",
            }}
          >
            {/* Account card */}
            <div
              style={{
                background: "#fff",
                borderRadius: 12,
                padding: "20px 24px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)",
                minWidth: 185,
                flexShrink: 0,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 10,
                    fontWeight: 700,
                    color: "#fff",
                    letterSpacing: 0.4,
                    backgroundColor: avatarImg ? "transparent" : avatarColor,
                    flexShrink: 0,
                    overflow: "hidden",
                  }}
                >
                  {avatarImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarImg}
                      alt=""
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    initials
                  )}
                </div>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: "#0a2540",
                    lineHeight: 1.25,
                    whiteSpace: "nowrap",
                  }}
                >
                  {bizName}
                </span>
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  color: "#697386",
                  marginTop: 4,
                  lineHeight: 1.25,
                }}
              >
                @{handle}
              </div>
            </div>

            {/* Chart card */}
            <div
              style={{
                background: "#fff",
                borderRadius: 12,
                padding: "20px 24px 16px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)",
                flex: 1,
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ fontSize: 13, color: "#697386", fontWeight: 400, lineHeight: 1 }}>
                {label}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 8,
                  marginTop: 5,
                }}
              >
                <span
                  style={{
                    fontSize: 26,
                    fontWeight: 600,
                    color: "#0a2540",
                    lineHeight: 1.15,
                    letterSpacing: -0.3,
                  }}
                >
                  ${curVal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                {pct !== 0 && (
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 500,
                      padding: "1.5px 6px",
                      borderRadius: 4,
                      lineHeight: 1.35,
                      color: pct > 0 ? "#0e6245" : "#df1b41",
                      backgroundColor: pct > 0 ? "#d1fae5" : "#fde8ec",
                    }}
                  >
                    {changeTxt}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 12, color: "#8898aa", marginTop: 3, lineHeight: 1.25 }}>
                ${prevVal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{" "}
                previous period
              </div>
              <div style={{ marginTop: 14, flex: 1, minHeight: 0, position: "relative", height: 190 }}>
                <Line
                  data={chartData}
                  options={chartOpts as Parameters<typeof Line>[0]["options"]}
                />
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
