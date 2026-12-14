/**
 * Meta matches a visitor by comparing the SHA-256 of what we send with the hash
 * of what it already holds, so a value only matches when it is written exactly
 * the way Meta writes it. These put values into that form before hashing.
 * Pure functions, so they can be tested without a server.
 */

/**
 * A phone number as Meta hashes it: digits only, country code first, no leading
 * zero. This shop sells in Bangladesh, where customers type `01712345678`;
 * Meta's copy is `8801712345678`, so the typed form never matched anyone.
 */
export const normalizePhone = (value: string) => {
  const digits = value.replace(/\D/g, "");

  if (digits.startsWith("00880")) return digits.slice(2);
  if (digits.startsWith("880") && digits.length === 13) return digits;
  if (digits.startsWith("0") && digits.length === 11) {
    return `880${digits.slice(1)}`;
  }
  if (digits.length === 10 && digits.startsWith("1")) return `880${digits}`;
  return digits;
};

/** Spaces and punctuation out, so "Cox's Bazar" is `coxsbazar` as Meta has it. */
const squash = (value: string) =>
  value.toLowerCase().replace(/[\s.,'’"\-_/()]+/g, "");

/** City: lowercase, no spaces or punctuation. */
export const normalizeCity = squash;

/** Postal code: lowercase, no spaces or dashes. */
export const normalizePostalCode = squash;

/**
 * State or region: the geo lookup answers "Dhaka Division", Meta holds
 * "dhaka" — so the administrative word is dropped before squashing.
 */
export const normalizeRegion = (value: string) =>
  squash(value.replace(/\b(division|district|province)\b/gi, ""));
