# SiteForge V9 — Developer Studio

This is a consolidated source update on top of V8. No new SQL migration, API key, dependency or payment activation is required.

## Developer Studio
Open a saved visual draft in Forge Studio and click Code. This creates an independent static source copy with index.html, styles.css and script.js. Edit files with syntax colors, line numbers, snippets, keyboard undo/redo and local save. HTML and CSS are previewed automatically; JavaScript is paused until explicitly run. Stop JS stops the preview by replacing the iframe. Console shows bounded script logs and errors. Export the three files as a portable ZIP, or copy/download individual files. Reopen saved local code on the same browser/device. Reset from visual draft replaces the code copy after confirmation.

Developer Mode does not consume AI credits. During beta, available code tools are open to all authenticated website creators; the pricing comparison describes proposed future plan entitlements.

## Preview boundaries
User source is never evaluated by SiteForge's main application or server. The preview is an opaque-origin iframe sandbox with a restrictive CSP. JavaScript only runs when explicitly selected; tested parent-document and fetch access were blocked. This is not production-grade hostile code isolation: frame self-navigation, browser resource consumption and other browser behavior still need review. Use only trusted code. No public custom-code hosting, database access, arbitrary dependencies or hosted forms in the code preview.

The static copy does not exactly reproduce every visual template: illustrative images and backend-hosted forms are not exported. Developer edits are independent from the saved structured website, do not synchronize with visual editing, and do not change its live publication. The local code copy is saved in browser storage only, not the Supabase account. Data can be lost when browser storage is cleared, so export the ZIP. Local data is accessible to people with access to this browser profile. Do not put secrets in the editor.

## Future development
Custom-code publishing requires a separate hosting origin, resource/abuse isolation, security review and a persistence model. Actual multi-file frameworks/package installation, true autocomplete, AI-assisted debugging, GitHub sync, team editing, paid entitlements and custom domains remain planned.

## Validation
Local browser testing with mocked auth/project backend verified HTML/CSS editing, JS pause/run/stop, console output, denied parent access/fetch, ZIP integrity and changed file contents, undo/redo, local save/reopen and mobile layout. No production requests or live paid AI usage were made.
