# Care Guide Notes frontend

This is a static HTML, CSS, and JavaScript frontend. No starter template or frontend framework is used.

## Local use

The deployed configuration points to `https://care-guide-notes-api-t2i2.onrender.com/api`. For a local Docker run, change `apiBaseUrl` in `config.js` to `http://localhost:4000/api`. From the project root, run `python3 -m http.server 5173 --bind 127.0.0.1 --directory frontend` and open `http://localhost:5173`.

## Static deployment

This repository is deployed as a Render static site at [care-guide-notes-frontend.onrender.com](https://care-guide-notes-frontend.onrender.com). It serves the repository root with no build command. The API's `CORS_ORIGIN` must be set to that exact origin.

This frontend is in the public [care-guide-notes-frontend repository](https://github.com/ponir-saha/care-guide-notes-frontend). Its matching API is in [care-guide-notes-api](https://github.com/ponir-saha/care-guide-notes-api).
