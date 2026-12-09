export function formatClockTime(ts: number = Date.now()): string {
  try {
    return new Date(ts).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
}

export function isSameDay(tsA: number, tsB: number): boolean {
  const a = new Date(tsA);
  const b = new Date(tsB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatDayHeader(ts: number): string {
  const now = Date.now();
  if (isSameDay(ts, now)) {
    return `Hari Ini · ${formatClockTime(ts)}`;
  }
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (isSameDay(ts, yesterday.getTime())) {
    return `Kemarin · ${formatClockTime(ts)}`;
  }
  try {
    const dateLabel = new Date(ts).toLocaleDateString('id-ID', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    return `${dateLabel} · ${formatClockTime(ts)}`;
  } catch {
    return formatClockTime(ts);
  }
}

export function shouldShowTimeSeparator(prevTs: number | undefined, currTs: number): boolean {
  if (!prevTs) return true;
  if (!isSameDay(prevTs, currTs)) return true;
  // Show a crisp Apple Messages time cluster divider if gap >= 30 minutes
  return currTs - prevTs >= 30 * 60 * 1000;
}

export function formatLastSeen(ts?: number): string {
  if (!ts) return 'Offline';
  const diffMs = Date.now() - ts;
  if (diffMs < 60_000) return 'baru saja';
  if (diffMs < 3_600_000) {
    const mins = Math.floor(diffMs / 60_000);
    return `${mins} menit lalu`;
  }
  if (isSameDay(ts, Date.now())) {
    return `Hari ini ${formatClockTime(ts)}`;
  }
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (isSameDay(ts, yesterday.getTime())) {
    return `Kemarin ${formatClockTime(ts)}`;
  }
  try {
    const datePart = new Date(ts).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
    });
    return `${datePart} ${formatClockTime(ts)}`;
  } catch {
    return formatClockTime(ts);
  }
}
