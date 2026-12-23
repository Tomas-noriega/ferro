/** "My split", with the app's own rules (CustomSplit.swift): shortcuts, day names and the coach's check of the week. */
export const MUSCLES = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'legs', 'glutes', 'core', 'cardio'] as const;
export type Muscle = (typeof MUSCLES)[number];
export type Week = Muscle[][];
export type GoalKind = 'hitPR' | 'stronger' | 'toneUp' | 'glutes';

export const PRESETS: {name: string; muscles: Muscle[]}[] = [
  {name: 'Push', muscles: ['chest', 'shoulders', 'triceps']},
  {name: 'Pull', muscles: ['back', 'biceps']},
  {name: 'Legs', muscles: ['legs', 'glutes']},
  {name: 'Upper', muscles: ['chest', 'back', 'shoulders', 'biceps', 'triceps']},
  {name: 'Lower', muscles: ['legs', 'glutes', 'core']},
  {name: 'Full body', muscles: ['chest', 'back', 'shoulders', 'legs', 'glutes']},
];
const NAMED = [...PRESETS, {name: 'Arms', muscles: ['biceps', 'triceps'] as Muscle[]}];

/** The week the app starts everyone with. */
export const STARTER: Week = [PRESETS[3].muscles, PRESETS[4].muscles, [], PRESETS[3].muscles, PRESETS[4].muscles, [], []];

export const same = (a: Muscle[], b: Muscle[]) => a.length === b.length && a.every((m) => b.includes(m));
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** What a day is called. `short` fits a small tile. */
export function dayTitle(day: Muscle[], short = false): string {
  if (day.includes('cardio') && day.length > 1) return dayTitle(day.filter((m) => m !== 'cardio'), short) + (short ? '' : ' + Cardio');
  const preset = NAMED.find((p) => same(p.muscles, day));
  if (preset) return preset.name === 'Upper' || preset.name === 'Lower' ? (short ? preset.name : `${preset.name} body`) : preset.name;
  const names = MUSCLES.filter((m) => day.includes(m)).map(cap);
  if (names.length < 2) return names[0] ?? 'Rest';
  return short ? `${names[0]} +${names.length - 1}` : `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
}

const MAJOR: Muscle[] = ['chest', 'back', 'shoulders', 'legs', 'glutes'];
/** Weekly sets that don't fit in one session (more than 12), for each goal. */
const TOO_MUCH: Record<GoalKind, Muscle[]> = {hitPR: [], stronger: ['legs'], toneUp: [], glutes: ['glutes']};

export function check(week: Week, goal: GoalKind, days: string[]): {ok: boolean; text: string}[] {
  if (week.every((d) => !d.length)) return [{ok: false, text: 'Pick at least one training day'}];
  const out: {ok: boolean; text: string}[] = [], count = (m: Muscle) => week.filter((d) => d.includes(m)).length;
  const needed: Muscle[] = goal === 'glutes' ? ['glutes', 'legs', 'chest', 'back', 'shoulders'] : ['chest', 'back', 'shoulders', 'legs'];
  const missing = needed.filter((m) => !count(m)), once = needed.filter((m) => count(m) === 1);
  out.push(missing.length ? {ok: false, text: `No day trains ${list(missing)}. Skipping a muscle builds imbalances`} : {ok: true, text: 'Every muscle has a day'});
  if (goal === 'glutes' && count('glutes') < 2) out.push({ok: false, text: 'Glutes need 2 or more days a week for this goal'});
  if (once.length) out.push({ok: false, text: `${cap(list(once))} ${once.length === 1 && !once[0].endsWith('s') ? 'is' : 'are'} trained once a week. Twice a week grows muscle better`});
  else if (!missing.length) out.push({ok: true, text: 'Every muscle trained twice a week or more'});
  const tight = week.flatMap((d, i) => { const j = (i + 1) % 7, both = d.filter((m) => week[j].includes(m) && MAJOR.includes(m)); return both.length ? [`${list(both)} on ${days[i]} and ${days[j]}`] : []; });
  out.push(tight.length ? {ok: false, text: `${cap(tight.join('; '))}: back-to-back days. Muscles need about 48 hours to recover`} : {ok: true, text: 'No muscle trained hard two days in a row'});
  const capped = TOO_MUCH[goal].filter((m) => count(m) === 1);
  if (capped.length) out.push({ok: false, text: `${cap(list(capped))} can’t get a full week’s work in one day; spread it over two`});
  if (week.filter((d) => d.length && !same(d, ['cardio'])).length > 6) out.push({ok: false, text: 'No rest day. At least one a week helps you recover'});
  return out;
}
