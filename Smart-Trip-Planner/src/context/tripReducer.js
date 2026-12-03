import { applyPatch, makePatch, same, stamp } from "../utils/helpers.js";
export function makeState(trip) { return { base: trip, trip, pending: [], past: [], future: [], conflict: null }; }
function shareTrip(old, next) {
  const result = { ...next };
  for (const field of ["days", "activities"]) {
    const map = new Map(old[field].map(item => [item.id, item]));
    const list = next[field].map(item => same(map.get(item.id), item) ? map.get(item.id) : item);
    result[field] = list.length === old[field].length && list.every((item, i) => item === old[field][i]) ? old[field] : list;
  }
  return result;
}
function project(base, pending) { return pending.reduce((trip, job) => applyPatch(trip, job.patch), base); }
export function changeTrip(trip, action) {
  switch (action.type) {
    case "ADD_DAY": return { ...trip, days: [...trip.days, action.day] };
    case "UPDATE_DAY": return { ...trip, days: trip.days.map(day => day.id === action.id ? stamp({ ...day, ...action.values }) : day) };
    case "ADD_ACTIVITY": return { ...trip, activities: [...trip.activities, action.activity] };
    case "UPDATE_ACTIVITY": return { ...trip, activities: trip.activities.map(item => item.id === action.id ? stamp({ ...item, ...action.values }) : item) };
    case "DELETE_ACTIVITY": return { ...trip, activities: trip.activities.filter(item => item.id !== action.id) };
    case "MOVE_ACTIVITY": {
      const item = trip.activities.find(value => value.id === action.id);
      if (!item || action.id === action.beforeId || !trip.days.some(day => day.id === action.dayId && !day.archived)) return trip;
      const activities = trip.activities.filter(value => value.id !== action.id);
      let index = activities.findIndex(value => value.id === action.beforeId && value.dayId === action.dayId);
      if (index < 0) index = activities.length;
      activities.splice(index, 0, stamp({ ...item, dayId: action.dayId }));
      return { ...trip, activities };
    }
    case "SET_TRIP": return { ...trip, ...action.values };
    case "SEED": return action.trip;
    default: return trip;
  }
}
function historyTrip(trip, patch) {
  const target = applyPatch(trip, patch);
  for (const field of ["days", "activities"]) {
    const map = new Map(trip[field].map(item => [item.id, item]));
    target[field] = target[field].map(item => {
      const old = map.get(item.id);
      return same(old, item) ? item : stamp({ ...item, version: Math.max(old?.version || 0, item.version || 0) });
    });
  }
  return target;
}
function enqueue(state, target, job, past, future) {
  const patch = makePatch(state.trip, target);
  if (!Object.keys(patch).length) return state;
  return { ...state, trip: target, pending: [...state.pending, { ...job, patch }], past, future };
}
export function tripReducer(state, action) {
  switch (action.type) {
    case "HYDRATE": return action.state;
    case "CHANGE": {
      const target = changeTrip(state.trip, action.change);
      if (same(state.trip, target)) return state;
      const entry = { id: action.id, forward: makePatch(state.trip, target), backward: makePatch(target, state.trip) };
      return enqueue(state, target, { id: action.id, mode: action.mode, historyId: entry.id }, [...state.past, entry], []);
    }
    case "UNDO": {
      if (!state.past.length) return state;
      const entry = state.past.at(-1);
      return enqueue(state, historyTrip(state.trip, entry.backward), { id: action.id, mode: action.mode, historyId: entry.id }, state.past.slice(0, -1), [...state.future, entry]);
    }
    case "REDO": {
      if (!state.future.length) return state;
      const entry = state.future.at(-1);
      return enqueue(state, historyTrip(state.trip, entry.forward), { id: action.id, mode: action.mode, historyId: entry.id }, [...state.past, entry], state.future.slice(0, -1));
    }
    case "SYNC_OK": {
      if (state.pending[0]?.id !== action.id) return state;
      const pending = state.pending.slice(1);
      const base = shareTrip(state.base, action.trip);
      return { ...state, base, trip: shareTrip(state.trip, project(base, pending)), pending, conflict: null };
    }
    case "SYNC_FAIL": {
      if (state.pending[0]?.id !== action.id) return state;
      const pending = state.pending.slice(1);
      return { ...state, trip: project(state.base, pending), pending, past: [], future: [], conflict: null };
    }
    case "CONFLICT": return { ...state, conflict: action.conflict };
    case "KEEP_LOCAL": {
      if (!state.conflict) return state;
      const { local, server, job } = state.conflict;
      const desired = applyPatch(server, job.patch);
      for (const field of ["days", "activities"]) {
        const changes = job.patch[field]?.change || [];
        const ids = new Set(changes.map(entry => entry.id));
        const mine = new Map(local[field].map(item => [item.id, item]));
        const theirs = new Map(server[field].map(item => [item.id, item]));
        desired[field] = desired[field].map(item => ids.has(item.id) && mine.has(item.id) ? stamp({ ...mine.get(item.id), version: Math.max(item.version, mine.get(item.id).version, theirs.get(item.id)?.version || 0) }) : item);
      }
      const pending = state.pending.map((entry, i) => i === 0 ? { ...entry, patch: makePatch(server, desired), mode: "normal", force: true } : entry);
      return { ...state, base: server, trip: shareTrip(state.trip, project(server, pending)), pending, conflict: null };
    }
    case "USE_SERVER": {
      if (!state.conflict) return state;
      const base = state.conflict.server;
      const pending = state.pending.slice(1);
      return { ...state, base, trip: project(base, pending), pending, conflict: null, past: [], future: [] };
    }
    default: return state;
  }
}
