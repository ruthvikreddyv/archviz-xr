# ArchViz-XR

ArchViz-XR turns diagrams from research papers into interactive 3D graphs. Upload an image or PDF, inspect the extracted concepts and relationships, and use the viewer, questions, and quiz to explore the result.

[Open the web app](https://archviz-xr-nlp.vercel.app/) · [Frontend guide](frontend/README.md) · [Design decisions](DECISIONS.md)

## What happens after an upload

~~~mermaid
flowchart TD
    A["Diagram image or PDF"] --> B["Text and layout extraction"]
    B --> C["Concepts and relationships"]
    C --> D["Graph with 3D coordinates"]
    D --> E["Three.js and WebXR viewer"]
    D --> F["Questions and quiz"]
~~~

The FastAPI backend returns a shared graph contract containing nodes, edges, an explanation, and quiz items. NetworkX computes the node layout. Groq enrichment is optional for local development. The rule-based pipeline can produce a graph without a Groq key. Review extracted nodes and inferred links against the source diagram before relying on them.

## Run locally

Use Python 3.12 and Node.js 22. Install Tesseract OCR and put it on your PATH, or set `TESSERACT_CMD` to its executable path. Run the backend from the repository root.

~~~bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m spacy download en_core_web_sm
python precache_demo.py transformer.jpeg
python -m uvicorn backend.server:app --reload --port 8000
~~~

Optional Groq setup uses `.env.example` as a template for a local `.env`. On Windows PowerShell, activate the environment with `.venv\Scripts\Activate.ps1`.

In a second terminal, start the frontend.

~~~bash
cd frontend
npm ci
npm run dev
~~~

Open [the frontend](http://localhost:5173), use the Transformer demo, or upload a diagram. The [API docs](http://localhost:8000/docs) and [standalone graph viewer](http://localhost:8000/ar/index.html) are served by the backend.

## API and pipeline

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | Check that the backend is responding |
| `GET /demo` | Load the Transformer example from the demo cache |
| `POST /analyze` | Analyze a multipart upload with a `file` field |
| `GET /contract` | Load the bundled graph, or the latest graph in explicitly enabled local sharing mode |
| `POST /voice-query` | Ask a question with the active node and contract as context |

~~~bash
curl -F "file=@transformer.jpeg" http://localhost:8000/analyze
python main.py transformer.jpeg
python -m pytest
~~~

| Path | Contents |
| --- | --- |
| [pipeline/](pipeline/) | Extraction, graph cleaning, enrichment, layout, and question handling |
| [backend/server.py](backend/server.py) | FastAPI routes and static viewer |
| [frontend/](frontend/) | React and Vite interface |
| [archviz-ro/](archviz-ro/) | Three.js and WebXR viewer assets |
| [tests/](tests/) | Pipeline tests |

An uploaded diagram is available in the current browser’s workspace. The standalone API serves the bundled demo by default. Set `ARCHVIZ_SHARED_LOCAL_CONTRACT=1` only for private single-user local use if you need the older shared-file workflow. Leave it disabled on shared or remotely accessible servers.

## Team

Built for VISIONARY Hackathon 2.0, Education + Open Innovation. Ru led the NLP and AI pipeline, Ro led XR visualization, As led the backend and adaptive engine, and Ba led UI integration and documentation.
