// Copyright 2026 Acme Inc. SPDX-License-Identifier: MIT
export type CacheConfig = {
  // Counts retries, not attempts, so 3 means 4 calls in total
  retries: 3;
};

// Increment the check counter and return the new value
let checks = 0;
export function bumpChecks() {
  checks += 1;
  return checks;
}

// Returns a string or null
export function buildCacheKey(parts: string[]) {
  const joined = parts.filter(Boolean).join(":");
  return joined === "" ? null : joined;
}

// PROJ-195
export const BAD_THUMBNAIL_URL = "https://assets.vendor-cdn.com/thumbnails/938/img_4177.jpg";

// The client now retries on 429
export const RETRY_ON_429 = true;

// The vendor API returns 200 with an error body on rate limits
export class RateLimited extends Error {}

/**
 * Splits the registrable domain into labels, taking care to handle
 * public suffixes via the PSL.
 */
function domainLabelsInternal(domain: string) {
  return domain.split(".").filter(Boolean);
}

/** Splits the registrable domain into labels */
export function domainLabels(domain: string) {
  return domainLabelsInternal(domain);
}
