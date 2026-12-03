export async function sendChange(job, base) {
  const response = await fetch("/api/trip", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job, base }) });
  if (response.status === 500) return { status: 500 };
  if (response.status !== 409 && !response.ok) throw new Error("Sync unavailable");
  return { status: response.status, ...(await response.json()) };
}
