# 🖥️ SHawn-WEB: Digital Lab (v2.0)

> **SHawn Lab: Web Platform & Digital Asset Headquarters**

SHawn Lab의 공식 홈페이지(`Lab-Homepage`)와 블로그, 디지털 디자인 자산들을 관리하는 웹 프로젝트 본부입니다.

## 🌐 Assets
- **Lab-Homepage**: Next.js 기반의 고성능 웹 서비스.
- **Posts**: MDX 기반의 블로그 및 기술 아티클.
- **Sovereign Alpha Design**: 디자인 토큰 및 UI 컴포넌트 라이브러리.
- **Dashboard Route (`/dashboard`)**: SHawn ecosystem의 canonical user-facing dashboard entrypoint.

## Homepage IA (owner decisions 2026-12-17/18: simple, Google-style, day/night sky)
The main page (`/`) is a Google-style centerpiece on a day/night sky. No sections, no widgets.

| Level | Items | Source |
|---|---|---|
| Main (`/`) | `SHawn_LAB` wordmark + minimal emblem + one-line subtitle, one search box (submits to the existing `/papers` search: `?query=&q=&from=home`), shortcut chips (Papers, Datasets, Blog, Assets, Bio, About) | `components/home/home-page-client.tsx` |
| Sky | Generative 2D artwork on a full-viewport `<canvas>` (Canvas 2D only, no WebGL, no new dependency). Light theme = Day Pastel (drifting colour fields, simplex-noise flow-field ribbons, grain); dark theme = Night Constellation (milky-way band, star field, procedurally generated constellations via MST that fade in/out, rare shooting star). Seeded by the local calendar day; DPR capped at 2, ~30 fps, paused when the tab is hidden, one static frame under `prefers-reduced-motion`. CSS gradients underneath show instantly / without JS | `components/home/generative-sky.tsx`, `components/home/sky-background.tsx`, `lib/gen2d/*` |
| Header | Home, About, Tools menu (`/papers`, `/datasets`, `/blog`, `/invest`, `/bio`), KOR/ENG, sun/moon toggle; transparent over the sky on `/` | `lib/site-nav.ts`, `components/ui/header.tsx` |
| Footer | Hidden on `/` only; unchanged on every other route | `components/ui/footer.tsx` |
| Copy (ko/en) | Subtitle, placeholder, labels | `components/home/home-copy.ts` |

**Theme (`lib/day-night.ts`, `components/theme-provider.tsx`)**: one pre-paint path. A single inline script in `<head>` (`THEME_INIT_SCRIPT`) sets the `light`/`dark` class on `<html>` before first paint: a stored `light`/`dark` wins; a legacy stored `system` (old next-themes value) follows `prefers-color-scheme` (and live changes of it); anything else, including unreadable storage, falls back to the local hour (06:00-17:59 light, 18:00-05:59 dark). The hour default is never written to storage, and the toggle always writes an explicit `light`/`dark`. `node --experimental-strip-types scripts/test-theme-init.mjs` (run by `check:i18n`) executes the real init script against these cases. The sun/moon toggle saves the choice and the artwork swaps immediately. `next-themes` was removed so no second initializer can flip the class after paint. Visitors previously on the old fixed-dark default who never toggled will see day pastel during the day.

- Language switching (KOR/ENG) reuses `LanguageProvider`; add new strings to both `ko` and `en`.
- Mobile menu (`components/ui/mobile-nav.tsx`) keeps focus move-in, Tab trap, Escape, focus restore, and closes plus releases the body scroll lock at md+.
- Do not add unpublished figures, sample-level data, or unpublished numbers (provisional filing item 1047 gate). Sky stars and constellations are decoration only.
- Routes `/papers`, `/datasets`, `/blog`, `/invest`, `/about`, `/bio` are unchanged.

## Dashboard governance
- User-facing dashboard access must default to `SHawn-WEB` route `/dashboard`.
- `SHawn-dashboard` repo is the prototype/incubation source for dashboard-specific experiments.
- Validated dashboard behavior is promoted from `SHawn-dashboard` into this repo.
- Standalone local Vite dashboard runs are for local experiment/validation only, not the default long-term operating surface.

## 🚀 Development
```bash
# 의존성 설치 및 로컬 서버 실행
npm install
npm run dev
```

## Public release hygiene
```bash
npm run check:public-safety
npm run lint
npm run build
```

See:
- `docs/PUBLIC_RELEASE_CHECKLIST.md`
- `SECURITY.md`
- `CITATION.cff`

## 🔎 Paper search regression smoke test
```bash
# 로컬/배포 서버가 떠 있어야 합니다. 기본 URL은 http://localhost:3000
npm run test:search:regression

# 다른 서버를 검사할 때
SEARCH_BASE_URL=https://phdshawn.com npm run test:search:regression
```

- 고정 fixture: `fixtures/search-regression.json`
- 리포트: `fixtures/search-regression-report.json`
- 커버 범위: plain topic keyword, Builder auto-AND, author+topic query
- 목적: 검색 ranking 수정 후 무관 논문이 top 결과로 튀는 regression을 배포 전 차단

## 🚢 Production Deploy (GitHub Actions)
- `main` 브랜치 push 시 프로덕션 배포 워크플로가 실행됩니다: `.github/workflows/deploy-production.yml`
- Build gate는 Vercel secret 없이도 통과할 수 있지만, 실제 public site 반영은 아래 저장소 secret이 모두 있어야 실행됩니다.
  - `VERCEL_TOKEN`
  - `VERCEL_ORG_ID`
  - `VERCEL_PROJECT_ID`
  - `PRODUCTION_URL` (선택, 예: `https://phdshawn.com`)
- secret이 없으면 deploy job은 실패 대신 `Production deploy skipped` summary를 남기고 종료합니다. 이 상태에서는 GitHub의 코드만 최신이고 웹은 바뀌지 않습니다.
- secret 등록 후 GitHub Actions에서 **Deploy Production → Run workflow**로 수동 재실행하거나 `main`에 새 commit을 push합니다.
- 배포 후 스모크 테스트 경로:
  - `/invest`
  - `/invest/reports`
  - `/invest/archive`
  - `/invest/dashboard`

## 📜 Governance
- **Sovereign Alpha**: 네온 하이라이트와 다크 프리미엄 디자인 원칙 고수.
- 상세 프로토콜은 `GOVERNANCE.md`를 참조하십시오.

---
*Maintained by SHawn-Bot Creative Engine*
