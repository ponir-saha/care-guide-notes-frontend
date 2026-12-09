# Care Guide Notes frontend

This is a static HTML, CSS, and JavaScript frontend. No starter template or frontend framework is used.

## Local use

Set `apiBaseUrl` in `config.js` to the API URL. For local development, keep `http://localhost:4000/api`. From the project root, run `python3 -m http.server 5173 --bind 127.0.0.1 --directory frontend` and open `http://localhost:5173`.

## Static deployment

Create a static site in Vercel or Netlify with this repository's root as the project root and no build command. For Vercel, choose the **Other** framework preset and serve the repository root as the output directory. Before publishing, change `config.js` to the deployed backend URL ending in `/api`. Add the frontend origin to the backend's `CORS_ORIGIN` environment variable, then redeploy the backend if needed.

To create a separate frontend GitHub repository, initialize this folder as its own repository and push its contents. The backend folder has its own README and `.gitignore` for the matching separate repository.

This frontend is in the public [care-guide-notes-frontend repository](https://github.com/ponir-saha/care-guide-notes-frontend). Its matching API is in [care-guide-notes-api](https://github.com/ponir-saha/care-guide-notes-api).
