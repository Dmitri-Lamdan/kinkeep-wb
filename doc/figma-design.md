# Loading Process — Figma Design Brief

Use this brief to recreate the current **Objects Manager** interface in Figma. It describes the existing React and Material UI screen; it is a design handoff, not an importable Figma file.

## Product screen

**Screen:** Objects Manager  
**Purpose:** Find and filter managed objects, select one, and inspect its details and related records.

## Desktop layout

Create a desktop frame at **1440 × 1000 px**.

1. Set the page background to `#f5f5f5` and use 24 px outer padding.
2. At the top, place the Loading Process wordmark on the left, with the app version beside it.
3. Place the filter controls to the right of the heading:
   - First row: **Filter Type** and **Filter Status** selects.
   - Second row: labeled **Search** field and primary **Add Object** button.
4. Below the header, create a two-column content area with a 16 px gutter:
   - Left column: about one third of the available width.
   - Right column: about two thirds of the available width.
5. Use a white card for each column. The cards should align at the top and fill the available content height.

## Main content

### Objects card

- Heading: **Objects**
- Muted supporting text: `Loaded from GET /v1/objects`
- A compact legend for Calendar, Mileage, Event, Combined, and Other, each paired with its type icon.
- A dense selectable list. Each row shows the object name and a secondary summary with its type icon and available status/value or service information.
- Make the selected row visibly distinct using the primary color or a light primary-tinted background.
- When the current filters match nothing, show: `No objects match the current filters.`

### Object Details card

- Heading: **Object Details**
- Show four tabs: **Details**, **Events (count)**, **Intervals (count)**, and **Service tasks (count)**.
- The Details tab displays the selected object’s name, type, status, current value, next service date, created/updated dates, last change, and ID. Keep the ID visually secondary.
- Events, intervals, and service tasks use compact tables with clear column headings.
- With no selection, show: `Select an object to view details.`
- With no related records, show a short empty-state message in the selected tab.

## Add Object dialog

Open this modal from the **Add Object** button; keep the Objects Manager visible behind it.

- Title: **Add Object**
- Labeled fields: **Name**, **Type**, **Status**, **Current value**, and **Next service date**.
- Use selects for Type and Status. Status defaults to `active`; Next service date is optional.
- Footer actions: **Cancel** and primary **Save**.
- Include designs for validation helper text, a duplicate-name error on Name, a general request error, and a submitting/disabled Save state.
- Preserve entered values when displaying a submission error.

## Visual style

Use the existing project theme:

| Token | Value |
| --- | --- |
| Primary | `#1976d2` |
| Secondary | `#9c27b0` |
| Page background | `#f5f5f5` |
| Font | Roboto, sans-serif |
| Base font size | 14 px |

Use Material UI-like controls: modest corner radii, restrained elevation, thin neutral borders, clear focus/selected states, and compact spacing. Keep text and labels readable; do not use placeholder-only field labels.

## Responsive behavior

- At desktop widths, keep the list and details side by side, with the list narrower than the details panel.
- At narrower widths, stack the Objects card above Object Details.
- Allow the heading and controls to wrap. Keep filter fields and action buttons usable without horizontal page scrolling.
- Tabs may scroll horizontally when their labels do not fit.

## Include these Figma frames or variants

1. **Default:** objects loaded, first object selected, Details tab active.
2. **No selection:** Objects list visible and the details empty state shown.
3. **No matches:** Objects empty state shown after filtering.
4. **Loading:** centered progress indicator in the content area.
5. **Load error:** error message with a Retry action.
6. **Add Object:** modal with empty fields.
7. **Add Object validation/error:** invalid field helper text or request error visible.

## Figma usage

Figma does not natively import Markdown as editable design layers. Use this file as the design specification while building frames and components in Figma. If using a Markdown-to-design plugin or an AI design feature, provide the brief as its input and review the result against the layout and states above; imported output may need manual refinement.

## Existing product references

- [Layout and interaction behavior](./layout.md)
- [Component responsibilities](./components.md)
- [Theme tokens](./theme.md)
- [CSS and Material UI styling](./styles.md)
- [API data and endpoint details](./api.md)
