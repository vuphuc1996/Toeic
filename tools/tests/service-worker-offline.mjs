import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const baseUrl = process.env.TOEIC_BASE_URL || 'http://127.0.0.1:4173';
const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const serviceWorkerSource = await readFile(path.join(repositoryRoot, 'sw.js'), 'utf8');
const versionMatch = serviceWorkerSource.match(/^const VERSION = '([^']+)';$/m);
const cacheRevisionMatch = serviceWorkerSource.match(/^const UI_CACHE_REVISION = '([^']+)';$/m);
assert.ok(versionMatch, 'Service Worker declares one application version');
assert.ok(cacheRevisionMatch, 'Service Worker declares one UI cache revision');
const cacheName = `toeic-vocab-github-only-v${versionMatch[1]}-${cacheRevisionMatch[1]}`;
const requiredCacheEntries = [
  './index.html',
  './assets/js/app.js?__release=2.96.6',
  './assets/js/vocabulary-cefr.js?__release=2.96.6',
  './assets/js/flashcard-session-plan.js?__release=2.96.6',
  './data/vocabulary/A.json'
];
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', error => pageErrors.push(error.message));

try {
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(
    () => {
      const total = document.querySelector('#totalDataFooter')?.textContent.trim() || '';
      const resultCount = document.querySelector('#resultCount')?.textContent.trim() || '';
      return (total.includes('1.573') || total.includes('1,573')) && resultCount.length > 0 && Boolean(document.querySelector('#dictionarySearch'));
    },
    null,
    { timeout: 60000 }
  ).catch(async error => {
    const state = await page.evaluate(() => ({
      total: document.querySelector('#totalDataFooter')?.textContent.trim() || '',
      resultCount: document.querySelector('#resultCount')?.textContent.trim() || '',
      bodyText: document.body.innerText.slice(0, 500)
    }));
    throw new Error('Application did not render the full vocabulary inventory: ' + error.message + ' · ' + JSON.stringify(state) + ' · pageErrors=' + pageErrors.join(' | '));
  });
  await page.waitForFunction(async () => {
    if (!('serviceWorker' in navigator)) return false;
    const registrations = await navigator.serviceWorker.getRegistrations();
    return registrations.some(registration => registration.active);
  }, { timeout: 60000 });

  // Reload after first activation so the page is definitely controlled by the new worker.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller), { timeout: 30000 });
  await page.waitForFunction(
    () => {
      const total = document.querySelector('#totalDataFooter')?.textContent.trim() || '';
      const resultCount = document.querySelector('#resultCount')?.textContent.trim() || '';
      return (total.includes('1.573') || total.includes('1,573')) && resultCount.length > 0;
    },
    null,
    { timeout: 60000 }
  );

  const cacheSnapshot = await page.evaluate(async ({ name, entries }) => {
    const names = await caches.keys();
    const cache = await caches.open(name);
    const matches = await Promise.all(entries.map(async entry => {
      const url = new URL(entry, location.href);
      return { entry, cached: Boolean(await cache.match(url)) };
    }));
    return {
      controller: Boolean(navigator.serviceWorker.controller),
      cachePresent: names.includes(name),
      matches,
      total: document.querySelector('#totalDataFooter')?.textContent.trim() || ''
    };
  }, { name: cacheName, entries: requiredCacheEntries });

  assert.equal(cacheSnapshot.controller, true, 'the page is controlled by the active TOEIC Service Worker');
  assert.equal(cacheSnapshot.cachePresent, true, 'the versioned TOEIC cache exists');
  assert.ok(cacheSnapshot.matches.every(item => item.cached), 'the index, runtime modules and vocabulary shard are precached: ' + JSON.stringify(cacheSnapshot.matches));

  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(
    () => {
      const total = document.querySelector('#totalDataFooter')?.textContent.trim() || '';
      const resultCount = document.querySelector('#resultCount')?.textContent.trim() || '';
      return (total.includes('1.573') || total.includes('1,573')) && resultCount.length > 0 && Boolean(document.querySelector('#dictionarySearch'));
    },
    null,
    { timeout: 60000 }
  ).catch(async error => {
    const state = await page.evaluate(() => ({
      total: document.querySelector('#totalDataFooter')?.textContent.trim() || '',
      resultCount: document.querySelector('#resultCount')?.textContent.trim() || '',
      bodyText: document.body.innerText.slice(0, 500)
    }));
    throw new Error('Application did not render the full vocabulary inventory: ' + error.message + ' · ' + JSON.stringify(state) + ' · pageErrors=' + pageErrors.join(' | '));
  });
  const offlineState = await page.evaluate(() => ({
    controller: Boolean(navigator.serviceWorker.controller),
    total: document.querySelector('#totalDataFooter')?.textContent.trim() || '',
    dictionaryReady: Boolean(document.querySelector('#dictionarySearch')),
    resultCount: document.querySelector('#resultCount')?.textContent.trim() || ''
  }));
  assert.equal(offlineState.controller, true, 'the active Service Worker continues to control the offline page');
  assert.ok(offlineState.total.includes('1.573') || offlineState.total.includes('1,573'), 'the cached vocabulary total is rendered offline: ' + JSON.stringify(offlineState));
  assert.equal(offlineState.dictionaryReady, true, 'the dictionary search remains available offline');
  assert.ok(pageErrors.length === 0, 'offline reload has no uncaught browser errors: ' + pageErrors.join(' | '));

  console.log(JSON.stringify({
    status: 'PASS',
    cacheName,
    controlled: cacheSnapshot.controller,
    cacheEntries: cacheSnapshot.matches,
    offlineState,
    pageErrors
  }, null, 2));
} finally {
  await context.close();
  await browser.close();
}
