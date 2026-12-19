# SpendWise — Interactive Expense Tracker

An interactive, modular personal expense tracker built with vanilla JavaScript (ES Modules), DOM manipulation, custom form validation, browser Local Storage persistence, and Fetch API (`async/await`) integration.

## Features

- **Expense Entry & Validation**: Add expenses with description, amount (INR), category, date, and optional notes. Includes real-time and submit-time validation with accessible inline error messages.
- **Expense List (Add / Edit / Delete)**: Search by description or notes, filter by category or month, sort by date or amount, edit entries via a modal dialog, and delete with confirmation.
- **Spending Dashboard**: Displays total spending, current month total, average expense, top spending category, and an interactive category-wise breakdown with an SVG donut chart and progress bars.
- **Local Storage Persistence**: Automatically saves expenses, display currency preference, and cached exchange rates to `localStorage`.
- **Fetch API Integration (`GET`, `POST`, `PUT`, `DELETE`)**:
  - Fetches live USD exchange rates via `GET` (`api.frankfurter.app` with `open.er-api.com` fallback), handling loading, HTTP status codes, and retryable error states.
  - Syncs expense CRUD operations (`GET`, `POST`, `PUT`, `DELETE`) with the included Node REST API (`/api/expenses`) when running `npm start`, or falls back to JSONPlaceholder when hosted statically.

## Project Structure

- `css/` contains the application styles.
- `js/` contains the application modules, server, and scripts.
- `data/` contains server-persisted expenses.
- `index.html` and project configuration remain at the root.

## Running Locally

Because the app uses native ES modules (`<script type="module">`), serve it over HTTP rather than opening `index.html` directly via `file://`:

```bash
npm start
# or
npm start
```

Then open `http://localhost:3000` in your browser.
