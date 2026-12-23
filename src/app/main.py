"""Entrypoint to launch the kerygma web server serving `web/` at http://127.0.0.1:8000."""

import os
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from src.app.app import app  # noqa: E402
import uvicorn  # noqa: E402


def main() -> None:
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("src.app.app:app", host=host, port=port, reload=True)


if __name__ == "__main__":
    main()
