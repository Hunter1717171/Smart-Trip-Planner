import { createContext, useCallback, useEffect, useReducer, useRef, useState } from "react";
import { tripReducer, makeState } from "./tripReducer.js";
import { initialTrip, id, applyPatch } from "../utils/helpers.js";
import { loadState, saveState } from "../services/storage.js";
import { sendChange } from "../services/api.js";
export const TripContext = createContext(null);
export default function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, null, () => makeState(initialTrip()));
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const [mode, setMode] = useState("normal");
  const [paused, setPaused] = useState(false);
  const [toast, setToast] = useState("");
  const [notice, setNotice] = useState("");
  const current = useRef(state);
  const busy = useRef(false);
  const connection = useRef({ online, paused });
  const notify = useCallback(message => { setToast(message); setNotice(message); }, []);
  useEffect(() => {
    const saved = loadState();
    if (saved?.trip && saved?.base && Array.isArray(saved.pending)) dispatch({ type: "HYDRATE", state: saved });
    setReady(true);
  }, []);
  useEffect(() => {
    current.current = state;
    if (ready) {
      try { saveState(state); } catch { notify("Could not save locally. Storage may be full."); }
    }
  }, [state, ready, notify]);
  useEffect(() => { connection.current = { online, paused }; }, [online, paused]);
  const sync = useCallback(async () => {
    const snapshot = current.current;
    const job = snapshot.pending[0];
    if (busy.current || !job || snapshot.conflict || !connection.current.online || connection.current.paused) return;
    busy.current = true;
    try {
      const result = await sendChange(job, snapshot.base);
      if (result.status === 500) { dispatch({ type: "SYNC_FAIL", id: job.id }); notify("Server error. Change rolled back."); }
      else if (result.status === 409) dispatch({ type: "CONFLICT", conflict: { server: result.server, local: applyPatch(snapshot.base, job.patch), job } });
      else dispatch({ type: "SYNC_OK", id: job.id, trip: result.trip });
    } catch { notify("Sync unavailable. Changes saved offline."); }
    finally { busy.current = false; }
  }, [notify]);
  useEffect(() => { if (ready && online && !paused) void sync(); }, [ready, state.pending, state.conflict, online, paused, sync]);
  useEffect(() => {
    function reconnect() { connection.current.online = true; setOnline(true); void sync(); }
    function disconnect() { connection.current.online = false; setOnline(false); }
    window.addEventListener("online", reconnect);
    window.addEventListener("offline", disconnect);
    const timer = setInterval(sync, 30000);
    return () => { window.removeEventListener("online", reconnect); window.removeEventListener("offline", disconnect); clearInterval(timer); };
  }, [sync]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(""), 5000); return () => clearTimeout(timer); }, [toast]);
  const change = useCallback(value => dispatch({ type: "CHANGE", change: value, id: id(), mode }), [mode]);
  const undo = useCallback(() => dispatch({ type: "UNDO", id: id(), mode }), [mode]);
  const redo = useCallback(() => dispatch({ type: "REDO", id: id(), mode }), [mode]);
  const resolve = useCallback(keep => { dispatch({ type: keep ? "KEEP_LOCAL" : "USE_SERVER" }); notify(keep ? "Keeping your version." : "Server version selected."); }, [notify]);
  return <TripContext.Provider value={{ state, ready, online, mode, setMode, paused, setPaused, toast, notice, notify, change, undo, redo, resolve }}>{children}</TripContext.Provider>;
}
