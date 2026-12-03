export const tags = ["Transit", "Food", "Sightseeing", "Hotel", "Shopping", "Other"];
export const rates = { "L.E.": 1, USD: 1 / 50, EUR: 1 / 55 };
export const id = () => crypto.randomUUID();
export const stamp = (item = {}) => ({ ...item, version: (item.version || 0) + 1, lastModifiedAt: new Date().toISOString() });
export function newDay(title) { return stamp({ id: id(), title, archived: false }); }
export function newActivity(dayId, values) { return stamp({ id: id(), dayId, ...values }); }
export function initialTrip() {
  const ideas = newDay("Unscheduled Ideas");
  const day = newDay("Day 1: Arrival");
  return { title: "My Trip", budget: 5000, days: [ideas, day], activities: [] };
}
export function seedTrip() {
  const days = Array.from({ length: 10 }, (_, i) => newDay(i === 0 ? "Unscheduled Ideas" : `Day ${i}: Exploring`));
  const names = ["Airport transfer", "Local breakfast", "Museum visit", "Hotel check-in", "Market shopping", "Walk in the park"];
  const activities = [];
  for (let i = 0; i < 520; i++) {
    const type = i % tags.length;
    activities.push(newActivity(days[i % days.length].id, { title: `${names[type]} ${i + 1}`, notes: "Trip activity", duration: 30 + (i % 6) * 15, cost: 50 + (i % 10) * 25, tags: [tags[type]] }));
  }
  return { title: "Sample Trip", budget: 100000, days, activities };
}
export function totals(activities) {
  return activities.reduce((sum, item) => ({ cost: sum.cost + item.cost, duration: sum.duration + item.duration, count: sum.count + 1 }), { cost: 0, duration: 0, count: 0 });
}
export function money(value, currency) { return `${(value * rates[currency]).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`; }
export function time(minutes) { return `${Math.floor(minutes / 60)}h ${minutes % 60}m`; }
export function matches(item, q, tag) { return (!tag || item.tags.includes(tag)) && `${item.title} ${item.notes} ${item.tags.join(" ")}`.toLowerCase().includes(q.trim().toLowerCase()); }
export function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
export function makePatch(before, after) {
  const patch = {};
  for (const field of ["title", "budget"]) if (before[field] !== after[field]) patch[field] = after[field];
  for (const field of ["days", "activities"]) {
    const old = new Map(before[field].map(item => [item.id, item]));
    const next = new Map(after[field].map(item => [item.id, item]));
    const remove = [...old.keys()].filter(key => !next.has(key));
    const change = after[field].filter(item => !same(item, old.get(item.id))).map(item => {
      const previous = old.get(item.id);
      if (!previous) return { id: item.id, create: item };
      const fields = Object.fromEntries(Object.entries(item).filter(([key, value]) => key !== "id" && !same(previous[key], value)));
      return { id: item.id, fields };
    });
    const oldOrder = before[field].map(item => item.id);
    const order = after[field].map(item => item.id);
    if (remove.length || change.length || !same(oldOrder, order)) patch[field] = { remove, change, order: same(oldOrder, order) ? null : order };
  }
  return patch;
}
export function applyPatch(trip, patch, lastWriteWins = false) {
  const result = { ...trip };
  for (const field of ["title", "budget"]) if (Object.hasOwn(patch, field)) result[field] = patch[field];
  for (const field of ["days", "activities"]) {
    if (!patch[field]) continue;
    const { remove, change, order } = patch[field];
    const map = new Map(trip[field].filter(item => !remove.includes(item.id)).map(item => [item.id, item]));
    for (const entry of change) {
      const current = map.get(entry.id);
      const next = entry.create || entry.fields;
      if (lastWriteWins && current && next.lastModifiedAt && current.lastModifiedAt > next.lastModifiedAt) continue;
      if (entry.create) map.set(entry.id, entry.create);
      else if (current) map.set(entry.id, { ...current, ...entry.fields });
    }
    result[field] = order ? [...new Set([...order, ...map.keys()])].filter(key => map.has(key)).map(key => map.get(key)) : [...map.values()];
  }
  const dayIds = new Set(result.days.map(day => day.id));
  if (result.activities.some(item => !dayIds.has(item.dayId))) result.activities = result.activities.filter(item => dayIds.has(item.dayId));
  return result;
}
