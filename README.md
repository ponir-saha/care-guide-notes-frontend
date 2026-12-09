# Care Guide Notes Frontend

Static browser client for the Care Guide Notes assessment. It uses HTML, CSS, and plain JavaScript with no frontend framework or starter template.

## Hosted demo

- **Website:** [care-guide-notes-frontend.onrender.com](https://care-guide-notes-frontend.onrender.com)
- **API:** [care-guide-notes-api-t2i2.onrender.com](https://care-guide-notes-api-t2i2.onrender.com)
- **Backend health:** [care-guide-notes-api-t2i2.onrender.com/health](https://care-guide-notes-api-t2i2.onrender.com/health)

## Features

- Register and sign in using the API.
- Create, list, edit, and delete the signed-in user's notes.
- Use admin screens for user management, all-notes listing, and interest groups.
- Create public posts and browse a user's posts.
- Navigate paginated lists.

The frontend sends JWT bearer tokens for protected requests. Authorization is enforced by the API, not by hiding controls in the browser.

## Local development

Start the API at `http://localhost:4000` by following the backend repository's [local setup instructions](https://github.com/ponir-saha/care-guide-notes-api#local-development). Then serve this directory with a static web server. For example, from the frontend repository directory:

```bash
python3 -m http.server 5173 --bind 127.0.0.1
```

Open [http://localhost:5173](http://localhost:5173). The app selects the local API automatically when served from `localhost` or `127.0.0.1`; on the hosted site it uses the deployed API URL. To use a different API, update `apiBaseUrl` in `config.js`.

## Deployment

This repository is deployed as a Render static site. Set the publish directory to the repository root and leave the build command empty. Configure the API's `CORS_ORIGIN` to the exact frontend origin.

## Repositories

- [Frontend source](https://github.com/ponir-saha/care-guide-notes-frontend)
- [Backend API source](https://github.com/ponir-saha/care-guide-notes-api)
