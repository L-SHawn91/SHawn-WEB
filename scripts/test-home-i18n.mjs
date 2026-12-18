#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';

const pagePath = 'app/page.tsx';
const clientPath = 'components/home/home-page-client.tsx';
const copyPath = 'components/home/home-copy.ts';
const navPath = 'lib/site-nav.ts';
const translationsPath = 'lib/translations.ts';
const headerPath = 'components/ui/header.tsx';
const mobileNavPath = 'components/ui/mobile-nav.tsx';
const languageTogglePath = 'components/ui/language-toggle.tsx';

for (const file of [pagePath, clientPath, copyPath, navPath, translationsPath, headerPath, mobileNavPath, languageTogglePath]) {
  assert.ok(fs.existsSync(file), `${file} should exist`);
}

const page = fs.readFileSync(pagePath, 'utf8');
const client = fs.readFileSync(clientPath, 'utf8');
const copy = fs.readFileSync(copyPath, 'utf8');
const nav = fs.readFileSync(navPath, 'utf8');
const translations = fs.readFileSync(translationsPath, 'utf8');
const header = fs.readFileSync(headerPath, 'utf8');
const mobileNav = fs.readFileSync(mobileNavPath, 'utf8');
const languageToggle = fs.readFileSync(languageTogglePath, 'utf8');

assert.match(page, /<HomePageClient\s*\/>/, 'home page should delegate rendering to client i18n component');
assert.doesNotMatch(page, /i18n-exempt/, 'home page should not be exempt after language switching is wired');
assert.match(client, /^"use client";/, 'home client must be a client component');
assert.match(client, /useLanguage\(\)/, 'home client should consume LanguageProvider');
assert.match(client, /homeCopy\[language\]/, 'home client should select copy by active language');
assert.match(copy, /Search papers, topics, authors/, 'English search placeholder should be present');
assert.match(copy, /논문·주제·저자를 검색하세요/, 'Korean search placeholder should be present');
// Main page = Google-style centerpiece: wordmark + one search box + shortcuts + day/night sky.
assert.match(client, /\/papers\?\$\{params\.toString\(\)\}/, 'home search should reuse the existing /papers search');
assert.equal((client.match(/<form\b/g) || []).length, 1, 'home should contain exactly one search form');
assert.equal((client.match(/<section\b/g) || []).length, 0, 'home should not contain content sections');
assert.doesNotMatch(client, /recentPosts|Asset Signals|EndoAxis|PanOrgan|Pan-Cancer/, 'home should not embed blog/market/atlas widgets');
assert.match(client, /<SkyBackground \/>/, 'home should render the day/night sky');
assert.match(client, /HelixEmblem/, 'home should render the emblem');
assert.match(copy, /Dr\. Soohyung Lee · Epigenetics & Computational Biology/, 'English subtitle should be present');
assert.match(copy, /이수형 박사 · 후성유전학 · 전산생물학/, 'Korean subtitle should be present');
for (const href of ['/papers', '/datasets', '/blog', '/invest', '/bio', '/about']) {
  assert.ok(nav.includes(`"${href}"`), `header nav should keep ${href}`);
  assert.ok(client.includes(`"${href}"`), `home shortcuts should include ${href}`);
}
// Generative 2D sky (Canvas 2D only): day pastel / night constellation, seeded, DPR cap, 30fps, pause when hidden, reduced motion.
const sky = fs.readFileSync('components/home/sky-background.tsx', 'utf8');
const gen = fs.readFileSync('components/home/generative-sky.tsx', 'utf8');
assert.match(sky, /<GenerativeSky \/>/, 'sky background should mount the generative canvas');
assert.match(sky, /dark:hidden/, 'day base layer should be light-theme only');
assert.match(sky, /hidden dark:block/, 'night base layer should be dark-theme only');
assert.match(gen, /getContext\("2d"/, 'sky must use Canvas 2D');
assert.doesNotMatch(gen + fs.readFileSync('lib/gen2d/night.ts', 'utf8') + fs.readFileSync('lib/gen2d/day.ts', 'utf8'), /webgl|three|getContext\("webgl/i, 'sky must stay 2D (no WebGL/three.js)');
assert.match(gen, /Math\.min\(window\.devicePixelRatio \|\| 1, m === "night" \? 2 : 1\)/, 'device pixel ratio must be capped (2)');
assert.match(gen, /1000 \/ 30/, 'frame rate should be throttled to ~30 fps');
assert.match(gen, /visibilitychange/, 'animation should pause when the tab is hidden');
assert.match(gen, /prefers-reduced-motion: reduce/, 'reduced motion should render a static frame');
assert.match(gen, /root\.classList\.contains\("dark"\)/, 'artwork should follow the dark class (theme toggle)');
assert.match(gen, /hashString\(`\$\{localDayKey\(\)\}/, 'composition should be seeded per day');
// Single pre-paint theme initialization path (no second script, no next-themes).
const layout = fs.readFileSync('app/layout.tsx', 'utf8');
assert.doesNotMatch(layout + fs.readFileSync('components/theme-provider.tsx', 'utf8') + fs.readFileSync('components/ui/mode-toggle.tsx', 'utf8'), /next-themes/, 'theme must use the single in-repo path');
assert.equal((layout.match(/THEME_INIT_SCRIPT/g) || []).length, 2, 'layout should import and render THEME_INIT_SCRIPT exactly once');
assert.match(layout, /<head>[\s\S]*THEME_INIT_SCRIPT[\s\S]*<\/head>/, 'theme init script should live in <head>');
// Footer hidden on / only; default hours 06/18.
assert.match(fs.readFileSync('components/ui/footer.tsx', 'utf8'), /pathname === "\/"\) return null/, 'footer should be hidden on / only');
assert.match(fs.readFileSync('lib/day-night.ts', 'utf8'), /DAY_START_HOUR = 6[\s\S]*NIGHT_START_HOUR = 18/, 'day/night default hours should be 06/18');
// Public-safety: no unpublished-data markers in homepage copy.
assert.doesNotMatch(copy, /\bp\s*[<=]\s*0?\.\d|\bFDR\b|\bn\s*=\s*\d|\b269\b|TCGA|CPTAC|\bbeta\b|impact factor/i, 'home copy must not contain research numbers or unpublished-data markers');
assert.match(translations, /home:\s*"홈"/, 'Korean nav.home translation should exist');
assert.match(translations, /home:\s*"Home"/, 'English nav.home translation should exist');
assert.match(header, /t\.nav\[item\.key\]/, 'desktop header should use translated nav labels');
assert.match(nav, /key: "home"/, 'primary nav should include Home');
assert.match(mobileNav, /t\.nav\[menu\.key\]/, 'mobile nav should use translated nav labels');
assert.match(languageToggle, /KO/, 'language toggle should visibly expose KO state');
assert.match(languageToggle, /EN/, 'language toggle should visibly expose EN state');

console.log('home i18n tests passed');
