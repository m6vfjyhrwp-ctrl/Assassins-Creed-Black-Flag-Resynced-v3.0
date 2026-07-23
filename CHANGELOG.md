# Changelog

## 3.0.0 — Flagship Map-First Release

### Map and filtering
- Made the Caribbean map the primary application surface.
- Added immersive full-screen map mode with safe-area-aware floating controls.
- Added a centralized visible-location dataset used by the map, location directory, progress calculations, search and route candidates.
- Selecting a single category now hides every unrelated marker and directory record.
- Added multi-category filtering, region filtering, hide-completed, favorites, incomplete, discovered, verified and legacy filters.
- Added responsive marker clustering at low zoom levels.
- Added marker focus and sensible zoom when opening search, progress or log-linked locations.

### Routing
- Routes are automatically restricted to currently visible filtered locations.
- Added visible-incomplete, all-visible, visible-favorites and manual-selection sources.
- Added nearest-first, shortest-practical and custom-order strategies.
- Added numbered route markers, reverse route, stop removal, distance estimate and approximate sailing effort.
- Filter changes safely remove route stops that are no longer visible.
- Added Jackdaw readiness warnings for route objectives.

### Location experience
- Added collapsible, half-height and full-height location bottom sheets.
- Added swipe and handle controls for resizing the sheet.
- Added route and manual-route actions, progress state, favorites, notes and checklists in the sheet.
- Explorer Mode now conceals detailed location information until discovery.

### Persistence and PWA
- Preserved the `acbf-companion-m3` storage key and user-data version.
- Backup export now includes filters, routes, settings and manual route selections.
- Import validation preserves existing data on failure.
- Added separate progress reset, settings reset and full app reset.
- Updated the service-worker cache and update notification behavior.
