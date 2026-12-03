# Testing and submission evidence

## Required files to collect

- `accessibility-report.json`: start the app, expand Testing tools and select Run accessibility audit. Save the downloaded JSON in this directory. Check that no violation has impact `critical` or `serious`. Test both themes and dialogs using the axe browser extension or the browser console if available; the in-app button audits the current main page.
- `performance.png` or React Profiler export: use Seed 520 activities (confirm), wait for the sync queue to clear, then record using Chrome DevTools Performance or React DevTools Profiler. Scroll a long column, edit one activity and type a search. Save a real trace or screenshot here.
- `performance-analysis.md`: write a 150–250 word analysis based on the recorded trace. Use `performance-notes.md` as a guide, not as a measured report.
- `build-output.png`: run `npm run build` and capture the terminal showing successful output, including the separate ActivityDetailModal and ConflictModal chunks.

## Manual checks

1. Add a day, rename it, add an activity, edit it and delete it after confirming. Archive and restore a day. Refresh and verify stored data.
2. Set a small budget and add a costly activity. Confirm live budget warning and daily totals. Enter duration 721 and check Overpacked Day. Change currency and theme.
3. Search for a title and select a category. Refresh the page and open the same URL in a new tab to verify filters.
4. Drag activities within one day and across days. Use the Move to select without a mouse. Check totals in both columns.
5. Make several edits and use Undo and Redo repeatedly, with toolbar buttons and shortcuts. Confirm that shortcuts do not override typing in inputs.
6. Under Testing tools, choose HTTP 500 error, edit an activity, observe immediate totals, then confirm rollback and error toast. Switch to Success afterward.
7. Choose HTTP 409 conflict and edit an existing activity. Compare values and test both Keep My Version and Use Server Version in separate attempts. Return to Success.
8. Turn on Simulate offline, add two activities and refresh. The saved queue should remain. Turn simulation off and wait for synchronization. Also test actual browser offline mode and reconnect. Test offline reload using the production preview after an online visit, not the Vite dev server.
9. Seed 520 activities and wait for sync. Check that long columns show a small number of cards and more become visible while scrolling. Check that filtered results can be reached.
10. Tab through the interface and dialogs, test Shift+Tab and Escape, and confirm focus returns to the previous control. Check accessibility in both themes.
11. Run `npm run lint`, `npm test`, `npm run build`, and `npm run preview`.

## Git

Create a repository named `Smart-Trip-Planner`. Do not commit node_modules or dist. Commit package-lock.json after npm install. Commit the implementation and then the actual evidence separately with descriptive messages. Do not invent a development history or test results.
