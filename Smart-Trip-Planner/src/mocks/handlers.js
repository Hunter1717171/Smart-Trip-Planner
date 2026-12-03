import { http, HttpResponse, delay } from "msw";
import { applyPatch, stamp } from "../utils/helpers.js";
const key = "smart-trip-server-v1";
function serverTrip(base) {
  try { return JSON.parse(localStorage.getItem(key)) || base; } catch { return base; }
}
function save(trip) { localStorage.setItem(key, JSON.stringify(trip)); }
export const handlers = [
  http.patch("/api/trip", async ({ request }) => {
    const { job, base } = await request.json();
    await delay(750);
    if (job.mode === "500") return HttpResponse.json({ message: "Server error" }, { status: 500 });
    let server = serverTrip(base);
    if (job.mode === "409" && !job.force) {
      const activityId = job.patch.activities?.change[0]?.id || job.patch.activities?.remove[0];
      const dayId = job.patch.days?.change[0]?.id || job.patch.days?.remove[0];
      if (activityId && server.activities.some(item => item.id === activityId)) server = { ...server, activities: server.activities.map(item => item.id === activityId ? stamp({ ...item, cost: item.cost + 50, notes: `${item.notes} (server edit)` }) : item) };
      else if (dayId && server.days.some(day => day.id === dayId)) server = { ...server, days: server.days.map(day => day.id === dayId ? stamp({ ...day, title: `${day.title} (server)` }) : day) };
      else server = { ...server, budget: server.budget + 100 };
      save(server);
      return HttpResponse.json({ server }, { status: 409 });
    }
    server = applyPatch(server, job.patch, !job.force);
    save(server);
    return HttpResponse.json({ trip: server });
  })
];
