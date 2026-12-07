# I-KNOW development conventions

- Keep appliance metadata in `client/src/data`, scene rendering in `client/src/scene`, scene state and command validation in `client/src/store`, and presentation separate from 3D logic.
- Model new appliances through data and a dedicated scene implementation. Model metadata anticipates procedural and GLB sources; do not assume every appliance is a fan.
- The FastAPI app in `server/app` owns diagnostic and safety boundaries; SQLite schema is initialized at startup. Validate all scene commands at both the API and client boundary.
- Diagnostics must frame faults as possibilities, never confirmed findings. Electrical repair is virtual only; direct users to supervision or qualified technicians.
- Add meaningful tests for changed scene commands, component selection, and diagnostic safety. Run the frontend build and both test suites before committing.
- Do not connect paid AI services or add appliance categories without a clear request.
