import { tags } from "../utils/helpers.js";
export default function Toolbar({ q, tag, setQ, setTag, addDay, addActivity, undo, redo, canUndo, canRedo, editTrip, mode, setMode, paused, setPaused, seed, audit, found }) {
  return <section className="panel p-4 mb-4" aria-label="Planner tools">
    <div className="flex flex-wrap items-end gap-3">
      <label className="field grow">Search<input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search activities" /></label>
      <label className="field">Category<select value={tag} onChange={e => setTag(e.target.value)}><option value="">All categories</option>{tags.map(value => <option key={value}>{value}</option>)}</select></label>
      <button onClick={addDay}>Add day</button><button className="primary" onClick={addActivity}>Add activity</button><button onClick={editTrip}>Trip settings</button>
      <button onClick={undo} disabled={!canUndo}>Undo</button><button onClick={redo} disabled={!canRedo}>Redo</button>
    </div>
    <p role="status" className="muted text-sm mt-2">{found} matching activities · Ctrl+Z undo · Ctrl+Y redo · Ctrl+N add</p>
    <details className="mt-3"><summary className="cursor-pointer font-medium">Testing tools</summary><div className="flex flex-wrap gap-3 items-end mt-2"><label className="field">Mock response<select value={mode} onChange={e => setMode(e.target.value)}><option value="normal">Success</option><option value="500">HTTP 500 error</option><option value="409">HTTP 409 conflict</option></select></label><label className="flex items-center gap-2"><input type="checkbox" checked={paused} onChange={e => setPaused(e.target.checked)} /> Simulate offline</label><button onClick={seed}>Seed 520 activities</button><button onClick={audit}>Run accessibility audit</button></div></details>
  </section>;
}
