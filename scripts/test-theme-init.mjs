#!/usr/bin/env node
// Tests the single pre-paint theme initialization (lib/day-night.ts THEME_INIT_SCRIPT) by executing the real
// script string in a sandbox with stubbed storage / matchMedia / clock / <html>, and checks it agrees with
// resolveTheme(). Run with: node --experimental-strip-types scripts/test-theme-init.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { THEME_INIT_SCRIPT, resolveTheme, parseStoredTheme } from '../lib/day-night.ts';

function run({ storage, systemDark, hour }) {
  const classes = new Set(['scroll-smooth']);
  const root = {
    classList: {
      add: (c) => classes.add(c),
      remove: (...cs) => cs.forEach((c) => classes.delete(c)),
      contains: (c) => classes.has(c),
    },
    style: {},
  };
  const FakeDate = class extends Date {
    constructor(...a) {
      if (a.length) super(...a);
      else super(2026, 11, 18, hour, 30);
    }
  };
  const sandbox = {
    Date: FakeDate,
    document: { documentElement: root },
    window: {},
  };
  sandbox.localStorage =
    storage === 'throws'
      ? { getItem: () => { throw new Error('SecurityError'); } }
      : { getItem: (k) => (k === 'theme' && storage !== undefined ? storage : null) };
  sandbox.window.matchMedia =
    systemDark === 'unavailable'
      ? () => { throw new Error('no matchMedia'); }
      : (q) => ({ matches: systemDark === true && q === '(prefers-color-scheme: dark)' });
  vm.runInNewContext(THEME_INIT_SCRIPT, sandbox);
  const applied = classes.has('dark') ? 'dark' : classes.has('light') ? 'light' : null;
  assert.ok(applied !== null, 'a theme class must always be applied');
  assert.ok(!(classes.has('dark') && classes.has('light')), 'exactly one theme class');
  assert.ok(classes.has('scroll-smooth'), 'unrelated html classes are preserved');
  assert.equal(root.style.colorScheme, applied, 'color-scheme follows the class');
  return applied;
}

function check(label, input, expected) {
  const got = run(input);
  assert.equal(got, expected, `${label}: expected ${expected}, got ${got}`);
  // The script and the typed resolver must agree.
  const stored = input.storage === 'throws' ? null : parseStoredTheme(input.storage ?? null);
  const sys = input.systemDark === 'unavailable' ? null : input.systemDark === true;
  assert.equal(resolveTheme(stored, sys, input.hour), expected, `${label}: resolveTheme() disagrees with the script`);
}

// 1. storage throws -> clock fallback still applies (the reviewed bug)
check('storage throws @10:00', { storage: 'throws', hour: 10 }, 'light');
check('storage throws @22:00', { storage: 'throws', hour: 22 }, 'dark');
check('storage throws @05:00', { storage: 'throws', hour: 5 }, 'dark');

// 2. legacy "system" follows the media query, not the clock
check('system+dark @10:00', { storage: 'system', systemDark: true, hour: 10 }, 'dark');
check('system+light @22:00', { storage: 'system', systemDark: false, hour: 22 }, 'light');
check('system, matchMedia unavailable @10:00 -> clock', { storage: 'system', systemDark: 'unavailable', hour: 10 }, 'light');
check('system, matchMedia unavailable @22:00 -> clock', { storage: 'system', systemDark: 'unavailable', hour: 22 }, 'dark');
check('system + storage-ok but matchMedia throws, night', { storage: 'system', systemDark: 'unavailable', hour: 3 }, 'dark');

// 3. explicit stored choice wins over system and clock
check('stored light @22:00', { storage: 'light', systemDark: true, hour: 22 }, 'light');
check('stored dark @10:00', { storage: 'dark', systemDark: false, hour: 10 }, 'dark');

// 4. nothing stored (or an unknown value) -> clock, with exact edges
check('empty @10:00', { hour: 10 }, 'light');
check('empty @22:00', { hour: 22 }, 'dark');
check('empty ignores system pref @10:00', { systemDark: true, hour: 10 }, 'light');
check('bogus value @10:00', { storage: 'bogus', hour: 10 }, 'light');
check('bogus value @22:00', { storage: 'bogus', hour: 22 }, 'dark');
for (const [h, want] of [[5, 'dark'], [6, 'light'], [17, 'light'], [18, 'dark']]) check(`edge ${h}:xx`, { hour: h }, want);

// 5. provider mirrors the same robustness and exposes resolvedTheme / system listener
const provider = fs.readFileSync('components/theme-provider.tsx', 'utf8');
assert.match(provider, /try\s*\{\s*return parseStoredTheme\(localStorage\.getItem/, 'provider storage read must be wrapped in try/catch');
assert.match(provider, /resolveTheme\(stored, systemPrefersDark\(\), new Date\(\)\.getHours\(\)\)/, 'provider must resolve via the shared resolver');
assert.match(provider, /resolvedTheme/, 'provider must expose resolvedTheme');
assert.match(provider, /addEventListener\("change", onSystemChange\)/, 'provider must listen for system preference changes');
assert.match(provider, /localStorage\.setItem\(THEME_STORAGE_KEY, next\)/, 'manual toggle writes an explicit light/dark value');
assert.doesNotMatch(provider, /setItem\(THEME_STORAGE_KEY, "system"\)/, 'toggle must never write "system"');

// 6. single pre-paint path in <head>
const layout = fs.readFileSync('app/layout.tsx', 'utf8');
assert.equal((layout.match(/<script\b[^>]*THEME_INIT_SCRIPT|THEME_INIT_SCRIPT\s*\}\}/g) || []).length, 1, 'exactly one theme init script');

console.log('theme init tests passed');
