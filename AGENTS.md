# Manman Academy Collaboration & Design Rules

## Core Principle: Keep Child-Facing Pages Simple

In Manman Academy, always keep every screen that children see (`/play` world map, island map, lesson stages, and S1 sound toybox) calm, uncluttered, and distraction-free.

- **Minimal top-right toolbar (`.corner-tr`)**: Keep only essential child/tablet controls (`#enterFullscreenBtn`, `#mapModalBtn`, `#settingsModalBtn`). Do not add language switchers, admin shortcuts, analytics badges, or other utility buttons to the child's main canvas or top-right toolbar.
- **Tuck preferences inside Settings (`⚙️`)**: Language switching (`[中文 | EN]`), visual style, and buddy pickers belong inside the Settings modal (`#panePrefs`), keeping the main learning view clean and consistent.
- **Separate parent controls from child play**: Parent-only tips, progress analytics, error rates, family settings, and management shortcuts belong behind the Parent Gate or inside `/family` (Family Admin).

## Verification Checklist for `/play` Changes

1. Confirm `.corner-tr` contains only the essential controls (`#enterFullscreenBtn`, `#mapModalBtn`, `#settingsModalBtn`) and no added utility buttons.
2. Visually inspect a real-browser screenshot of `/play` after layout or toolbar changes.
3. Run `npm run typecheck && npm test` before reporting completion.

## Changelog

| # | Date | Change |
| --- | --- | --- |
| 1 | 2026-12-30 | Established child-facing simplicity rule: keep `/play` uncluttered and place language switching inside Settings (`⚙️`). |
