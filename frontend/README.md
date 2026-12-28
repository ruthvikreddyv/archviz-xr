# ArchViz-XR frontend

The React and Vite interface handles diagram upload, graph exploration, and contextual questions. It embeds the Three.js viewer served by the backend.

## Run locally

Start the FastAPI server on port 8000 using the [project guide](../README.md#run-locally). Then run the following from the repository root with Node.js 22.

~~~bash
cd frontend
npm ci
npm run dev
~~~

Open [the local app](http://localhost:5173). Development requests default to `http://localhost:8000`. Set `VITE_ARCHVIZ_API_URL` in `frontend/.env.local` if you use a different backend URL. The production default is `/api`. Run `npm run build` to generate `dist/`.

| Source | What to edit |
| --- | --- |
| [src/app/App.tsx](src/app/App.tsx) | Application entry component |
| [src/app/Studio.tsx](src/app/Studio.tsx) | Workspace and diagram interaction |
| [src/app/lib/api.ts](src/app/lib/api.ts) | API base URL and graph contract types |
| [ATTRIBUTIONS.md](ATTRIBUTIONS.md) | Third-party asset and UI attributions |

[Original Figma design](https://www.figma.com/design/mOB3tC8UXel137f0WWm1FM/Futuristic-UI-UX-for-ArchViz-XR)
