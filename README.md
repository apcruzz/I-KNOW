# I-KNOW

I-KNOW is an interactive appliance learning prototype. Phase 1 focuses on a generic pedestal fan and a safe, virtual learning experience.

## Run locally

Requires Node.js 18+ and Python 3.10+.

```sh
npm install
python3 -m venv .venv
source .venv/bin/activate
pip install -r server/requirements.txt
uvicorn app.main:app --app-dir server --reload
```

In another terminal run `npm run dev`, then open the URL printed by Vite. The Vite server proxies `/api` to FastAPI on port 8000. SQLite is initialized automatically in `server/iknow.db`.

Run checks with `npm run build`, `npm test`, and `PYTHONPATH=server pytest server/tests`.

## Explore

Drag to orbit, scroll to zoom, and right-drag to pan. Select a part in the library or on the model. Adjust the exploded-view slider, reassemble, reset the scene, and choose a fan speed. Ask the mock assistant a question; it may select a relevant part. Dashboard, library, repair and progress pages provide entry points to the first learning experience.

## Architecture and limitations

The frontend uses React, TypeScript, Vite, Tailwind, Zustand, React Three Fiber and Drei. The UI uses reusable, locally styled components following shadcn/ui principles; it does not include the full shadcn component registry. Appliance metadata and scene state are separate from the procedural scene. Model metadata has a GLB source option for a future loader; GLB import is not implemented yet. The FastAPI mock service uses validated scene commands and SQLite schema foundations. It does not call an AI provider. Progress is a placeholder and is not persisted.

The fan is an illustrative mechanical model: proportions, grille structure, motor internals, airflow and blade motion are simplified, and the exploded arrangement is conceptual rather than an assembly guide. The simulation does not diagnose actual appliances or model electrical behavior. Never use it as instructions for electrical repair; seek adult supervision or a qualified technician.

## Formatting

Run `npm run format` to format frontend and configuration files, and `npm run format:check` to check them. Run `black server` from the activated Python environment to format backend code. Add comments or docstrings that explain the purpose of functions and non-obvious blocks, and update them when behavior changes.
