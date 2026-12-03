import { test } from "node:test";
import assert from "node:assert/strict";
import { initialTrip, newActivity, newDay, seedTrip, totals, matches, applyPatch, makePatch } from "../src/utils/helpers.js";
import { tripReducer, makeState } from "../src/context/tripReducer.js";
import { activityError } from "../src/utils/validators.js";
const change = (state, value, id = "job", mode = "normal") => tripReducer(state, { type: "CHANGE", change: value, id, mode });
const activity = dayId => newActivity(dayId, { title: "Museum", notes: "Visit", cost: 250, duration: 750, tags: ["Sightseeing"] });
function ack(state) { const job = state.pending[0]; return tripReducer(state, { type: "SYNC_OK", id: job.id, trip: applyPatch(state.base, job.patch) }); }
test("optimistic activity add and rollups", () => { const trip = initialTrip(); const next = change(makeState(trip), { type: "ADD_ACTIVITY", activity: activity(trip.days[0].id) }); assert.equal(next.trip.activities.length, 1); assert.equal(totals(next.trip.activities).duration, 750); assert.equal(next.pending.length, 1); assert.equal(ack(next).pending.length, 0); });
test("500 rollback preserves later independent change", () => { const trip = initialTrip(); const a = activity(trip.days[0].id); let state = change(makeState(trip), { type: "ADD_ACTIVITY", activity: a }, "first", "500"); state = change(state, { type: "SET_TRIP", values: { budget: 900 } }, "second"); state = tripReducer(state, { type: "SYNC_FAIL", id: "first" }); assert.equal(state.trip.activities.length, 0); assert.equal(state.trip.budget, 900); assert.equal(ack(state).trip.budget, 900); });
test("move, undo, redo and order", () => { const trip = initialTrip(); const a = activity(trip.days[0].id); const b = activity(trip.days[1].id); trip.activities = [a, b]; let state = change(makeState(trip), { type: "MOVE_ACTIVITY", id: a.id, dayId: trip.days[1].id, beforeId: b.id }, "move"); assert.deepEqual(state.trip.activities.map(x => x.id), [a.id, b.id]); assert.equal(state.trip.activities[0].dayId, trip.days[1].id); state = tripReducer(state, { type: "UNDO", id: "undo", mode: "normal" }); assert.equal(state.trip.activities[0].dayId, trip.days[0].id); state = tripReducer(state, { type: "REDO", id: "redo", mode: "normal" }); assert.equal(state.trip.activities[0].dayId, trip.days[1].id); });
test("multi-level history", () => { let state = makeState(initialTrip()); state = change(state, { type: "SET_TRIP", values: { budget: 6000 } }, "a"); state = change(state, { type: "SET_TRIP", values: { budget: 7000 } }, "b"); state = tripReducer(state, { type: "UNDO", id: "u1" }); state = tripReducer(state, { type: "UNDO", id: "u2" }); assert.equal(state.trip.budget, 5000); state = tripReducer(state, { type: "REDO", id: "r1" }); state = tripReducer(state, { type: "REDO", id: "r2" }); assert.equal(state.trip.budget, 7000); });
test("day CRUD and archived state", () => { const day = newDay("Extra"); let state = change(makeState(initialTrip()), { type: "ADD_DAY", day }); state = change(state, { type: "UPDATE_DAY", id: day.id, values: { title: "New", archived: true } }); assert.equal(state.trip.days.at(-1).title, "New"); assert.equal(state.trip.days.at(-1).archived, true); assert.equal(state.trip.days.at(-1).version, 2); });
test("conflict use server and keep local", () => { const trip = initialTrip(); let state = change(makeState(trip), { type: "SET_TRIP", values: { budget: 200 } }, "x", "409"); const server = { ...trip, budget: 400 }; state = tripReducer(state, { type: "CONFLICT", conflict: { local: state.trip, server, job: state.pending[0] } }); const keep = tripReducer(state, { type: "KEEP_LOCAL" }); assert.equal(keep.pending[0].force, true); const use = tripReducer(state, { type: "USE_SERVER" }); assert.equal(use.trip.budget, 400); assert.equal(use.pending.length, 0); });
test("seed, filtering and validation", () => { const trip = seedTrip(); assert.equal(trip.activities.length, 520); assert.equal(new Set(trip.activities.map(x => x.id)).size, 520); assert.ok(trip.activities.filter(x => matches(x, "museum", "Sightseeing")).length > 0); assert.equal(activityError(activity(trip.days[0].id)), ""); assert.notEqual(activityError({ ...activity(trip.days[0].id), cost: -1 }), ""); });
test("patch round trip and structural sharing", () => { const trip = initialTrip(); const a = activity(trip.days[0].id); const b = activity(trip.days[1].id); trip.activities = [a, b]; const next = { ...trip, activities: [{ ...a, cost: 5 }, b] }; const actual = applyPatch(trip, makePatch(trip, next)); assert.deepEqual(actual, next); assert.equal(actual.activities[1], b); });

test("keeping local conflict restores all fields of the selected activity", () => {
  const trip = initialTrip();
  const a = activity(trip.days[0].id);
  trip.activities = [a];
  let state = change(makeState(trip), { type: "UPDATE_ACTIVITY", id: a.id, values: { title: "Local museum" } }, "edit", "409");
  const server = { ...trip, activities: [{ ...a, cost: 999, version: 8 }] };
  state = tripReducer(state, { type: "CONFLICT", conflict: { local: state.trip, server, job: state.pending[0] } });
  state = tripReducer(state, { type: "KEEP_LOCAL" });
  assert.equal(state.trip.activities[0].cost, a.cost);
  assert.equal(state.trip.activities[0].title, "Local museum");
  assert.equal(state.trip.activities[0].version, 9);
});
