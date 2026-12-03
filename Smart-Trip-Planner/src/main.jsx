import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import TripProvider from "./context/TripProvider.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { worker } from "./mocks/browser.js";
import "./index.css";
const root = createRoot(document.getElementById("root"));
async function start() {
  root.render(<main className="p-5" aria-busy="true"><h1>Loading planner...</h1><div className="skeleton" /><div className="skeleton" /></main>);
  try { await worker.start({ onUnhandledRequest: "bypass", serviceWorker: { url: "/mockServiceWorker.js" } }); } catch (error) { console.error("Mock service unavailable", error); }
  root.render(<React.StrictMode><ErrorBoundary><TripProvider><App /></TripProvider></ErrorBoundary></React.StrictMode>);
}
void start();
