# Smart Trip Planner

SW302 – User Interface Development, Assignment 3

A React single-page application for organizing trip days, activities, time and costs. The backend is simulated with Mock Service Worker.

## Setup

Use Node.js 20 or 22 and npm. Open the folder containing `package.json`.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The install step creates the MSW worker in `public`. For a production build and offline reload testing:

```bash
npm run lint
npm test
npm run build
npm run preview
```

Open the preview URL while online once before testing an offline reload. A first-ever visit needs the application files to be downloaded. Use the same browser and origin when testing persistence. For formatting, run `npm run format`.

## Usage

Add or rename days, add activities with title, notes, minutes, cost and categories, then move cards by dragging or by selecting another day on the card. Trip settings changes the title and budget. Archived days can be restored. Search and category filters are saved in the URL. The testing tools include a server response selector, simulated offline mode, an accessibility audit and a button to replace the current trip with 520 sample activities (confirmation required).

Ctrl/Cmd+Z undoes, Ctrl/Cmd+Y redoes, and Ctrl/Cmd+N adds an activity when focus is outside form controls. Costs are entered and stored in Egyptian pounds. The USD and EUR display conversions use fixed demonstration rates (50 and 55 L.E. respectively), not live exchange rates.

## Architecture and engineering trade-offs

The application is divided into small components instead of putting the whole interface in one file. App coordinates the header, toolbar, board and modal visibility. ItineraryBoard groups activities by day and sends each group to DayColumn. ActivityCard displays an individual activity and provides buttons and a select input for keyboard-friendly editing, deletion and movement. InlineEditor handles day renaming. A shared dialog component provides focus management and Escape handling for the forms and confirmation windows.

TripProvider owns the global trip state using Context and useReducer. Day and activity changes go through reducer actions. The trip contains a list of day objects and a list of activity objects. Each activity stores its day identifier, and ordering is represented by its position in the list. UUIDs remain stable during editing and movement. Local component state is used for input values, dialog visibility, theme, currency and drag highlights. This keeps temporary interface details separate from the saved trip. LocalStorage is simpler than IndexedDB for this project's small data volume, although storage size and synchronous writes limit its usefulness for much larger datasets.

Search and category filters are read from URLSearchParams initially and written back when they change. A popstate listener restores filters when browser navigation changes the URL. Filters only affect presentation, not the trip data or budget calculations. The application uses fixed display currency rates rather than depending on a live exchange service. Archived days are excluded from active totals and can be restored without deleting their activities.

The reducer keeps the acknowledged server state, the optimistic view and a queue of pending patches. A local action changes the optimistic view immediately. The provider sends one pending request at a time through fetch, intercepted by MSW. A successful response updates the acknowledged state. On a 500 response, the failed patch is removed and the view is rebuilt from the acknowledged state plus remaining patches. This avoids blindly restoring an old snapshot and losing unrelated later edits. Undo and redo store forward and reverse patches. A conflict response opens a comparison dialog and lets the user choose the local or server version. History is cleared after a rejected mutation or accepting the server version to avoid applying outdated inverse patches. The queue is saved locally and retried when connectivity returns or the periodic timer runs. MSW uses separate local storage as a mock server, not a real shared backend.

Performance is addressed with memoized cards, stable callbacks and derived totals. The board reuses unchanged activity groups where possible. Long columns render a limited window of cards rather than the full list. This fixed-height approach is easier to understand than variable-height measurement, but it requires compact cards and a scrollable region. Lazy imports keep the two larger dialogs out of the initial entry chunk. The production worker caches the application shell and generated chunks for offline reload after an initial online visit.

One specific debugging challenge was preserving later edits during a failed optimistic request. Restoring the snapshot taken before the failed request would also remove an independent budget edit made afterward. The reducer was changed to keep a confirmed base and replay only pending patches. A Node test verifies that the rejected activity disappears while the later budget change remains. Changes that depend on a rejected creation cannot be preserved as independent objects. The implementation favors understandable data structures and explicit actions over adding a state-management library.

## Submission evidence

See `docs/TESTING.md` for the actual checks to perform and the required evidence. The Node tests exercise the reducer and helpers without installing dependencies. Browser, ESLint, axe and Vite results must be collected on a machine with npm access. No success screenshots or profiler results are included without actual execution.
