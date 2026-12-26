const HEALTH = /cure|disease|therap|medbed|regenerat|rejuven|cancer|telomer|treatment|healing/i;
const ENERGY = /overunity|free energy|fuel-free|vacuum[- ](energy|potential)|anenergy|MEG\b|open-system/i;

// Listing-level claims a regulator, payment provider or ad platform is likely to object to.
export function claimWarnings(item) {
  const text = [item.title, item.short_description, item.description, item.overview].filter(Boolean).join(' ');
  return [
    HEALTH.test(text) && 'Health or treatment claim in the listing',
    ENERGY.test(text) && 'Energy-output claim in the listing',
  ].filter(Boolean);
}

export const statusOf = (item) => item.review_status || 'pending';

export function expectedNumbers(type, item) {
  return type === 'course' ? (item.modules || []).map((m) => m.number) : [1];
}

export function missingNumbers(type, item, lessons) {
  const done = new Set(lessons.map((l) => l.number));
  return expectedNumbers(type, item).filter((n) => !done.has(n));
}