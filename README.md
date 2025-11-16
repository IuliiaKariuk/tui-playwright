# TUI.nl Playwright Automation (TypeScript)

Automation exercise demonstrating E2E tests for https://www.tui.nl/h/nl using TypeScript, Playwright and the Page Object Model.

## Prerequisites

- Node.js 18+ (npm 10+)
- Git

## Installation

```bash
npm install
npx playwright install
```

## Running tests (headed by default)

The Playwright config is set to run **headed** (`headless: false`), so a browser window will always open.

Run all tests:

```bash
npx playwright test
```

Run only the booking spec:

```bash
npx playwright test tests/tui.booking.spec.ts
```

Run a single test by part of its title:

```bash
npx playwright test tests/tui.booking.spec.ts -g "Passenger details validation errors for empty fields"
```

Open the HTML report after a run:

```bash
npx playwright show-report
```

## Project structure

- `pages/` – Page Objects
- `tests/` – Test specs
- `playwright.config.ts` – Playwright configuration

## Notes

- The site is dynamic and in Dutch; selectors use roles, visible text and `data-test-id` where available.
- Tests log selected data (departure, destination, date, hotel, etc.) to the console for easier debugging.
