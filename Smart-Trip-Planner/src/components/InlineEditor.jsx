import { useState } from "react";
export default function InlineEditor({ title, onSave }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(title);
  function submit(e) { e.preventDefault(); if (value.trim()) { onSave(value.trim()); setEditing(false); } }
  return editing ? <form onSubmit={submit} className="flex flex-wrap gap-1"><input aria-label="Day name" value={value} onChange={e => setValue(e.target.value)} required className="min-w-0 w-full" /><button type="submit">Save</button><button type="button" onClick={() => setEditing(false)}>Cancel</button></form> : <div className="flex items-center gap-2 flex-wrap"><h2 className="font-bold text-lg break-all">{title}</h2><button aria-label={`Rename ${title}`} onClick={() => { setValue(title); setEditing(true); }}>Rename</button></div>;
}
