# NeuroNest — Accessibility & Conformance

This document details the accessibility guidelines and WCAG (Web Content Accessibility Guidelines) conformance features implemented in NeuroNest.

---

## 1. Conformance Level & Standards

NeuroNest aims for **WCAG 2.1 Level AA** conformance. The application ensures that students using assistive technologies or keyboard-only inputs can navigate and use the platform seamlessly.

---

## 2. Key Accessibility Implementations

### A. Semantic HTML Structure
- Uses standard landmark tags (`<main>`, `<nav>`, `<header>`, `<footer>`) to allow screen reader users to skip straight to content areas.
- Strictly adheres to a single page-level `<h1>` hierarchy to ensure a clear document outline.

### B. Keyboard Accessibility
- All interactive controls (buttons, links, text inputs, date pickers) are focusable via the `Tab` key.
- Custom dropdowns and triggers respond to `Enter` and `Space` key actions.
- Focus rings are styled with clear high-contrast outlines to aid keyboard navigation.

### C. Screen Reader Integration & ARIA Labels
- Inputs like search fields and buttons have descriptive `aria-label` tags (e.g. `aria-label="Search for your exam"`, `aria-label="Message to NeuroBot"`).
- Toast messages, warnings, and loaders use `role="alert"` or `aria-live="assertive"` to announce text updates to users immediately.
- Lists of items use standard bullet styling and tags, with selection states declared using `aria-pressed="true|false"` or `aria-selected`.

### D. Color and Visual Accessibility
- **Contrast**: Text and graphic details use high-contrast combinations that meet or exceed the WCAG AA minimum contrast ratio of `4.5:1` (e.g. light text on deep space slate `#1A1A28` / `#12121A` backgrounds).
- **No Color-Only Cues**: Critical alerts (such as high stress or burnout notifications) use both color changes and text/icon cues (like ⚠️ symbols) to convey urgency.
- **Micro-Animations**: All page micro-animations can be disabled or bypass motion effects if the user has `prefers-reduced-motion` enabled in their browser system preferences.
