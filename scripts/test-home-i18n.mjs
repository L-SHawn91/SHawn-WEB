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
// Main page is one search box: reuses the existing /papers search, no extra sections/widgets.
assert.match(client, /\/papers\?\$\{params\.toString\(\)\}/, 'home search should reuse the existing /papers search');
assert.equal((client.match(/<form\b/g) || []).length, 1, 'home should contain exactly one search form');
assert.equal((client.match(/<section\b/g) || []).length, 0, 'home should not contain content sections');
assert.doesNotMatch(client, /recentPosts|Asset Signals|EndoAxis|PanOrgan|Pan-Cancer/, 'home should not embed blog/market/atlas widgets');
for (const href of ['/papers', '/datasets', '/blog', '/invest', '/bio', '/about']) {
  assert.ok(nav.includes(`"${href}"`), `header nav should keep ${href}`);
}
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
