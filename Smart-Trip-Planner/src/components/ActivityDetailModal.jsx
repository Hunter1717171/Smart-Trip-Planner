import { useState } from "react";
import Modal from "./Modal.jsx";
import { tags } from "../utils/helpers.js";
import { activityError } from "../utils/validators.js";
export default function ActivityDetailModal({ activity, days, dayId, onSave, onClose }) {
  const [values, setValues] = useState(activity ? { ...activity } : { title: "", notes: "", duration: "", cost: "", tags: [], dayId: dayId || days[0]?.id || "" });
  const [error, setError] = useState("");
  function set(key, value) { setValues(old => ({ ...old, [key]: value })); }
  function submit(e) {
    e.preventDefault(); const message = activityError(values);
    if (message) { setError(message); return; }
    onSave({ title: values.title.trim(), notes: values.notes.trim(), duration: Number(values.duration), cost: Number(values.cost), tags: values.tags, dayId: values.dayId });
  }
  return <Modal title={activity ? "Activity details" : "Add activity"} onClose={onClose}><form onSubmit={submit} className="space-y-3" noValidate>
    <label className="field">Title<input value={values.title} onChange={e => set("title", e.target.value)} required /></label>
    <label className="field">Notes<textarea rows="3" value={values.notes} onChange={e => set("notes", e.target.value)} /></label>
    <div className="grid grid-cols-2 gap-2"><label className="field">Duration (minutes)<input type="number" min="1" value={values.duration} onChange={e => set("duration", e.target.value)} required /></label><label className="field">Cost (L.E.)<input type="number" min="0" step="0.01" value={values.cost} onChange={e => set("cost", e.target.value)} required /></label></div>
    <label className="field">Day<select value={values.dayId} onChange={e => set("dayId", e.target.value)}>{days.map(day => <option key={day.id} value={day.id}>{day.title}</option>)}</select></label>
    <fieldset><legend className="font-medium">Categories</legend><div className="flex flex-wrap gap-3 mt-1">{tags.map(tag => <label key={tag} className="flex items-center gap-1"><input type="checkbox" checked={values.tags.includes(tag)} onChange={e => set("tags", e.target.checked ? [...values.tags, tag] : values.tags.filter(value => value !== tag))} />{tag}</label>)}</div></fieldset>
    {error && <p role="alert" className="warning">{error}</p>}<div className="flex gap-2 justify-end"><button type="button" onClick={onClose}>Cancel</button><button className="primary" type="submit">Save activity</button></div>
  </form></Modal>;
}
