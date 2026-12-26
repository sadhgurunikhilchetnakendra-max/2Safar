import type { DayPlan, DayStop, TripPlan } from '../types.js';

export interface CustomChecklistItem {
  id: string;
  groupTitle: string;
  text: string;
}

export interface ChecklistState {
  checked: string[];
  customItems: CustomChecklistItem[];
}

export interface ItineraryState {
  order: { day: number; stops: (DayStop & { id: string })[] }[];
  visitedIds: string[];
}

export interface SplitMember {
  id: string;
  name: string;
  skipStay: boolean;
  skipTransport: boolean;
  paidAdvance: number;
}

export interface SplitState {
  kidsCount: number;
  members: SplitMember[];
}

export function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJsonStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function buildInitialItineraryState(plan: TripPlan): ItineraryState {
  return {
    order: plan.itinerary.map((day: DayPlan) => ({
      day: day.day,
      stops: day.stops.map((stop, idx) => ({
        ...stop,
        id: `d${day.day}-s${idx}`,
      })),
    })),
    visitedIds: [],
  };
}

export function buildDefaultMembers(count: number, defaultPrefix: string): SplitMember[] {
  const safeCount = Math.max(1, Math.min(30, count));
  return Array.from({ length: safeCount }, (_, i) => ({
    id: `m-${i + 1}`,
    name: `${defaultPrefix} ${i + 1}`,
    skipStay: false,
    skipTransport: false,
    paidAdvance: 0,
  }));
}

export function checklistItemKey(groupTitle: string, text: string): string {
  return `${groupTitle}::${text}`;
}
