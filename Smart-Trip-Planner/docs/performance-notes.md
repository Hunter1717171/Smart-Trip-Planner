# Performance analysis guide

The implementation seeds 520 activities across ten days. A column with more than thirty matching cards uses fixed-height windowing, limiting the rendered cards to a small range. The board groups the data by day and tries to reuse unchanged groups. React.memo is used for cards and columns; callback props are stabilized with useCallback. Totals and filters use useMemo, and the two larger dialogs are loaded lazily.

Record the actual render trace before completing the required 150–250 word analysis. Include the tested browser, the number of activities, the measured render or commit duration if available, and the interaction that produced the slowest update. Compare the visible DOM card count with the total number of activities. Explain whether editing a single activity caused sibling cards to render and whether a search updated all visible columns. Discuss fixed-height windowing, the cost of filtering, and the synchronous local storage writes. Mention one limitation that the recording reveals and a realistic improvement.

This is a guide to the required report, not a substitute for the actual measurements.
