// Todas las fechas se muestran en horario de Argentina (UTC-3)
// independientemente del timezone del dispositivo o del servidor.

const AR = 'America/Argentina/Buenos_Aires';

// "YYYY-MM-DD" en horario Argentina a partir de cualquier fecha/string
export function toARDateStr(dateOrStr) {
  return new Intl.DateTimeFormat('sv', { timeZone: AR }).format(
    typeof dateOrStr === 'string' ? new Date(dateOrStr) : dateOrStr
  );
}

// Fecha/hora actual en Argentina para el input datetime-local ("YYYY-MM-DDTHH:MM")
export function nowAR() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('sv', {
    timeZone: AR,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  }).formatToParts(now);

  const get = (t) => parts.find(p => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

// Date object ajustado a Argentina (para usar con date-fns startOfWeek etc.)
// Devuelve un Date cuyo getFullYear/Month/Date representa la hora argentina
export function toARDate(dateOrStr) {
  const d = typeof dateOrStr === 'string' ? new Date(dateOrStr) : dateOrStr;
  const arStr = new Intl.DateTimeFormat('sv', {
    timeZone: AR,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).format(d).replace(' ', 'T');
  return new Date(arStr); // Date "naive" en hora argentina
}

// Verifica si una fecha ISO cae dentro de un período (comparando en horario Argentina)
export function isInARPeriod(fechaISO, start, end) {
  const d    = toARDateStr(fechaISO);
  const s    = toARDateStr(start);
  const e    = toARDateStr(end);
  return d >= s && d <= e;
}
