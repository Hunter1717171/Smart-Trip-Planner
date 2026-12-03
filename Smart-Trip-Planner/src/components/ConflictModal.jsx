import Modal from "./Modal.jsx";
import { same } from "../utils/helpers.js";
export default function ConflictModal({ conflict, resolve, onClose }) {
  const { local, server, job } = conflict;
  const rows = [];
  for (const field of ["days", "activities"]) {
    const patch = job.patch[field];
    if (!patch) continue;
    const ids = [...new Set([...patch.change.map(item => item.id), ...patch.remove])];
    for (const id of ids.slice(0, 12)) {
      const mine = local[field].find(item => item.id === id);
      const theirs = server[field].find(item => item.id === id);
      for (const name of field === "days" ? ["title", "archived", "version"] : ["title", "notes", "duration", "cost", "dayId", "tags", "version"]) {
        const format = (value, trip) => name === "dayId" ? trip.days.find(day => day.id === value)?.title || value : Array.isArray(value) ? value.join(", ") : String(value ?? "Not present");
        rows.push({ key: `${id}-${name}`, name: `${mine?.title || theirs?.title || field}: ${name}`, mine: format(mine?.[name], local), theirs: format(theirs?.[name], server), different: !same(mine?.[name], theirs?.[name]) });
      }
    }
  }
  for (const name of ["title", "budget"]) if (Object.hasOwn(job.patch, name) || !same(local[name], server[name])) rows.push({ key: name, name, mine: local[name], theirs: server[name], different: !same(local[name], server[name]) });
  return <Modal title="Version conflict" onClose={onClose}><p className="mb-3">Compare your changes with the server version.</p><div className="overflow-auto max-h-80"><table className="w-full text-sm"><thead><tr><th scope="col">Field</th><th scope="col">My version</th><th scope="col">Server version</th></tr></thead><tbody>{rows.map(row => <tr key={row.key} className={row.different ? "difference" : ""}><th scope="row">{row.name}{row.different ? " (changed)" : ""}</th><td>{row.mine}</td><td>{row.theirs}</td></tr>)}</tbody></table></div><div className="flex gap-2 flex-wrap mt-4"><button className="primary" onClick={() => resolve(true)}>Keep My Version</button><button onClick={() => resolve(false)}>Use Server Version</button><button onClick={onClose}>Decide later</button></div></Modal>;
}
