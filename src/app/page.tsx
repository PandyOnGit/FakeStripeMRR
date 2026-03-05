"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

function AnimatedChart({ delay = 0 }: { delay?: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  const points = [
    [0, 70], [8, 62], [16, 55], [24, 60], [32, 48],
    [40, 52], [48, 40], [56, 44], [64, 35], [72, 38],
    [80, 28], [88, 22], [96, 18], [104, 24], [112, 15],
    [120, 10],
  ];
  const prevPoints = [
    [0, 75], [8, 72], [16, 68], [24, 70], [32, 65],
    [40, 68], [48, 62], [56, 60], [64, 58], [72, 56],
    [80, 54], [88, 52], [96, 50], [104, 48], [112, 46],
    [120, 44],
  ];

  const toPath = (pts: number[][]) =>
    pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");

  return (
    <svg
      viewBox="0 0 120 80"
      className="w-full h-full"
      style={{ overflow: "visible" }}
    >
      <path
        d={toPath(prevPoints)}
        fill="none"
        stroke="#c4c9d4"
        strokeWidth="1.2"
        strokeDasharray="3 3"
        style={{
          opacity: visible ? 0.6 : 0,
          transition: "opacity 1s ease",
          transitionDelay: "0.3s",
        }}
      />
      <path
        d={toPath(points)}
        fill="none"
        stroke="#635BFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: 400,
          strokeDashoffset: visible ? 0 : 400,
          transition: "stroke-dashoffset 1.8s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      />
    </svg>
  );
}

function FakeDashboardCard({
  type,
  value,
  change,
  prev,
  delay,
}: {
  type: string;
  value: string;
  change: string;
  prev: string;
  delay: number;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      className="rounded-2xl bg-white/80 backdrop-blur-sm border border-white/60 shadow-lg shadow-indigo-100/40 p-6 flex flex-col"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.7s cubic-bezier(0.4,0,0.2,1), transform 0.7s cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      <span className="text-[13px] text-[#697386]">{type}</span>
      <div className="flex items-baseline gap-2 mt-1">
        <span className="text-2xl font-semibold text-[#0a2540]">{value}</span>
        <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
          {change}
        </span>
      </div>
      <span className="text-xs text-[#8898aa] mt-0.5">{prev} previous period</span>
      <div className="mt-4 flex-1 min-h-[80px]">
        <AnimatedChart delay={delay + 400} />
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  desc,
  delay,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="rounded-2xl bg-white/60 backdrop-blur-sm border border-[#e3e8ee] p-6 hover:shadow-lg hover:shadow-indigo-100/30 transition-shadow duration-300"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: `opacity 0.6s ${delay}ms cubic-bezier(0.4,0,0.2,1), transform 0.6s ${delay}ms cubic-bezier(0.4,0,0.2,1)`,
      }}
    >
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#635BFF] to-[#8b5cf6] flex items-center justify-center text-white mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-[#0a2540] mb-1.5">{title}</h3>
      <p className="text-sm text-[#697386] leading-relaxed">{desc}</p>
    </div>
  );
}

export default function LandingPage() {
  const [heroVis, setHeroVis] = useState(false);
  useEffect(() => {
    requestAnimationFrame(() => setHeroVis(true));
  }, []);

  return (
    <div className="min-h-screen bg-[#f8f9fb] overflow-x-hidden">
      {/* Nav */}
      <nav
        className="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-white/70 border-b border-[#e3e8ee]/60"
        style={{
          opacity: heroVis ? 1 : 0,
          transition: "opacity 0.6s 0.1s ease",
        }}
      >
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#635BFF] to-[#8b5cf6] flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="white">
                <path d="M3 2h10a1 1 0 011 1v1H2V3a1 1 0 011-1zm-1 4h12v7a1 1 0 01-1 1H3a1 1 0 01-1-1V6zm3 2v2h3V8H5z" />
              </svg>
            </div>
            <span className="font-semibold text-[#0a2540] text-[15px]">
              Dashboard Generator
            </span>
          </div>
          <Link
            href="/generator"
            className="px-4 py-1.5 rounded-lg bg-[#635BFF] text-white text-sm font-medium hover:bg-[#5851ea] transition-colors"
          >
            Open App
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-8 px-6">
        {/* Background blobs */}
        <div
          className="absolute inset-0 -z-10 overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full"
            style={{
              background: "radial-gradient(ellipse, rgba(99,91,255,0.10) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute top-20 -left-40 w-[500px] h-[500px] rounded-full"
            style={{
              background: "radial-gradient(ellipse, rgba(139,92,246,0.08) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute top-40 -right-20 w-[400px] h-[400px] rounded-full"
            style={{
              background: "radial-gradient(ellipse, rgba(99,91,255,0.06) 0%, transparent 70%)",
            }}
          />
        </div>

        <div className="max-w-3xl mx-auto text-center">
          <div
            style={{
              opacity: heroVis ? 1 : 0,
              transform: heroVis ? "translateY(0)" : "translateY(30px)",
              transition: "opacity 0.8s 0.2s cubic-bezier(0.4,0,0.2,1), transform 0.8s 0.2s cubic-bezier(0.4,0,0.2,1)",
            }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#635BFF]/10 text-[#635BFF] text-xs font-semibold mb-6 tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-[#635BFF] animate-pulse" />
              FOR ENTERTAINMENT ONLY
            </div>
          </div>

          <h1
            className="text-5xl sm:text-6xl font-bold text-[#0a2540] tracking-tight leading-[1.1]"
            style={{
              opacity: heroVis ? 1 : 0,
              transform: heroVis ? "translateY(0)" : "translateY(30px)",
              transition: "opacity 0.8s 0.35s cubic-bezier(0.4,0,0.2,1), transform 0.8s 0.35s cubic-bezier(0.4,0,0.2,1)",
            }}
          >
            Fake MRR Dashboard{" "}
            <span className="bg-gradient-to-r from-[#635BFF] to-[#8b5cf6] bg-clip-text text-transparent">
              Generator
            </span>
          </h1>

          <p
            className="mt-5 text-lg text-[#697386] max-w-xl mx-auto leading-relaxed"
            style={{
              opacity: heroVis ? 1 : 0,
              transform: heroVis ? "translateY(0)" : "translateY(20px)",
              transition: "opacity 0.8s 0.5s cubic-bezier(0.4,0,0.2,1), transform 0.8s 0.5s cubic-bezier(0.4,0,0.2,1)",
            }}
          >
            Create pixel-perfect MRR and Net Volume dashboard screenshots.
            Customize every detail, generate realistic charts, and export as PNG.
          </p>

          <div
            className="mt-8 flex items-center justify-center gap-4"
            style={{
              opacity: heroVis ? 1 : 0,
              transform: heroVis ? "translateY(0)" : "translateY(20px)",
              transition: "opacity 0.8s 0.65s cubic-bezier(0.4,0,0.2,1), transform 0.8s 0.65s cubic-bezier(0.4,0,0.2,1)",
            }}
          >
            <Link
              href="/generator"
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#635BFF] text-white font-semibold text-[15px] hover:bg-[#5851ea] shadow-lg shadow-indigo-200/50 transition-all hover:shadow-xl hover:shadow-indigo-200/60 hover:-translate-y-0.5"
            >
              Start Creating
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="currentColor"
                className="transition-transform group-hover:translate-x-0.5"
              >
                <path d="M6.5 3.5L11 8l-4.5 4.5L5.4 11.4 8.8 8 5.4 4.6z" />
              </svg>
            </Link>
            <a
              href="#features"
              className="px-6 py-3 rounded-xl border border-[#e3e8ee] text-[#425466] font-medium text-[15px] hover:bg-white/80 transition-colors"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Demo Cards */}
      <section className="px-6 pt-12 pb-20">
        <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FakeDashboardCard
            type="MRR"
            value="$4,280.00"
            change="+12.4%"
            prev="$3,808.00"
            delay={800}
          />
          <FakeDashboardCard
            type="Net Volume"
            value="$1,940.00"
            change="+8.2%"
            prev="$1,792.00"
            delay={1000}
          />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-20 bg-white/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-[#0a2540] tracking-tight">
              Everything you need
            </h2>
            <p className="mt-3 text-[#697386] max-w-md mx-auto">
              A complete toolkit for generating realistic dashboard mockups in seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <FeatureCard
              delay={0}
              icon={
                <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M14 1v5h-5l1.8-1.8A5.5 5.5 0 1 0 13.5 8h1.5a7 7 0 1 1-2.1-5L14 1z" />
                </svg>
              }
              title="Live Preview"
              desc="See your dashboard update in real-time as you adjust every setting."
            />
            <FeatureCard
              delay={100}
              icon={
                <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M1 1h6v6H1V1zm8 0h6v6H9V1zM1 9h6v6H1V9zm8 0h6v6H9V9z" />
                </svg>
              }
              title="MRR & Net Volume"
              desc="Switch between MRR and Net Volume chart types with one click."
            />
            <FeatureCard
              delay={200}
              icon={
                <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 12L3 7h3V1h4v6h3L8 12zM1 14h14v2H1v-2z" />
                </svg>
              }
              title="PNG Export"
              desc="Export high-resolution 2x PNGs ready for sharing anywhere."
            />
            <FeatureCard
              delay={300}
              icon={
                <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 0a8 8 0 100 16A8 8 0 008 0zm1 12H7V7h2v5zm0-7H7V3h2v2z" />
                </svg>
              }
              title="Custom Branding"
              desc="Upload your own icon, set business name, handle, and avatar colors."
            />
            <FeatureCard
              delay={400}
              icon={
                <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M2 2v12h12V2H2zm2 2h8v2H4V4zm0 4h8v2H4V8z" />
                </svg>
              }
              title="Chart Controls"
              desc="Adjust volatility, trend direction, data points, and date ranges."
            />
            <FeatureCard
              delay={500}
              icon={
                <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M13.5 2.5l-7.5 3-2.5 7.5 7.5-3 2.5-7.5zM8 9a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              }
              title="Pixel Perfect"
              desc="Every detail — colors, typography, shadows — matched exactly."
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-24">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-[#0a2540] tracking-tight">
            Ready to create?
          </h2>
          <p className="mt-3 text-[#697386] mb-8">
            Jump in and generate your first dashboard screenshot in under a minute.
          </p>
          <Link
            href="/generator"
            className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#635BFF] text-white font-semibold text-[15px] hover:bg-[#5851ea] shadow-lg shadow-indigo-200/50 transition-all hover:shadow-xl hover:shadow-indigo-200/60 hover:-translate-y-0.5"
          >
            Open Generator
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
              className="transition-transform group-hover:translate-x-0.5"
            >
              <path d="M6.5 3.5L11 8l-4.5 4.5L5.4 11.4 8.8 8 5.4 4.6z" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e3e8ee] py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-[#8898aa]">
          <span>Dashboard Generator — For entertainment purposes only.</span>
          <span>No real financial data.</span>
        </div>
      </footer>
    </div>
  );
}
