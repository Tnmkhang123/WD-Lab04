# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **ReadNest-extended:** Individual readers managing a personal book collection—tracking what they want to read, logging reading progress while reading, rating finished books, and discovering new titles to add.
- **RecipeBox:** Home cooks managing a personal recipe collection—searching dishes by name or ingredient, filtering by meal type, difficulty, and favorites, logging new or edited recipes, and importing dish ideas from an external recipe database.
- **Evaluator / Course Reviewer:** Web Design instructor reviewing `WD-Lab04` via browser (desktop and mobile viewports), DevTools (Console, Network, Application), report documentation, and GitHub commit history.

## Product Purpose

Provide a pair of client-side personal collection management web applications (`ReadNest-extended/` and `RecipeBox/`) for the **WD-Lab04 — JavaScript, DOM, Events & API** practical lab. Success means both apps manage all state in JavaScript from a single source of truth, render dynamically without hardcoded HTML cards, handle forms and asynchronous external APIs cleanly with loading/error/empty states, persist edits in `localStorage`, and pass desktop, mobile (`≤ 400px`), and zero-console-error verification.

## Positioning

Both applications demonstrate a pure, zero-dependency Vanilla JavaScript architecture (`state → render → events → external data`) running directly in the browser via a local HTTP server (XAMPP / Live Server), pairing offline-first `localStorage` persistence with live no-key public REST APIs (Open Library for books, TheMealDB for recipes).

## Operating Context

- Served locally via XAMPP (`http://localhost/WD-Lab04/...`) or Live Server (never via `file://`, because `fetch()` requires HTTP).
- Repository layout: shared root `WD-Lab04/` containing `ReadNest-extended/` (Part 1, completed) and `RecipeBox/` (Part 2, planned).
- Used and demonstrated on desktop browsers and mobile viewports (`390px–400px`) alongside Chrome/Edge DevTools.

## Capabilities and Constraints

- **Strict Vanilla stack:** Plain HTML, CSS, and Vanilla JavaScript only — no jQuery, React, Vue, Bootstrap JS, or any third-party JS framework/library.
- **Data & persistence:** Initial seed data loaded via `fetch` + `async/await` (with `res.ok` check and `try...catch`) from local JSON (`data/books.json` for ReadNest; `data/recipes.json` with ≥ 10 recipes for RecipeBox), persisted via `localStorage` (`JSON.stringify` / `JSON.parse`), with a reset-to-default control.
- **ReadNest-extended (Part 1 — implemented):** Full base CRUD, search, filter, sort, `<dialog>` detail modal, form validation (`novalidate` + `FormData`), Open Library API integration, plus 8 extended features: dark mode persistence (F1), inline reading progress `+10 pages` / page input auto-completing to done (F2), `/` & `Esc` keyboard shortcuts (F3), 300ms debounced search (F4), 8-per-page pagination (F6), 5-second undo delete toast (F7), JSON export/import (F8), and dynamic category bar chart (F9).
- **RecipeBox (Part 2 — planned):** Must satisfy FR01–FR12 and Section 2.3 technical criteria (≥ 10 recipes in `data/recipes.json`, `formatTime`, stats, search by name or ingredient, category/difficulty/favorites filters, sort, favorite toggle, `<dialog>` detail with `<ul>` ingredients, textarea per-line ingredients + servings slider form with ≥ 4 validated fields, CRUD + `localStorage` + reset, and TheMealDB public API search up to 8 results with `/preview` thumbnails).
- **Language:** Vietnamese UI copy and validation messages (English data values allowed when returned from Open Library / TheMealDB APIs).

## Brand Commitments

- **Application names:** `ReadNest` (`ReadNest-extended/`) and `RecipeBox` (`RecipeBox/`).
- **Voice:** Clear, direct, friendly Vietnamese suitable for personal productivity tools and course demonstration.

## Evidence on Hand

- `ReadNest-extended/data/books.json` — 10 seeded Vietnamese and international books (initial stats: 10 total, 3 reading, 4 done, 4.3 avg rating).
- `ReadNest-extended/index.html`, `ReadNest-extended/styles.css`, `ReadNest-extended/js/app.js` — Verified running app on XAMPP (`http://localhost/WD-Lab04/ReadNest-extended/`).
- `RecipeBox/` — Not yet created; `data/recipes.json` (≥ 10 real recipes) will be authored during Part 2 implementation. Do not fabricate user reviews, ratings claims, or external endorsements.

## Product Principles

1. **Single source of truth:** Keep application data in a JavaScript array and always derive DOM lists, statistics, charts, and pagination from it.
2. **Resilient async states:** Every network request (local JSON or public API) visibly communicates loading, empty, and recoverable error states without crashing the rest of the app.
3. **Immediate, forgiving feedback:** Inline form validation clears as users fix inputs, destructive actions require confirmation (and support undo where applicable), and all user-supplied text is HTML-escaped before insertion.
4. **Zero-dependency clarity:** Keep HTML, CSS, and Vanilla JS readable, modular, and self-contained so every function and event flow can be explained and debugged directly in DevTools.
