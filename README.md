# Haqooq Pakistan — Multilingual AI Legal Rights & Citizen Assistance Platform

**Tagline:** *"Know Your Rights. Understand the Law. Take Action."*

**Mission:** *"Our mission is to make legal knowledge accessible to every Pakistani, regardless of education, profession, financial background, or preferred language."*

Haqooq Pakistan is an independent civic legal technology frontend application built to help ordinary citizens and legal professionals explore Pakistani legal concepts, understand their rights in clear language, and prepare lawful action steps without requiring specialized legal training or English fluency.

---

## Technology Stack

- **Framework:** React 19 + TypeScript + Vite
- **Routing:** React Router (`react-router-dom`) with localized routes (`/en`, `/ur`, `/sd`, `/ps`, `/pa`)
- **Styling:** Tailwind CSS v4 with semantic Light/Dark CSS custom properties (`@custom-variant dark`)
- **Icons:** Lucide React
- **Internationalization:** Centralized JSON dictionaries (`src/i18n/dictionaries/`) with automatic `dir="rtl"` / `dir="ltr"` switching and script-specific typography (`Noto Nastaliq Urdu`, `Noto Naskh Arabic`, `Plus Jakarta Sans`, `Fraunces`, `JetBrains Mono`)

---

## Supported Languages & Script Support

1. **English (`en`)** — Left-to-right (`LTR`)
2. **Urdu (`ur`)** — Right-to-left (`RTL`), Nastaliq script
3. **Sindhi (`sd`)** — Right-to-left (`RTL`), Arabic-Sindhi script
4. **Pashto (`ps`)** — Right-to-left (`RTL`), Pashto-Arabic script
5. **Punjabi (`pa`)** — Right-to-left (`RTL`), Shahmukhi script

Additionally, the AI Assistant demonstration accepts **Roman Urdu**, **Roman Punjabi**, and **mixed Urdu + English** inputs. Interface language, question input language, preferred answer language, and Pakistani jurisdiction are all independently configurable.

---

## Localized Routing Structure

All routes live under `/:locale` (`en`, `ur`, `sd`, `ps`, `pa`):

- `/:locale` — Homepage (Hero with demo question box, 12 situation categories, 4-step guide, awareness section, popular questions, resource previews, language showcase)
- `/:locale/assistant` — AI Legal Assistant Demonstration (conversation sidebar, structured 8-section legal answer layout, citation cards, emergency notice)
- `/:locale/rights` — Know Your Rights discovery platform & search
- `/:locale/rights/:slug` — Individual Rights Detail view
- `/:locale/law-library` — Law Library research interface (jurisdiction + category filters, original placeholder vs. simple explanation)
- `/:locale/complaint-authorities` — Official Complaint Authority Finder ("Find Where to Complain"): 5-step interactive problem intake, 24 complaint categories, 8 Pakistani jurisdictions, respondent identification, Primary/Secondary/Escalation routing, Official Directory filters, and local-only Complaint Preparation Form
- `/:locale/complaint-authorities/:id` — Detailed Authority profile (8-step filing timeline, escalation path, required documents, official portals/helplines, verification badge, and complaint prep)
- `/:locale/action-center` — Citizen Action Center (10 practical 7-step action guides)
- `/:locale/complaint-guide` — Interactive 4-step Complaint Preparation Guide
- `/:locale/documents` — Local-only Document Assistance demonstration
- `/:locale/about` — About Haqooq Pakistan & Independence Statement
- `/:locale/contact` — Contact & Feedback form (local demo confirmation)
- `/:locale/privacy`, `/:locale/terms`, `/:locale/disclaimer`, `/:locale/accessibility` — Draft governance & accessibility pages
- `/:locale/settings` — Global Language, Experience Mode, Theme, Jurisdiction, Text Size & Reduced Motion settings

---

## Official Complaint Authority Finder

The Official Complaint Authority Finder (`/:locale/complaint-authorities`) maps citizen problems across Pakistan to the right official authority with transparent `Verified` vs. `Needs Review` indicators:
- **Cybercrime & Online Harassment:** Routes to **NCCIA** (`portal.nccia.gov.pk`) rather than FIA by default.
- **Provincial vs. Federal Ombudsman Separation:** Provincial government issues route to **Provincial Ombudsmen** (e.g., Ombudsman Punjab/Sindh/KP/Balochistan), excluding **Wafaqi Mohtasib**.
- **Banking & Electricity Escalation:** Enforces step-by-step order (Bank CMU → SBP Sunwai → Banking Mohtasib; DISCO → NEPRA).
- **Medical & Consumer Separation:** Medicine/pharmacy complaints route to **DRAP**, hospital/clinic complaints to provincial healthcare commissions (**PHC/SHCC/KP-HCC/BHCC**), and workplace harassment in Punjab to **Ombudsperson Punjab** / provincial forums.
- **Emergency & Local Privacy:** Automatically displays `15`, `1099`, and `ZARRA` notices for emergencies. The built-in Complaint Preparation Form runs **100% locally in memory**—never collects CNIC, OTP, passwords, or bank credentials, never writes sensitive drafts to `localStorage`, and never submits forms to any server.

---

## Project Structure

```text
src/
  components/
    authorities/    # 15 Official Complaint Authority Finder components (wizard, results, timeline, escalation, prep form)
    layout/         # Header, Footer, MainLayout
    shared/         # DemoModeBanner, EmergencyNotice, JurisdictionBar, SourceCitationCard, CategoryIcon
  context/          # AppSettingsContext (locale, answer language, jurisdiction, Simple/Advanced mode, theme, a11y)
  i18n/
    config.ts       # Locale metadata, LTR/RTL helpers, answer & input language options
    useTranslation.ts
    dictionaries/   # en.json, ur.json, sd.json, ps.json, pa.json
  lib/
    constants/      # apiConfig.ts (Phase 2 backend endpoints), jurisdictions.ts
    mock-data/      # Clearly-labelled demonstration & verified/needs-review authority datasets
    services/       # Modular service interfaces (authorityFinderService, assistantService, rightsService, legalSearchService, complaintService, documentService, feedbackService)
  pages/            # Route page components
  types/            # Centralized TypeScript definitions (legal.ts)
```

---

## Installation & Running Locally

### Prerequisites
- Node.js 20+ and npm

### Linux / macOS Commands
```bash
npm install
npm run dev
```

### Windows PowerShell Commands
```powershell
# 1. Install dependencies
npm install

# 2. Start local development server on http://localhost:3000
npm run dev

# 3. Type-check TypeScript
npm run lint

# 4. Create production build
npm run build
```

---

## Theme Configuration

Light and Dark themes follow the brand palette defined in `src/index.css`:
- **Dark Theme:** Main `#0B1220`, Surface `#111C2E`, Elevated `#17243A`, Primary Emerald `#10B981`, Text `#F8FAFC`, Secondary `#94A3B8`, Borders `#26354A`
- **Light Theme:** Main `#F8FAFC`, Surface `#FFFFFF`, Primary Emerald `#059669`, Text `#0F172A`, Secondary `#64748B`, Borders `#E2E8F0`

On first visit, the theme respects the operating system preference (`prefers-color-scheme`) and saves manual overrides in browser storage (note: sensitive assistant conversations are **never** stored in `localStorage`).

---

## How to Add Translations or Modify Demo Data

- **Adding/Updating Translations:** Edit `src/i18n/dictionaries/{en,ur,sd,ps,pa}.json`. Keep all JSON keys synchronized across all 5 files; `resolveKey` in `src/i18n/useTranslation.ts` logs missing keys in development mode.
- **Modifying Demo Data:** Update files inside `src/lib/mock-data/`. Keep demonstration labels (`verificationStatus: "demo_placeholder"` or `"pending_verification"`) intact so unverified data is never presented as official legal advice.

---

## Future Backend Integration (Phase 2)

Service interfaces in `src/lib/services/` and centralized endpoint definitions in `src/lib/constants/apiConfig.ts` are prepared for a future **Python FastAPI + PostgreSQL + pgvector** RAG backend serving verified Pakistani federal and provincial statutes. In Phase 1, `API_CONFIG.mode` is set to `'frontend_demo'` and no external API calls, authentication, or file uploads are performed.

---

## Disclaimer

*Haqooq Pakistan is an independent legal information and citizen assistance platform. It is not a government authority, law firm, or substitute for professional legal advice.*
