import { memo } from "react";
import { money, time } from "../utils/helpers.js";
function ActivityCard({ item, dayName, days, currency, onEdit, onDelete, onMove, onDrag, onDrop }) {
  return <article aria-label={item.title} className="activity" draggable onDragStart={e => onDrag(e, item.id)} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); e.stopPropagation(); onDrop(e, item.dayId, item.id); }}>
    <h3 className="font-semibold truncate" title={item.title}>{item.title}</h3>
    <p className="muted text-sm truncate">{item.tags.join(", ")}</p><p className="text-sm truncate">{time(item.duration)} · {money(item.cost, currency)}</p>
    <div className="flex gap-1 mt-2 flex-wrap"><button onClick={() => onEdit(item.id)} aria-label={`View or edit ${item.title}`}>Details</button><button onClick={() => onDelete(item.id)} aria-label={`Delete ${item.title}`}>Delete</button></div>
    <label className="field text-xs mt-2">Move to<select value={item.dayId} onChange={e => onMove(item.id, e.target.value)} aria-label={`Move ${item.title} to day`}><option value={item.dayId}>{dayName}</option>{days.filter(day => day.id !== item.dayId && !day.archived).map(day => <option key={day.id} value={day.id}>{day.title}</option>)}</select></label>
  </article>;
}
export default memo(ActivityCard);
