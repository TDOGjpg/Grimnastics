# The GRIMNASTICS — project map

The project is a static site organized in an MVC-inspired structure. Existing media and page behavior are kept, while page URLs now live under `views/`.

## Folders

- `index.html` — small root entry page that opens the view index.
- `views/` — all page HTML (the views).
- `controllers/` — shared and page-specific JavaScript behavior.
  - `main.js` — shared menu and interaction helpers.
  - `home.js` — homepage language, menu, and button behavior.
  - Other files — controllers extracted from their matching page.
- `styles/` — all CSS.
  - `main.css` — shared legacy styles and font declarations.
  - `responsive.css` — site-wide responsive rules.
  - `home.css` — homepage styles.
  - `pages/` — styles specific to each page.
  - `font/` — font files used by the stylesheets.
- `recourse/` — image, audio, and video assets.

## MVC notes

- **Views:** HTML in `views/`.
- **Controllers:** JavaScript in `controllers/`.
- **Models:** this static site has no server-side data model; media is in `recourse/`, while page content remains in its view.
- **Presentation:** CSS in `styles/`.

This layout keeps the site static and does not add a server-side router. The HTML pages link to each other in `views/`; the root `index.html` remains as the deployment entry point.

## Where to make changes

Put layout and copy changes in the relevant file in `views/`. Put page behavior in its matching controller, shared behavior in `controllers/main.js`, page styling in `styles/pages/<page>.css`, and site-wide style rules in `styles/responsive.css` or `styles/main.css`. Keep new CSS out of HTML.
