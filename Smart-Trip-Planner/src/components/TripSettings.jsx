import { useState } from "react";
import Modal from "./Modal.jsx";
export default function TripSettings({ trip, onSave, onClose }) {
  const [title, setTitle] = useState(trip.title);
  const [budget, setBudget] = useState(trip.budget);
  function submit(e) { e.preventDefault(); if (title.trim() && budget !== "" && Number(budget) >= 0) onSave({ title: title.trim(), budget: Number(budget) }); }
  return <Modal title="Trip settings" onClose={onClose}><form className="space-y-3" onSubmit={submit}><label className="field">Trip name<input required value={title} onChange={e => setTitle(e.target.value)} /></label><label className="field">Budget (L.E.)<input required type="number" min="0" step="0.01" value={budget} onChange={e => setBudget(e.target.value)} /></label><button className="primary" type="submit">Save settings</button></form></Modal>;
}
