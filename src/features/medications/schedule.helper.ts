export function computeScheduleTimes(firstTime: string, everyHours: number): string[] {
  if (everyHours <= 0 || everyHours > 24 || 24 % everyHours !== 0) {
    return [];
  }
  const [hStr, mStr] = firstTime.split(':');
  const startHour = Number(hStr);
  const minute = Number(mStr);
  if (Number.isNaN(startHour) || Number.isNaN(minute)) return [];

  const count = 24 / everyHours;
  const times: string[] = [];
  for (let i = 0; i < count; i++) {
    const h = (startHour + i * everyHours) % 24;
    times.push(`${String(h).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
  }
  return times;
}
