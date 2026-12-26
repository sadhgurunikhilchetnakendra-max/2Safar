const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return inrFormatter.format(Math.round(safe));
}

export function formatSignedINR(value: number): string {
  const rounded = Math.round(value);
  if (rounded === 0) return formatINR(0);
  return `${rounded > 0 ? '+' : '−'}${formatINR(Math.abs(rounded))}`;
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(minutes) ? minutes : 0));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours} hr${hours === 1 ? '' : 's'}`;
  return `${hours} hr${hours === 1 ? '' : 's'} ${mins} min`;
}

export function formatDurationRange(minMinutes: number, maxMinutes: number): string {
  const low = Math.max(0, Math.round(minMinutes));
  const high = Math.max(low, Math.round(maxMinutes));
  if (high - low <= 5) return formatDuration(low);
  return `${formatDuration(low)} – ${formatDuration(high)}`;
}

export function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'source';
  }
}

export function todayISO(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
