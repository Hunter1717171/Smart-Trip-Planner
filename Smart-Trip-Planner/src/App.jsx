import { lazy, Suspense, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { TripContext } from "./context/TripProvider.jsx";
import Header from "./components/Header.jsx";
import Toolbar from "./components/Toolbar.jsx";
import ItineraryBoard from "./components/ItineraryBoard.jsx";
import ConfirmDialog from "./components/ConfirmDialog.jsx";
import TripSettings from "./components/TripSettings.jsx";
import Toast from "./components/Toast.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { newDay, newActivity, seedTrip, totals, matches, tags } from "./utils/helpers.js";
const ActivityDetailModal = lazy(() => import("./components/ActivityDetailModal.jsx"));
const ConflictModal = lazy(() => import("./components/ConflictModal.jsx"));
function readFilters() { const params = new URLSearchParams(location.search); const tag = params.get("tag") || ""; return { q: params.get("q") || "", tag: tags.includes(tag) ? tag : "" }; }
function pref(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } }
export default function App() {
  const { state, ready, online, mode, setMode, paused, setPaused, toast, notice, notify, change, undo, redo, resolve } = useContext(TripContext);
  const { trip, pending, conflict } = state;
  const [filters, setFilters] = useState(readFilters);
  const [theme, setTheme] = useState(() => pref("trip-theme", "light") === "dark" ? "dark" : "light");
  const [currency, setCurrency] = useState(() => { const value = pref("trip-currency", "L.E."); return ["L.E.", "USD", "EUR"].includes(value) ? value : "L.E."; });
  const [modal, setModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [dismissed, setDismissed] = useState(null);
  const activeDays = useMemo(() => trip.days.filter(day => !day.archived), [trip.days]);
  const activeActivities = useMemo(() => { const ids = new Set(activeDays.map(day => day.id)); return trip.activities.filter(item => ids.has(item.dayId)); }, [trip.activities, activeDays]);
  const sum = useMemo(() => totals(activeActivities), [activeActivities]);
  const found = useMemo(() => activeActivities.filter(item => matches(item, filters.q, filters.tag)).length, [activeActivities, filters]);
  const setQ = useCallback(q => setFilters(old => ({ ...old, q })), []);
  const setTag = useCallback(tag => setFilters(old => ({ ...old, tag })), []);
  useEffect(() => { const params = new URLSearchParams(location.search); for (const key of ["q", "tag"]) { if (filters[key]) params.set(key, filters[key]); else params.delete(key); } const query = params.toString(); history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`); }, [filters]);
  useEffect(() => { const pop = () => setFilters(readFilters()); window.addEventListener("popstate", pop); return () => window.removeEventListener("popstate", pop); }, []);
  useEffect(() => { document.documentElement.classList.toggle("dark", theme === "dark"); try { localStorage.setItem("trip-theme", theme); } catch { void 0; } return () => document.documentElement.classList.remove("dark"); }, [theme]);
  useEffect(() => { try { localStorage.setItem("trip-currency", currency); } catch { void 0; } }, [currency]);
  const close = useCallback(() => setModal(null), []);
  const addActivity = useCallback(dayId => { if (!activeDays.length) { notify("Add a day first."); return; } setModal({ type: "activity", dayId: typeof dayId === "string" ? dayId : activeDays[0].id }); }, [activeDays, notify]);
  const addDay = useCallback(() => change({ type: "ADD_DAY", day: newDay(`Day ${trip.days.length}`) }), [change, trip.days.length]);
  const edit = useCallback(id => setModal({ type: "activity", id }), []);
  const rename = useCallback((id, title) => change({ type: "UPDATE_DAY", id, values: { title } }), [change]);
  const archive = useCallback(id => setConfirm({ message: "Archive this day? Its activities will be hidden until restored.", action: { type: "UPDATE_DAY", id, values: { archived: true } } }), []);
  const restore = useCallback(id => change({ type: "UPDATE_DAY", id, values: { archived: false } }), [change]);
  const remove = useCallback(id => setConfirm({ message: "Delete this activity?", action: { type: "DELETE_ACTIVITY", id } }), []);
  const move = useCallback((id, dayId, beforeId) => { change({ type: "MOVE_ACTIVITY", id, dayId, beforeId }); notify("Activity moved."); }, [change, notify]);
  const drag = useCallback((e, id) => { e.dataTransfer.setData("text/plain", id); e.dataTransfer.effectAllowed = "move"; }, []);
  const drop = useCallback((e, dayId, beforeId) => { const id = e.dataTransfer.getData("text/plain"); if (id) move(id, dayId, beforeId); }, [move]);
  useEffect(() => {
    function shortcut(e) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || modal || confirm || conflict || (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable], dialog"))) return;
      const key = e.key.toLowerCase();
      if (key === "z") { e.preventDefault(); undo(); }
      if (key === "y") { e.preventDefault(); redo(); }
      if (key === "n") { e.preventDefault(); addActivity(); }
    }
    window.addEventListener("keydown", shortcut); return () => window.removeEventListener("keydown", shortcut);
  }, [undo, redo, addActivity, modal, confirm, conflict]);
  function saveActivity(values) {
    if (modal.id) change({ type: "UPDATE_ACTIVITY", id: modal.id, values });
    else change({ type: "ADD_ACTIVITY", activity: newActivity(values.dayId, values) });
    close();
  }
  async function audit() {
    try {
      const { default: axe } = await import("axe-core");
      const result = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
      const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
      const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "accessibility-report.json"; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      notify(`Audit: ${result.violations.length} violations, ${result.violations.filter(item => ["critical", "serious"].includes(item.impact)).length} critical or serious.`);
    } catch { notify("Accessibility audit failed to run."); }
  }
  if (!ready) return <main className="p-5" aria-busy="true"><h1>Loading trip...</h1><div className="skeleton" /><div className="skeleton" /></main>;
  return <div className="max-w-[1500px] mx-auto p-3 sm:p-5">
    <Header title={trip.title} budget={trip.budget} totals={sum} currency={currency} theme={theme} setTheme={setTheme} setCurrency={setCurrency} online={online} pending={pending.length} paused={paused} />
    <Toolbar q={filters.q} tag={filters.tag} setQ={setQ} setTag={setTag} addDay={addDay} addActivity={addActivity} undo={undo} redo={redo} canUndo={!!state.past.length} canRedo={!!state.future.length} editTrip={() => setModal({ type: "settings" })} mode={mode} setMode={setMode} paused={paused} setPaused={setPaused} seed={() => setConfirm({ message: "Replace this trip with 520 sample activities?", seed: true })} audit={audit} found={found} />
    {conflict && dismissed === conflict.job.id && <button className="primary mb-3" onClick={() => setDismissed(null)}>Resolve pending conflict</button>}
    <ErrorBoundary><ItineraryBoard trip={trip} q={filters.q} tag={filters.tag} currency={currency} onRename={rename} onArchive={archive} onRestore={restore} onAdd={addActivity} onEdit={edit} onDelete={remove} onMove={move} onDrag={drag} onDrop={drop} /></ErrorBoundary>
    <Suspense fallback={<p role="status" className="panel p-3">Loading dialog...</p>}>
      {modal?.type === "activity" && !conflict && <ActivityDetailModal activity={trip.activities.find(item => item.id === modal.id)} days={activeDays} dayId={modal.dayId} onSave={saveActivity} onClose={close} />}
      {conflict && dismissed !== conflict.job.id && <ConflictModal conflict={conflict} resolve={resolve} onClose={() => setDismissed(conflict.job.id)} />}
    </Suspense>
    {modal?.type === "settings" && !conflict && <TripSettings trip={trip} onSave={values => { change({ type: "SET_TRIP", values }); close(); }} onClose={close} />}
    {confirm && !conflict && <ConfirmDialog message={confirm.message} onConfirm={() => { change(confirm.seed ? { type: "SEED", trip: seedTrip() } : confirm.action); setConfirm(null); }} onClose={() => setConfirm(null)} />}
    <Toast message={toast} /><span className="sr-only" aria-live="polite">{notice}</span>
    <footer className="muted text-xs mt-5">Costs are stored in L.E. Display currency uses fixed demonstration rates. Archived days are excluded from active trip totals.</footer>
  </div>;
}
