"use client";

import { useCallback, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Rocket,
} from "lucide-react";

interface OnboardingAnswers {
  bankName: string;
  role: string;
  coverage: string;
  dealTypes: string;
  teamSize: string;
}

interface SuggestedAgent {
  slug: string;
  name: string;
  emoji: string;
  role: string;
  checked: boolean;
}

/* ─── Atlas color palette — navy + champagne ─── */
const WEB = {
  bg: "#F5F6FA",
  bgWarm: "#ECEEF5",
  bgCard: "#FFFFFF",
  text: "#0F1F3D",
  textSecondary: "#4A5568",
  textTertiary: "#8896A9",
  accent: "#1A3A6B",
  accentWarm: "#122F5C",
  accentBg: "#E8EDF6",
  accentGold: "#C49A2A",
  border: "#D6DCE8",
  borderLight: "#E8EDF6",
  borderDark: "#B8C4D4",
} as const;

const TEAM_SIZES = ["Just me", "2–10", "10–50", "50+"];
const STEP_COUNT = 4;

const ROLE_OPTIONS = [
  "Investment Banker",
  "Corporate Banker",
  "Commercial Banker",
  "Portfolio Manager",
  "Risk / Credit",
  "Other",
];

const DEAL_TYPE_OPTIONS = [
  "M&A Advisory",
  "Equity Capital Markets",
  "Debt Capital Markets",
  "Leveraged Finance",
  "Restructuring",
  "Project Finance",
  "Syndicated Loans",
];

function suggestTeam(answers: OnboardingAnswers): SuggestedAgent[] {
  const agents: SuggestedAgent[] = [
    {
      slug: "deal-intelligence",
      name: "Deal Intelligence",
      emoji: "📡",
      role: "Tracks M&A news, filings, and sector updates for your coverage universe",
      checked: true,
    },
    {
      slug: "meeting-prep",
      name: "Meeting Prep",
      emoji: "📋",
      role: "Auto-briefs before client meetings — relationship history, news, open items",
      checked: true,
    },
    {
      slug: "market-update",
      name: "Market Update",
      emoji: "📊",
      role: "Daily brief: rates, sector performance, macro, relevant news",
      checked: true,
    },
  ];

  const ctx = (answers.role + " " + answers.dealTypes + " " + answers.coverage).toLowerCase();

  if (ctx.match(/credit|loan|commercial|corporate|syndic|leverage|project/)) {
    agents.push({
      slug: "credit-monitor",
      name: "Credit Monitor",
      emoji: "🔎",
      role: "Watches covenant compliance, ratings changes, and financial updates for loan portfolio",
      checked: true,
    });
  }

  if (ctx.match(/m&a|merger|acquisition|advisory|restructur|lbo/)) {
    agents.push({
      slug: "pitch-researcher",
      name: "Pitch Researcher",
      emoji: "📐",
      role: "Gathers comps, precedent transactions, and market data for pitchbooks",
      checked: false,
    });
  }

  if (ctx.match(/equity|ecm|ipo|capital market|debt|dcm|bond/)) {
    agents.push({
      slug: "pipeline-tracker",
      name: "Pipeline Tracker",
      emoji: "🏗️",
      role: "Tracks active mandates, upcoming maturities, fee estimates, and tombstones",
      checked: false,
    });
  }

  agents.push({
    slug: "compliance-officer",
    name: "Compliance Officer",
    emoji: "🛡️",
    role: "KYC refresh reminders, AML monitoring, regulatory obligation tracking",
    checked: false,
  });

  return agents;
}

/* ─── Dot-grid background ─── */
const dotGridStyle: React.CSSProperties = {
  backgroundImage: `radial-gradient(circle, ${WEB.borderDark} 0.5px, transparent 0.5px)`,
  backgroundSize: "32px 32px",
};

export function OnboardingWizard({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<OnboardingAnswers>({
    bankName: "",
    role: "",
    coverage: "",
    dealTypes: "",
    teamSize: "",
  });
  const [suggestedAgents, setSuggestedAgents] = useState<SuggestedAgent[]>([]);
  const [launching, setLaunching] = useState(false);

  const goToTeamSuggestion = () => {
    setSuggestedAgents(suggestTeam(answers));
    setStep(3);
  };

  const toggleAgent = (slug: string) => {
    setSuggestedAgents((prev) =>
      prev.map((a) => (a.slug === slug ? { ...a, checked: !a.checked } : a))
    );
  };

  const launch = useCallback(async () => {
    setLaunching(true);
    try {
      const selected = suggestedAgents.filter((a) => a.checked).map((a) => a.slug);

      await fetch("/api/onboarding/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: {
            companyName: answers.bankName,
            description: `${answers.role} coverage: ${answers.coverage}`,
            goals: answers.dealTypes,
            teamSize: answers.teamSize,
            priority: answers.role,
          },
          selectedAgents: selected,
        }),
      });

      onComplete();
    } catch (e) {
      console.error("Setup failed:", e);
      setLaunching(false);
    }
  }, [answers, suggestedAgents, onComplete]);

  const selectedAgentCount = suggestedAgents.filter((a) => a.checked).length;
  const launchDisabled = launching || selectedAgentCount === 0;

  const inputStyle: React.CSSProperties = {
    background: WEB.bgCard,
    border: `1px solid ${WEB.border}`,
    color: WEB.text,
    borderRadius: 12,
    height: 44,
    fontSize: 15,
    padding: "0 14px",
    outline: "none",
    width: "100%",
    fontFamily: "inherit",
  };

  return (
    <div className="min-h-screen" style={{ background: WEB.bg, color: WEB.text }}>
      <div
        className="mx-auto flex min-h-screen w-full max-w-3xl items-center justify-center px-6 py-10"
        style={dotGridStyle}
      >
        <div className="w-full">
          {/* Progress indicator */}
          <div className="mb-10 flex items-center justify-center gap-2">
            {Array.from({ length: STEP_COUNT }, (_, i) => i).map((i) => (
              <div
                key={i}
                className="rounded-full transition-all duration-300"
                style={{
                  height: 8,
                  width: i <= step ? 40 : 24,
                  background: i <= step ? WEB.accent : WEB.borderLight,
                }}
              />
            ))}
          </div>

          {/* Step 0: Welcome */}
          {step === 0 && (
            <div className="mx-auto flex max-w-xl flex-col gap-8 animate-in fade-in duration-300">
              <div className="text-center space-y-4">
                <div
                  className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl text-4xl shadow-lg"
                  style={{ background: WEB.accent }}
                >
                  🏦
                </div>
                <h1
                  className="text-4xl font-semibold tracking-tight"
                  style={{ color: WEB.text, fontFamily: "Georgia, serif" }}
                >
                  Atlas
                </h1>
                <p className="text-lg leading-relaxed" style={{ color: WEB.textSecondary }}>
                  Your AI-powered banker&apos;s workspace. Let&apos;s set up your coverage universe and AI team in a few questions.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {["Deal Intelligence", "Meeting Prep", "Credit Monitor", "Market Updates"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full px-3 py-1 text-xs font-medium"
                    style={{
                      border: `1px solid ${WEB.border}`,
                      background: WEB.bgCard,
                      color: WEB.accent,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex justify-center pt-2">
                <button
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-medium text-white transition-all hover:-translate-y-0.5"
                  style={{ background: WEB.accent }}
                >
                  Get started
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 1: Bank & role */}
          {step === 1 && (
            <div className="mx-auto flex max-w-xl flex-col gap-8 animate-in fade-in duration-300">
              <div className="text-center space-y-2">
                <h1
                  className="text-2xl font-semibold tracking-tight"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Tell me about your role
                </h1>
              </div>

              <div
                className="rounded-2xl p-6 space-y-5"
                style={{
                  background: WEB.bgCard,
                  border: `1px solid ${WEB.border}`,
                  boxShadow: "0 1px 3px rgba(15,31,61,0.04), 0 8px 30px rgba(15,31,61,0.04)",
                }}
              >
                <div className="space-y-2">
                  <label className="text-sm font-medium" style={{ color: WEB.text }}>
                    Institution name
                  </label>
                  <input
                    value={answers.bankName}
                    onChange={(e) => setAnswers({ ...answers, bankName: e.target.value })}
                    placeholder="Goldman Sachs, JPMorgan, First National Bank…"
                    style={inputStyle}
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium" style={{ color: WEB.text }}>
                    Your role
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ROLE_OPTIONS.map((r) => (
                      <button
                        key={r}
                        onClick={() => setAnswers({ ...answers, role: r })}
                        className="rounded-xl px-3 py-2 text-sm font-medium transition-all"
                        style={{
                          border: `1px solid ${answers.role === r ? WEB.accent : WEB.border}`,
                          background: answers.role === r ? WEB.accentBg : WEB.bgCard,
                          color: answers.role === r ? WEB.accent : WEB.textSecondary,
                        }}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium" style={{ color: WEB.text }}>
                    Coverage universe / sectors
                  </label>
                  <input
                    value={answers.coverage}
                    onChange={(e) => setAnswers({ ...answers, coverage: e.target.value })}
                    placeholder="Technology, Healthcare, Energy, Industrials…"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setStep(0)}
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium transition-colors"
                  style={{ color: WEB.textSecondary }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  onClick={() => setStep(2)}
                  disabled={!answers.bankName.trim()}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0"
                  style={{ background: WEB.accent }}
                >
                  Next
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Deal types & team size */}
          {step === 2 && (
            <div className="mx-auto flex max-w-xl flex-col gap-8 animate-in fade-in duration-300">
              <div className="text-center space-y-2">
                <h1
                  className="text-2xl font-semibold tracking-tight"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Deal types & team
                </h1>
              </div>

              <div
                className="rounded-2xl p-6 space-y-5"
                style={{
                  background: WEB.bgCard,
                  border: `1px solid ${WEB.border}`,
                  boxShadow: "0 1px 3px rgba(15,31,61,0.04), 0 8px 30px rgba(15,31,61,0.04)",
                }}
              >
                <div className="space-y-2">
                  <label className="text-sm font-medium" style={{ color: WEB.text }}>
                    Primary deal types
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DEAL_TYPE_OPTIONS.map((dt) => {
                      const selected = answers.dealTypes.split(",").map(s => s.trim()).filter(Boolean).includes(dt);
                      return (
                        <button
                          key={dt}
                          onClick={() => {
                            const current = answers.dealTypes.split(",").map(s => s.trim()).filter(Boolean);
                            const updated = selected
                              ? current.filter(d => d !== dt)
                              : [...current, dt];
                            setAnswers({ ...answers, dealTypes: updated.join(", ") });
                          }}
                          className="rounded-xl px-3 py-2 text-sm font-medium transition-all"
                          style={{
                            border: `1px solid ${selected ? WEB.accent : WEB.border}`,
                            background: selected ? WEB.accentBg : WEB.bgCard,
                            color: selected ? WEB.accent : WEB.textSecondary,
                          }}
                        >
                          {dt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium" style={{ color: WEB.text }}>
                    Team size
                  </label>
                  <div className="flex gap-2">
                    {TEAM_SIZES.map((size) => (
                      <button
                        key={size}
                        onClick={() => setAnswers({ ...answers, teamSize: size })}
                        className="flex-1 py-2.5 px-3 rounded-xl text-sm font-medium transition-all"
                        style={{
                          border: `1px solid ${answers.teamSize === size ? WEB.accent : WEB.border}`,
                          background: answers.teamSize === size ? WEB.accentBg : WEB.bgCard,
                          color: answers.teamSize === size ? WEB.accent : WEB.textSecondary,
                        }}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium transition-colors"
                  style={{ color: WEB.textSecondary }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  onClick={goToTeamSuggestion}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium text-white transition-all hover:-translate-y-0.5"
                  style={{ background: WEB.accent }}
                >
                  Build my team
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Agent selection */}
          {step === 3 && (
            <div className="flex flex-col gap-8 animate-in fade-in duration-300">
              <div className="text-center space-y-2">
                <h1
                  className="text-2xl font-semibold tracking-tight"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Your AI banking team
                </h1>
                <p className="text-sm leading-relaxed" style={{ color: WEB.textSecondary }}>
                  Based on your role and deal types, here&apos;s your recommended team. Toggle any agent off — you can always add more from the library later.
                </p>
              </div>

              <div className="grid gap-2 md:grid-cols-2">
                {suggestedAgents.map((agent) => (
                  <button
                    key={agent.slug}
                    onClick={() => toggleAgent(agent.slug)}
                    className="flex w-full items-center gap-3 rounded-xl p-4 text-left transition-all"
                    style={{
                      border: `1px solid ${agent.checked ? WEB.accent : WEB.border}`,
                      background: agent.checked ? WEB.accentBg : WEB.bgCard,
                    }}
                  >
                    <div
                      className="flex size-5 shrink-0 items-center justify-center rounded"
                      style={{
                        border: `1.5px solid ${agent.checked ? WEB.accent : WEB.borderDark}`,
                        background: agent.checked ? WEB.accent : "transparent",
                      }}
                    >
                      {agent.checked && <Check className="size-3 text-white" />}
                    </div>
                    <span className="text-xl">{agent.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium" style={{ color: WEB.text }}>
                        {agent.name}
                      </p>
                      <p className="text-[11px]" style={{ color: WEB.textSecondary }}>
                        {agent.role}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium transition-colors"
                  style={{ color: WEB.textSecondary }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  onClick={launch}
                  disabled={launchDisabled}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white transition-all hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0"
                  style={{ background: WEB.accent }}
                >
                  {launching ? (
                    <>
                      <Loader2 className="animate-spin w-4 h-4" />
                      Setting up Atlas…
                    </>
                  ) : (
                    <>
                      <Rocket className="w-4 h-4" />
                      Launch Atlas
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
