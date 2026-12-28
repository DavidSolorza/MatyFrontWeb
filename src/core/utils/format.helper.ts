const pluralRules = new Intl.PluralRules('es-CO');

const SINGULAR_PLURAL_MAP: Record<string, [string, string]> = {
  pastilla: ['pastilla', 'pastillas'],
  pastillas: ['pastilla', 'pastillas'],
  capsula: ['cápsula', 'cápsulas'],
  'cápsula': ['cápsula', 'cápsulas'],
  'cápsulas': ['cápsula', 'cápsulas'],
  gota: ['gota', 'gotas'],
  gotas: ['gota', 'gotas'],
  'gota (frasco)': ['gota', 'gotas'],
  'gotas (frasco)': ['gota', 'gotas'],
  inyeccion: ['inyección', 'inyecciones'],
  'inyección': ['inyección', 'inyecciones'],
  'inyección / pluma': ['inyección', 'inyecciones'],
  sobre: ['sobre', 'sobres'],
  sobres: ['sobre', 'sobres'],
  unidad: ['unidad', 'unidades'],
  unidades: ['unidad', 'unidades'],
};

export function formatDoseUnit(quantity: number, rawUnit: string): string {
  const key = rawUnit.trim().toLowerCase();
  const pair = SINGULAR_PLURAL_MAP[key];
  if (!pair) return `${quantity} ${rawUnit}`;
  const word = pluralRules.select(quantity) === 'one' ? pair[0] : pair[1];
  return `${quantity} ${word}`;
}

export function formatSpanishDate(date = new Date()): string {
  const weekday = date.toLocaleDateString('es-CO', { weekday: 'long' });
  const day = date.getDate();
  const month = date.toLocaleDateString('es-CO', { month: 'long' }).toLowerCase();
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${day} de ${month}`;
}

export function stripLeadingZeros(raw: string): string {
  return raw.replace(/^0+(?=\d)/, '');
}

export function formatConcentration(dosageText: string): string {
  const clean = dosageText.trim();
  if (!clean) return '';
  return /^\d+(\.\d+)?$/.test(clean) ? `${clean} mg` : clean;
}
