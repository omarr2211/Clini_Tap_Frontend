/**
 * Script to regenerate Arabic translations from the English source file.
 * Usage: node fillMissingTranslations.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pkg from '@vitalets/google-translate-api';

const translate = typeof pkg === 'function' ? pkg : pkg.translate.bind(pkg);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TECHNICAL_VALUE_PATTERNS = [
  /https?:\/\//i,
  /^\/?[A-Za-z0-9_.-]+\/[A-Za-z0-9/._-]*$/,
  /^[@#]/,
  /^[A-Za-z0-9_.-]*\.(js|ts|jsx|tsx|json|css|scss|less|png|jpg|jpeg|svg|gif)$/i,
  /^[A-Za-z0-9_-]+@[A-Za-z0-9_.-]+$/,
];

const publicLocalesDir = path.join(__dirname, 'public', 'locales');
const srcLocalesDir = path.join(__dirname, 'src', 'i18n', 'locales');

const usePublicStructure =
  fs.existsSync(publicLocalesDir) && fs.existsSync(path.join(publicLocalesDir, 'en', 'translation.json'));

const baseLocalesDir = usePublicStructure ? publicLocalesDir : srcLocalesDir;
const enFilePath = usePublicStructure
  ? path.join(baseLocalesDir, 'en', 'translation.json')
  : path.join(baseLocalesDir, 'en.json');
const arFilePath = usePublicStructure
  ? path.join(baseLocalesDir, 'ar', 'translation.json')
  : path.join(baseLocalesDir, 'ar.json');

function ensureFile(pathName, label) {
  if (!fs.existsSync(pathName)) {
    throw new Error(`${label} file not found at ${pathName}`);
  }
}

function readJson(pathName) {
  return JSON.parse(fs.readFileSync(pathName, 'utf-8'));
}

function sortObjectDeep(value) {
  if (Array.isArray(value)) {
    return value.map(sortObjectDeep);
  }
  if (value && typeof value === 'object') {
    const sorted = {};
    for (const key of Object.keys(value).sort((a, b) => a.localeCompare(b))) {
      sorted[key] = sortObjectDeep(value[key]);
    }
    return sorted;
  }
  return value;
}

function writeJson(pathName, data) {
  const sorted = sortObjectDeep(data);
  fs.writeFileSync(pathName, JSON.stringify(sorted, null, 2) + '\n', 'utf-8');
}

function collectStringEntries(obj, prefix = []) {
  const entries = [];
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    for (const key of Object.keys(obj)) {
      entries.push(...collectStringEntries(obj[key], prefix.concat(key)));
    }
    return entries;
  }
  if (typeof obj === 'string') {
    entries.push({ path: prefix, value: obj });
  }
  return entries;
}

function normalizeText(text) {
  if (typeof text !== 'string') return text;
  return text.replace(/^\[(EN|AR|DEFAULT|US)\]\s*/i, '').trim();
}

function shouldSkipTranslation(text) {
  if (!text) return true;
  if (/^\s*$/.test(text)) return true;
  return TECHNICAL_VALUE_PATTERNS.some((pattern) => pattern.test(text));
}

function needsHumanization(original, normalized) {
  if (original !== normalized) return true;
  if (!normalized) return false;
  if (shouldSkipTranslation(normalized)) return false;
  if (/\s/.test(normalized)) return false;
  if (/[A-Z]/.test(normalized.slice(1))) return true;
  if (/[_-]/.test(normalized)) return true;
  if (normalized === normalized.toLowerCase() && normalized.length > 1) return true;
  return false;
}

function humanizeText(normalized, original) {
  if (!normalized) return normalized;
  if (!needsHumanization(original, normalized)) return normalized;

  let text = normalized
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!text) return normalized;

  return text
    .split(' ')
    .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(' ');
}

function setDeep(obj, pathArr, value) {
  let current = obj;
  for (let idx = 0; idx < pathArr.length - 1; idx++) {
    const key = pathArr[idx];
    if (!current[key] || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key];
  }
  current[pathArr[pathArr.length - 1]] = value;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function translateWithRetry(text, { attempts = 5, initialDelay = 500 } = {}) {
  let attempt = 0;
  let waitMs = initialDelay;

  while (attempt < attempts) {
    attempt += 1;
    try {
      const response = await translate(text, { to: 'ar' });
      const translated = response?.text?.trim();
      if (translated) return translated;
      return text;
    } catch (error) {
      const message = error?.message || '';
      const rateLimited = /Too Many Requests/i.test(message);
      if (!rateLimited || attempt === attempts) {
        console.error(`Failed to translate "${text}": ${message}`);
        return text;
      }
      await delay(waitMs);
      waitMs *= 2;
    }
  }
  return text;
}

async function translateValues(entries) {
  const cache = new Map();
  const translated = new Map();

  for (const entry of entries) {
    const joined = entry.path.join('.');
    const { normalized, humanized, skip } = entry;

    if (skip) {
      translated.set(joined, humanized);
      continue;
    }

    if (!cache.has(humanized)) {
      const translatedValue = await translateWithRetry(humanized);
      cache.set(humanized, translatedValue);
      await delay(400);
    }

    translated.set(joined, cache.get(humanized) ?? humanized);
  }

  return translated;
}

async function main() {
  ensureFile(enFilePath, 'English');
  ensureFile(arFilePath, 'Arabic');

  console.log(`Base locales directory: ${baseLocalesDir}`);
  console.log(`English file: ${enFilePath}`);
  console.log(`Arabic file: ${arFilePath}`);

  const enData = readJson(enFilePath);
  const entries = collectStringEntries(enData);
  const preparedEntries = entries.map((entry) => {
    const normalized = normalizeText(entry.value);
    const skip = shouldSkipTranslation(normalized);
    const humanized = skip ? normalized : humanizeText(normalized, entry.value);
    return { ...entry, normalized, humanized, skip };
  });

  const translatedEntries = await translateValues(preparedEntries);

  const newArData = {};
  const newEnData = {};

  for (const entry of preparedEntries) {
    const key = entry.path.join('.');
    const translatedValue = translatedEntries.get(key);
    setDeep(newArData, entry.path, translatedValue);
    const englishValue =
      entry.skip && entry.normalized === entry.value ? entry.value : entry.humanized || entry.normalized;
    setDeep(newEnData, entry.path, englishValue);
  }

  writeJson(enFilePath, newEnData);
  writeJson(arFilePath, newArData);
  console.log(`Updated English and Arabic translations. Total strings: ${entries.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
