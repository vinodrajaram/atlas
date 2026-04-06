# 🏦 Atlas

**Your AI-powered banker's workspace.**

Atlas is an AI-first knowledge base for investment banking teams at large financial institutions. Deal intelligence, meeting prep, credit monitoring, and market updates — all driven by AI agents that run on a schedule and know your coverage universe.

Forked from [Cabinet](https://github.com/hilash/cabinet) by Hila Shmuel. Built for client-facing bankers: investment bankers, corporate bankers, and commercial bankers.

---

## The Problem

Investment bankers lose hours every day to manual prep work:
- Re-reading old emails before client calls
- Manually scanning for M&A news in their coverage universe
- Copy-pasting market data into pitchbook templates
- Chasing down KYC refresh deadlines

And every new Claude session forgets everything — your clients, your deals, your coverage sectors. You re-explain the same context again and again.

## The Solution

One knowledge base. AI agents that remember everything. Scheduled jobs that compound. Your coverage universe stays current while you focus on the relationship.

```
clients/     → Client profiles, relationship history, open items
deals/       → Active mandates, pitchbooks, due diligence
coverage/    → Sector intelligence, earnings summaries, deal log
credit/      → Facility summaries, covenant monitoring, watchlist
research/    → Daily market briefs, comps, precedent transactions
meetings/    → Auto-generated prep docs for every client call
pipeline/    → Live deal pipeline, weekly report, tombstones
compliance/  → KYC schedules, regulatory digest, conflict checks
```

## Your AI Banking Team

Atlas ships with 8 pre-built banking agents:

| Agent | Role | Schedule |
|---|---|---|
| 📡 Deal Intelligence | Scans M&A news, filings, and sector updates | Daily 6 AM |
| 📋 Meeting Prep | Auto-briefs before every client interaction | On demand |
| 📊 Market Update | Rates, spreads, sector performance, macro | Daily 6:30 AM |
| 🔎 Credit Monitor | Covenant compliance, ratings, financial alerts | Daily 7 AM |
| 📐 Pitch Researcher | Comps, precedents, market data for pitchbooks | On demand |
| 🏗️ Pipeline Tracker | Deal pipeline, mandate status, weekly report | Weekly Fri 4 PM |
| 🛡️ Compliance Officer | KYC refresh, AML monitoring, regulatory digest | Daily + Weekly |
| 📈 Earnings Monitor | Earnings call summaries for coverage universe | Post-earnings |

## Get Started

**Requirements:** Node.js 20+, Claude Code CLI (`npm install -g @anthropic-ai/claude-code`)

```bash
git clone <this-repo> atlas
cd atlas
npm install
npm run dev:all
```

Open [http://localhost:3000](http://localhost:3000). The onboarding wizard will ask:
1. Your institution name and role
2. Coverage universe / sectors
3. Primary deal types (M&A, ECM, DCM, etc.)
4. Team size

Atlas builds your custom AI team in under a minute.

## Architecture

Built on [Cabinet](https://github.com/hilash/cabinet)'s foundation:

- **No database** — everything is markdown files on disk, git-backed
- **Next.js 16 + TypeScript + Tailwind + shadcn/ui**
- **Daemon process** — WebSocket + cron scheduler + agent executor (`server/cabinet-daemon.ts`)
- **AI via Claude Code** — agents run `claude -p` headless with your KB as context
- **Self-hosted** — your client data never leaves your machine

```
src/
  app/api/          → Next.js API routes
  components/       → React components (sidebar, editor, agents, terminal)
  stores/           → Zustand state management
  lib/              → Storage, git, agents, jobs
server/
  cabinet-daemon.ts → WebSocket + job scheduler + agent executor
data/               → Knowledge base (clients, deals, coverage, credit, etc.)
```

## Commands

```bash
npm run dev          # Next.js dev server (port 3000)
npm run dev:daemon   # Job scheduler + terminal server (port 3001)
npm run dev:all      # Both
npm run build        # Production build
```

## Philosophy

- **Your data, your machine** — client files, deal notes, credit memos never leave your environment
- **Git-backed everything** — full audit trail of every change to every document
- **BYOAI** — bring your own Claude API key, works with any model
- **Files on disk** — grep your KB, back it up, version it, inspect it

---

*Atlas — forked from [Cabinet](https://github.com/hilash/cabinet) (MIT). Adapted for investment banking workflows.*
