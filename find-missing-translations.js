const fs = require('fs');

// Read both translation files
const enTranslations = JSON.parse(fs.readFileSync('./src/i18n/locales/en.json', 'utf8'));
const arTranslations = JSON.parse(fs.readFileSync('./src/i18n/locales/ar.json', 'utf8'));

// Find missing keys in Arabic
const missingInArabic = [];
const englishKeys = Object.keys(enTranslations);
const arabicKeys = Object.keys(arTranslations);

console.log(`English keys: ${englishKeys.length}`);
console.log(`Arabic keys: ${arabicKeys.length}`);

// Find keys that exist in English but not in Arabic
for (const key of englishKeys) {
  if (!arabicKeys.includes(key)) {
    missingInArabic.push(key);
  }
}

// Find keys that exist in Arabic but not in English (should be removed)
const extraInArabic = [];
for (const key of arabicKeys) {
  if (!englishKeys.includes(key)) {
    extraInArabic.push(key);
  }
}

console.log('\n=== MISSING IN ARABIC ===');
console.log(`Missing keys: ${missingInArabic.length}`);
missingInArabic.forEach(key => {
  console.log(`"${key}": "[AR] ${enTranslations[key]}"`);
});

console.log('\n=== EXTRA IN ARABIC (should be removed) ===');
console.log(`Extra keys: ${extraInArabic.length}`);
extraInArabic.forEach(key => {
  console.log(`"${key}": "${arTranslations[key]}"`);
});

// Find keys that have placeholder translations
const placeholderTranslations = [];
for (const key of arabicKeys) {
  if (englishKeys.includes(key) && arTranslations[key].startsWith('[AR]')) {
    placeholderTranslations.push(key);
  }
}

console.log('\n=== PLACEHOLDER TRANSLATIONS ===');
console.log(`Placeholder keys: ${placeholderTranslations.length}`);
placeholderTranslations.forEach(key => {
  console.log(`"${key}": "${arTranslations[key]}"`);
});