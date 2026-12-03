import { money } from "../utils/helpers.js";
export default function Header({ title, budget, totals, currency, theme, setTheme, setCurrency, online, pending, paused }) {
  const percent = budget > 0 ? Math.min(100, totals.cost / budget * 100) : 0;
  return <header className="panel p-4 mb-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-bold">Smart Trip Planner</h1><p className="muted">{title}</p></div>
      <div className="flex flex-wrap gap-2 items-center"><span className="muted text-sm" role="status">{online && !paused ? "Online" : "Offline"} · {pending ? `${pending} pending` : "All changes synced"}</span><label>Currency <select value={currency} onChange={e => setCurrency(e.target.value)}><option>L.E.</option><option>USD</option><option>EUR</option></select></label><button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Light mode" : "Dark mode"}</button></div>
    </div>
    <div className="grid sm:grid-cols-3 gap-3 mt-4"><div className="stat"><span>Trip budget</span><strong>{money(budget, currency)}</strong></div><div className="stat"><span>Estimated spend</span><strong>{money(totals.cost, currency)}</strong></div><div className="stat"><span>Total activities</span><strong>{totals.count}</strong></div></div>
    <progress className="w-full mt-3" aria-label="Budget used" max="100" value={percent} />
    <p role="status" className={totals.cost > budget ? "warning" : "muted"}>{totals.cost > budget ? `Budget exceeded by ${money(totals.cost - budget, currency)}` : `${money(budget - totals.cost, currency)} remaining`}</p>
  </header>;
}
