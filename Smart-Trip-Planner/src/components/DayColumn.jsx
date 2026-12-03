import { memo, useCallback, useMemo, useState } from "react";
import InlineEditor from "./InlineEditor.jsx";
import ActivityCard from "./ActivityCard.jsx";
import { money, time, totals, matches } from "../utils/helpers.js";
const height = 178;
function DayColumn({ day, days, activities, q, tag, currency, onRename, onArchive, onAdd, onEdit, onDelete, onMove, onDrag, onDrop }) {
  const [dragOver, setDragOver] = useState(false);
  const [scrollState, setScrollState] = useState({ key: "", top: 0 });
  const filterKey = `${q}|${tag}`;
  const scroll = scrollState.key === filterKey ? scrollState.top : 0;
  const sum = useMemo(() => totals(activities), [activities]);
  const filtered = useMemo(() => activities.filter(item => matches(item, q, tag)), [activities, q, tag]);
  const virtual = activities.length > 30 && filtered.length > 30;
  const start = virtual ? Math.min(Math.max(0, Math.floor(scroll / height) - 3), Math.max(0, filtered.length - 8)) : 0;
  const end = virtual ? Math.min(filtered.length, start + 10) : filtered.length;
  const cards = filtered.slice(start, end);
  const dropCard = useCallback((e, target, before) => { setDragOver(false); onDrop(e, target, before); }, [onDrop]);
  function drop(e) { e.preventDefault(); setDragOver(false); onDrop(e, day.id); }
  return <section aria-label={day.title} className={`day ${dragOver ? "drop-active" : ""}`} onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={e => { if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) setDragOver(false); }} onDrop={drop} onDragEnd={() => setDragOver(false)}>
    <div className="p-3 border-b border-slate-300 dark:border-slate-600"><InlineEditor title={day.title} onSave={value => onRename(day.id, value)} /><p className="muted text-sm mt-2">{sum.count} activities · {time(sum.duration)} · {money(sum.cost, currency)}</p>{sum.duration > 720 && <p role="status" className="warning mt-1">Overpacked Day</p>}<div className="flex gap-2 mt-2"><button onClick={() => onAdd(day.id)}>Add activity</button><button onClick={() => onArchive(day.id)} aria-label={`Archive ${day.title}`}>Archive</button></div></div>
    {!filtered.length ? <p className="muted p-4">{activities.length ? "No matching activities." : "No activities yet. Add one or drop a card here."}</p> : <div className="p-2" key={filterKey} style={virtual ? { maxHeight: 530, overflowY: "auto" } : {}} onScroll={e => setScrollState({ key: filterKey, top: e.currentTarget.scrollTop })} role="region" aria-label={`Activities in ${day.title}`} tabIndex={virtual ? 0 : undefined}>
      {virtual && <div style={{ height: start * height }} aria-hidden="true" />}
      {cards.map(item => <div key={item.id} style={virtual ? { height } : {}} className="pb-2"><ActivityCard item={item} dayName={day.title} days={days} currency={currency} onEdit={onEdit} onDelete={onDelete} onMove={onMove} onDrag={onDrag} onDrop={dropCard} /></div>)}
      {virtual && <div style={{ height: (filtered.length - end) * height }} aria-hidden="true" />}
    </div>}
    {virtual && <p className="muted text-xs px-3 pb-2">Showing {start + 1}–{end} of {filtered.length}. Scroll to see more.</p>}
  </section>;
}
export default memo(DayColumn);
