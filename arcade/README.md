# Training Arcade V7

The approved standalone portfolio lives in index.html. The previous React implementation remains in the root source tree for rollback/reference. GitHub Pages publishes arcade/dist only after real browser smoke tests succeed.

Local: cd arcade && npm install --ignore-scripts && npm run build; serve dist over HTTP. Dependencies are pinned directly. No credentials or backend are needed. SQL and Python run in browser workers; their databases are educational and temporary. The browser runtime assets are served from vendor/ relative to the project URL.
