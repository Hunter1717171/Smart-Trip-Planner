import { useMemo, useRef } from "react";
import DayColumn from "./DayColumn.jsx";
const empty = [];
export default function ItineraryBoard({ trip, ...props }) {
  const previous = useRef(new Map());
  const grouped = useMemo(() => {
    const groups = new Map();
    for (const item of trip.activities) {
      if (!groups.has(item.dayId)) groups.set(item.dayId, []);
      groups.get(item.dayId).push(item);
    }
    for (const [key, list] of groups) {
      const old = previous.current.get(key);
      if (old && old.length === list.length && old.every((item, i) => item === list[i])) groups.set(key, old);
    }
    previous.current = groups;
    return groups;
  }, [trip.activities]);
  const active = trip.days.filter(day => !day.archived);
  return <main id="workspace"><h2 className="text-xl font-semibold mb-3">Itinerary</h2>{!active.length && <p className="panel p-4">No active days. Add a day to start planning.</p>}<div className="board">{active.map(day => <DayColumn key={day.id} day={day} days={trip.days} activities={grouped.get(day.id) || empty} {...props} />)}</div>{trip.days.some(day => day.archived) && <details className="panel p-3 mt-4"><summary>Archived days</summary>{trip.days.filter(day => day.archived).map(day => <div className="flex items-center justify-between mt-2" key={day.id}><span>{day.title}</span><button onClick={() => props.onRestore(day.id)}>Restore</button></div>)}</details>}</main>;
}
