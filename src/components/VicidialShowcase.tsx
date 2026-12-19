import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Eye,
  Headphones,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lock,
  Megaphone,
  Mic,
  PauseCircle,
  PhoneForwarded,
  PhoneOff,
  Search,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { VICIDIAL_TABS, type VicidialTab } from "../data/siteData";
import { MagneticButton } from "./MagneticButton";

function VicidialInteractiveMockup({ tabId }: { tabId: VicidialTab["id"] }) {
  const [adminMenu, setAdminMenu] = useState("Overview");
  const [agentMuted, setAgentMuted] = useState(false);
  const [agentHold, setAgentHold] = useState(false);
  const [reportFilter, setReportFilter] = useState("All");
  const [campaignFilter, setCampaignFilter] = useState("Active");

  if (tabId === "admin") {
    return (
      <div className="grid min-h-[370px] grid-cols-12 gap-4 bg-white p-3 text-slate-dark sm:p-5">
        {/* Sidebar */}
        <aside className="col-span-12 flex flex-col justify-between gap-3 @min-[640px]:col-span-4 rounded-xl border border-slate-200 bg-pearl p-3">
          <div>
            <p className="px-2 pb-2 font-mono text-[10px] tracking-[0.18em] text-royal uppercase">
              Admin Panel
            </p>
            <div className="grid grid-cols-2 gap-1 @min-[640px]:grid-cols-1">
              {[
                { label: "Overview", icon: LayoutDashboard },
                { label: "Users & Roles", icon: Users },
                { label: "Campaigns", icon: Megaphone },
                { label: "Reports", icon: BarChart3 },
                { label: "Settings", icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                const active = adminMenu === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setAdminMenu(item.label)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] font-medium transition-colors ${
                      active
                        ? "bg-orange-brand text-midnight"
                        : "text-slate-700 hover:bg-ice hover:text-royal"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10.5px] text-slate-600">
            Custom Theme Preview
          </div>
        </aside>

        {/* Main Content */}
        <div className="col-span-12 flex min-w-0 flex-col gap-3.5 @min-[640px]:col-span-8">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-pearl px-3 py-3 sm:px-4">
            <div>
              <p className="text-[13.5px] font-bold text-slate-dark">{adminMenu}</p>
              <p className="text-[11px] text-slate-600">Configurable menus &amp; user controls</p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-600">
              <Search className="h-3 w-3" />
              <span>Search settings...</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 min-[375px]:grid-cols-3">
            {[
              { label: "Admin Menus", value: "Customized", color: "text-royal" },
              { label: "User Controls", value: "Role-Based", color: "text-orange-800" },
              { label: "Theme Layout", value: "Responsive", color: "text-slate-dark" },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-slate-200 bg-pearl p-2.5 sm:p-3.5"
              >
                <p className="font-mono text-[9.5px] tracking-wider text-slate-600 uppercase">
                  {card.label}
                </p>
                <p className={`mt-1.5 text-[13px] font-bold ${card.color}`}>{card.value}</p>
              </div>
            ))}
          </div>

          <div className="flex-1 rounded-xl border border-slate-200 bg-pearl p-4">
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-600">
              <span className="font-semibold text-slate-dark">Management Modules ({adminMenu})</span>
              <span className="font-mono text-[10px] text-royal">SAMPLE LAYOUT</span>
            </div>
            <div className="mt-3 space-y-2">
              {[
                { name: "Campaigns & Dial Methods", group: "Core", status: "Enabled" },
                { name: "User Groups & Permissions", group: "Access", status: "Enabled" },
                { name: "Inbound Queues & DIDs", group: "Routing", status: "Enabled" },
                { name: "System & Recording Settings", group: "Admin", status: "Enabled" },
              ].map((row) => (
                <div
                  key={row.name}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12px]"
                >
                  <span className="font-medium text-slate-dark">{row.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="hidden font-mono text-[10px] text-slate-600 sm:inline">
                      {row.group}
                    </span>
                    <span className="rounded-md bg-ice px-2 py-0.5 text-[10px] font-semibold text-royal">
                      {row.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tabId === "agent") {
    return (
      <div className="grid min-h-[370px] grid-cols-12 gap-4 bg-white p-3 text-slate-dark sm:p-5">
        {/* Call Control Panel */}
        <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-pearl p-4 @min-[640px]:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-2.5 py-1 text-[10.5px] font-semibold text-orange-800">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF850B]" />
                {agentHold ? "On Hold (Sample)" : "In Call (Sample)"}
              </span>
              <span className="font-mono text-[11px] text-slate-600 tabular-nums">00:02:14</span>
            </div>

            <div className="mt-5 flex flex-col items-center rounded-xl border border-slate-200 bg-white py-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ice text-royal">
                <Headphones className="h-5 w-5" />
              </span>
              <p className="mt-3 text-[15px] font-bold">Sample Lead Record</p>
              <p className="mt-0.5 font-mono text-[11px] text-slate-600">CAMPAIGN_OUTBOUND</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 min-[375px]:grid-cols-4">
            <button
              type="button"
              onClick={() => setAgentMuted((m) => !m)}
              className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[10px] font-semibold transition-colors ${
                agentMuted
                  ? "border-orange-300 bg-orange-100 text-orange-800"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-ice"
              }`}
            >
              <Mic className="h-3.5 w-3.5 shrink-0" />
              <span>{agentMuted ? "Muted" : "Mute"}</span>
            </button>
            <button
              type="button"
              onClick={() => setAgentHold((h) => !h)}
              className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[10px] font-semibold transition-colors ${
                agentHold
                  ? "border-royal/30 bg-ice text-royal"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-ice"
              }`}
            >
              <PauseCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{agentHold ? "Held" : "Hold"}</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-white py-2.5 text-[10px] font-semibold text-slate-700 hover:bg-ice"
            >
              <PhoneForwarded className="h-3.5 w-3.5 shrink-0" />
              <span>Transfer</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-[10px] font-semibold text-rose-800"
            >
              <PhoneOff className="h-3.5 w-3.5 shrink-0" />
              <span>Hangup</span>
            </button>
          </div>
        </div>

        {/* Lead Fields & Disposition */}
        <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-pearl p-4 @min-[640px]:col-span-7">
          <div>
            <p className="font-mono text-[10px] tracking-[0.18em] text-royal uppercase">
              Custom Lead View
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {[
                { k: "Contact Name", v: "Client Placeholder" },
                { k: "Campaign", v: "Primary Outreach" },
                { k: "CRM Status", v: "Linked via API" },
                { k: "Script Panel", v: "Visible on Screen" },
              ].map((f) => (
                <div
                  key={f.k}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2.5"
                >
                  <p className="text-[10px] text-slate-600">{f.k}</p>
                  <p className="mt-0.5 text-[12px] font-semibold text-slate-dark">{f.v}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-[10px] text-slate-600">Agent Notes</p>
              <p className="mt-1 text-[11.5px] text-slate-700">
                Custom fields, scripts, and call history arranged around your team&apos;s calling
                workflow.
              </p>
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-[10px] font-mono tracking-wider text-slate-600 uppercase">
              Quick Dispositions
            </p>
            <div className="flex flex-wrap gap-1.5">
              {["SALE", "CALLBK", "NI", "DNC", "A"].map((code) => (
                <span
                  key={code}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-[10.5px] font-semibold text-slate-700"
                >
                  {code}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tabId === "admin-login" || tabId === "agent-login") {
    const isAdmin = tabId === "admin-login";
    return (
      <div className="grid min-h-[370px] grid-cols-12 items-stretch bg-white p-4 text-slate-dark sm:p-5">
        <div className="col-span-12 hidden flex-col justify-between rounded-l-2xl border border-r-0 border-slate-200 bg-linear-to-br from-ice to-pearl p-7 md:col-span-6 md:flex">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-brand text-midnight">
              {isAdmin ? <ShieldCheck className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
            </span>
            <span className="font-display text-[15px] font-bold">Your Brand Logo</span>
          </div>
          <div>
            <p className="font-mono text-[10.5px] tracking-[0.18em] text-royal uppercase">
              {isAdmin ? "Administration Portal" : "Agent Web Client"}
            </p>
            <h4 className="mt-2 font-display text-2xl font-bold leading-snug">
              {isAdmin
                ? "Branded management sign-in with role permissions."
                : "Fast agent entry directly into active campaigns."}
            </h4>
          </div>
          <p className="text-[11.5px] text-slate-600">Custom layout · Your colors &amp; identity</p>
        </div>

        <div className="col-span-12 flex flex-col justify-center rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 md:col-span-6 md:rounded-l-none">
          <div className="mx-auto w-full max-w-xs">
            <div className="flex items-center gap-2 text-orange-800">
              <Lock className="h-4 w-4" />
              <span className="font-mono text-[10.5px] uppercase tracking-wider">
                {isAdmin ? "Admin Login" : "Agent Login"}
              </span>
            </div>
            <p className="mt-1.5 text-[18px] font-bold">Sign in to workspace</p>
            <div className="mt-5 space-y-3">
              <div>
                <p className="mb-1 text-[11px] text-slate-700">
                  {isAdmin ? "Admin User" : "Phone / Agent Login"}
                </p>
                <div className="rounded-lg border border-slate-300 bg-pearl px-3 py-2 text-[12px] text-slate-600">
                  {isAdmin ? "admin_id" : "agent_1001"}
                </div>
              </div>
              <div>
                <p className="mb-1 text-[11px] text-slate-700">Password</p>
                <div className="rounded-lg border border-slate-300 bg-pearl px-3 py-2 text-[12px] text-slate-600">
                  ••••••••••
                </div>
              </div>
              {!isAdmin && (
                <div>
                  <p className="mb-1 text-[11px] text-slate-700">Campaign</p>
                  <div className="rounded-lg border border-slate-300 bg-pearl px-3 py-2 text-[12px] text-slate-700">
                    Select campaign ▾
                  </div>
                </div>
              )}
              <div className="pt-1">
                <div className="rounded-lg bg-orange-brand py-2.5 text-center text-[12.5px] font-semibold text-midnight">
                  Sign In (Preview)
                </div>
              </div>
            </div>
            <p className="mt-3 text-center font-mono text-[10px] text-slate-600">
              Visual mockup — use demo.kingasterisk.com to sign in
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (tabId === "reports") {
    const rows = [
      { agent: "Agent 01", campaign: "SALES_MAIN", state: "INCALL", tone: "bg-emerald-400/15 text-emerald-300" },
      { agent: "Agent 02", campaign: "SALES_MAIN", state: "READY", tone: "bg-[#65B7EA]/15 text-[#65B7EA]" },
      { agent: "Agent 03", campaign: "SUPPORT_IN", state: "PAUSED", tone: "bg-[#FFB45C]/15 text-[#FFB45C]" },
      { agent: "Agent 04", campaign: "SUPPORT_IN", state: "INCALL", tone: "bg-emerald-400/15 text-emerald-300" },
    ].filter((r) => reportFilter === "All" || r.state === reportFilter);

    return (
      <div className="flex min-h-[370px] flex-col gap-3.5 bg-[#041426] p-4 text-white sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#061D35] px-4 py-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#65B7EA]" />
            <span className="text-[13px] font-bold">Real-Time Agent &amp; Call Summary</span>
          </div>
          <div className="flex gap-1.5">
            {["All", "INCALL", "READY", "PAUSED"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setReportFilter(f)}
                className={`rounded-md px-2.5 py-1 font-mono text-[10px] font-semibold transition-colors ${
                  reportFilter === f
                    ? "bg-[#65B7EA] text-[#041426]"
                    : "bg-white/[0.05] text-white/60 hover:bg-white/10"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { label: "Live Activity", tag: "INCALL", accent: "text-emerald-300" },
            { label: "Availability", tag: "READY", accent: "text-[#65B7EA]" },
            { label: "Pause States", tag: "PAUSED", accent: "text-[#FFB45C]" },
            { label: "Queue Status", tag: "WAITING", accent: "text-white" },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded-xl border border-white/[0.08] bg-[#061D35]/75 px-3.5 py-3"
            >
              <p className="text-[10.5px] text-white/50">{k.label}</p>
              <p className={`mt-1 font-mono text-[12.5px] font-bold ${k.accent}`}>{k.tag}</p>
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-hidden rounded-xl border border-white/[0.08] bg-[#061D35]/75">
          <div className="grid grid-cols-12 border-b border-white/10 px-4 py-2.5 font-mono text-[10px] text-white/45 uppercase">
            <span className="col-span-4">Agent</span>
            <span className="col-span-4">Campaign</span>
            <span className="col-span-4 text-right">Status (Sample)</span>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {rows.map((r) => (
              <div
                key={r.agent}
                className="grid grid-cols-12 items-center px-4 py-2.5 text-[12px]"
              >
                <span className="col-span-4 font-semibold text-white/90">{r.agent}</span>
                <span className="col-span-4 font-mono text-[11px] text-white/60">
                  {r.campaign}
                </span>
                <span className="col-span-4 text-right">
                  <span className={`inline-block rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${r.tone}`}>
                    {r.state}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[370px] flex-col gap-3.5 bg-[#041426] p-4 text-white sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#061D35] px-4 py-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#FFB45C]" />
          <span className="text-[13px] font-bold">Campaign Management</span>
        </div>
        <div className="flex gap-1.5">
          {["Active", "Inbound", "Outbound"].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setCampaignFilter(f)}
              className={`rounded-md px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
                campaignFilter === f
                  ? "bg-[#FF850B] text-white"
                  : "bg-white/[0.05] text-white/60 hover:bg-white/10"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          { id: "CMP_OUT_01", name: "Outbound Primary", mode: "RATIO / ADAPT", type: "Outbound" },
          { id: "CMP_IN_02", name: "Customer Support", mode: "INBOUND / BLEND", type: "Inbound" },
          { id: "CMP_CRM_03", name: "CRM Follow-Up", mode: "PREVIEW / API", type: "Outbound" },
          { id: "CMP_ML_04", name: "Regional Queue", mode: "MULTI-LANGUAGE", type: "Inbound" },
        ]
          .filter((c) => campaignFilter === "Active" || c.type === campaignFilter)
          .map((camp) => (
            <div
              key={camp.id}
              className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#061D35]/80 p-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[10px] text-[#65B7EA]">{camp.id}</p>
                  <p className="mt-1 text-[14px] font-bold text-white">{camp.name}</p>
                </div>
                <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-white/75">
                  {camp.type}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3 text-[11px]">
                <span className="font-mono text-white/55">{camp.mode}</span>
                <span className="text-[#FFB45C] font-semibold">Custom Controls →</span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export function VicidialShowcase() {
  const [activeTabId, setActiveTabId] = useState<VicidialTab["id"]>("admin");
  const [viewMode, setViewMode] = useState<"preview" | "screenshot">("preview");
  const [failedScreenshots, setFailedScreenshots] = useState<Record<string, boolean>>({});

  const activeTab = VICIDIAL_TABS.find((t) => t.id === activeTabId) ?? VICIDIAL_TABS[0];
  const showScreenshot = viewMode === "screenshot" && !failedScreenshots[activeTab.id];

  return (
    <section
      id="vicidial-showcase"
      className="relative overflow-hidden bg-[#041426] py-20 text-white sm:py-28 lg:py-32"
    >
      <div className="mesh-deep-navy pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="bg-hairline-grid-dark pointer-events-none absolute inset-0 opacity-35"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#65B7EA] uppercase">
            <span className="h-px w-6 bg-[#FF850B]" aria-hidden="true" />
            VICIdial Customization
            <span className="h-px w-6 bg-[#FF850B]" aria-hidden="true" />
          </p>
          <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.03em] text-white">
            Every VICIdial Screen, Refined Around Your Team
          </h2>
        </motion.div>

        {/* 6 Animated Tabs */}
        <div
          role="tablist"
          aria-label="VICIdial customization screens"
          className="no-scrollbar mt-10 flex gap-2 overflow-x-auto pb-2 lg:flex-wrap lg:justify-center lg:overflow-visible"
        >
          {VICIDIAL_TABS.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTabId(tab.id)}
                className={`relative shrink-0 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition-colors ${
                  isActive ? "text-[#041426]" : "text-white/70 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="vicidial-active-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-[0_8px_24px_-6px_rgba(255,255,255,0.45)]"
                  />
                )}
                {!isActive && (
                  <span className="absolute inset-0 rounded-xl border border-white/10 bg-white/[0.03]" />
                )}
                <span className="relative z-10">{tab.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Showcase Stage */}
        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Interactive Dashboard / Screenshot Frame (7 cols) */}
          <div className="min-w-0 lg:col-span-7">
            <div className="@container min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_32px_80px_-24px_rgba(0,0,0,0.45)]">
              {/* Browser Chrome Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-pearl px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                  </div>
                  <span className="hidden rounded-md border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[10.5px] text-slate-600 sm:inline">
                    demo.kingasterisk.com / {activeTab.id}
                  </span>
                </div>

                {/* Toggle: Interactive Preview vs Official Screenshot */}
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setViewMode("preview")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors ${
                      !showScreenshot
                        ? "bg-[#103E70] text-white"
                        : "text-slate-600 hover:bg-ice hover:text-royal"
                    }`}
                  >
                    <Eye className="h-3 w-3" />
                    <span>Interactive UI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("screenshot")}
                    disabled={!!failedScreenshots[activeTab.id]}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors disabled:opacity-40 ${
                      showScreenshot
                        ? "bg-[#103E70] text-white"
                        : "text-slate-600 hover:bg-ice hover:text-royal"
                    }`}
                  >
                    <ImageIcon className="h-3 w-3" />
                    <span>Screenshot</span>
                  </button>
                </div>
              </div>

              {/* Viewport Body */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeTab.id}-${showScreenshot ? "img" : "ui"}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  {showScreenshot ? (
                    <div className="flex min-h-[370px] items-center justify-center bg-white p-3">
                      <img
                        src={activeTab.screenshotUrl}
                        alt={activeTab.screenshotAlt}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setFailedScreenshots((prev) => ({ ...prev, [activeTab.id]: true }))
                        }
                        className="max-h-[410px] w-full rounded-xl object-contain"
                      />
                    </div>
                  ) : (
                    <VicidialInteractiveMockup tabId={activeTab.id} />
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Subtle status footer */}
              <div className="flex items-center justify-between border-t border-slate-200 bg-pearl px-4 py-2 font-mono text-[10px] text-slate-600">
                <span>
                  {showScreenshot
                    ? "KINGASTERISK INTERFACE SCREENSHOT"
                    : "FRONTEND UI PREVIEW · SAMPLE LABELS ONLY"}
                </span>
                <span className="text-royal">LIVE DEMO AVAILABLE</span>
              </div>
            </div>
          </div>

          {/* Right: Editorial Description & CTA (5 cols) */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border border-white/10 bg-[#061D35]/70 p-7 backdrop-blur-xl sm:p-9"
              >
                <span className="inline-block rounded-full border border-[#FFB45C]/30 bg-[#FF850B]/10 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-wider text-[#FFB45C] uppercase">
                  {activeTab.shortLabel}
                </span>

                <h3 className="mt-4 font-display text-2xl font-bold leading-[1.18] text-white sm:text-[29px]">
                  {activeTab.heading}
                </h3>

                <p className="mt-4 text-[15.5px] leading-[1.75] text-white/70">
                  {activeTab.description}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                  {activeTab.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-[14px] font-medium text-white/85"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#65B7EA]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <MagneticButton strength={0.18}>
                    <a
                      href={activeTab.ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-orange group inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-[14.5px] font-semibold"
                    >
                      <span>{activeTab.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </a>
                  </MagneticButton>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
