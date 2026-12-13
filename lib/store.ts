import type { Release } from "./types";
import { seedReleases } from "./seed";

const STORAGE_KEY = "shipgate-releases-v1";

export function loadReleases(): Release[] {
  if (typeof window === "undefined") return seedReleases();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedReleases();
    const parsed = JSON.parse(raw) as Release[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : seedReleases();
  } catch {
    return seedReleases();
  }
}

export function saveReleases(releases: Release[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(releases));
}

export function resetReleases(): Release[] {
  const fresh = seedReleases();
  saveReleases(fresh);
  return fresh;
}
