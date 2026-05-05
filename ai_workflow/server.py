"""FastAPI server — serves API and bundled React frontend."""
from __future__ import annotations

import json
import os
import shutil
import traceback
from pathlib import Path

from openai import OpenAI
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from .phase_config import PHASE_CONFIGS, PHASE_ORDER, build_prompt
from .state import (
    add_deliverable,
    get_project_context,
    mark_phase_complete,
    read_deliverables,
    read_docs,
    read_project,
    write_deliverables,
    write_project,
    write_project_files,
)

TEMPLATES_DIR = Path.home() / ".claude" / "templates"
STATIC_DIR = Path(__file__).parent / "static"

app = FastAPI(title="AI Workflow Dashboard", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Request / Response models
# ---------------------------------------------------------------------------


class InitProjectRequest(BaseModel):
    project_path: str
    name: str
    type: str = "mobile-app"
    backend: str = "Python FastAPI"
    database: str = "MySQL"


class ExecutePhaseRequest(BaseModel):
    project_path: str
    form_data: dict


class AddDeliverableRequest(BaseModel):
    project_path: str
    phase_id: str
    name: str
    description: str
    output_file: str
    required: bool = True


class ConfirmPhaseRequest(BaseModel):
    project_path: str


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------


def _get_client() -> OpenAI:
    key = os.environ.get("DEEPSEEK_API_KEY")
    if not key:
        raise HTTPException(status_code=500, detail="DEEPSEEK_API_KEY not set")
    return OpenAI(api_key=key, base_url="https://api.deepseek.com")


def _project_or_404(project_path: str) -> dict:
    project = read_project(project_path)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found. Run /api/project/init first.")
    return project


# ---------------------------------------------------------------------------
# API routes
# ---------------------------------------------------------------------------


@app.get("/api/project")
def get_project(path: str):
    """Get project state + phase statuses."""
    project = read_project(path)
    if not project:
        return {"initialized": False}
    deliverables = read_deliverables(path)
    return {"initialized": True, "project": project, "deliverables": deliverables}


@app.post("/api/project/init")
def init_project(req: InitProjectRequest):
    """Initialize a new project from template."""
    project_path = req.project_path
    template_path = TEMPLATES_DIR / req.type / "deliverables.json"

    if not template_path.exists():
        raise HTTPException(status_code=400, detail=f"Template not found: {req.type}")

    # Load template
    deliverables = json.loads(template_path.read_text(encoding="utf-8"))
    deliverables["project_name"] = req.name

    # Write project.json
    from datetime import datetime, timezone
    now = datetime.now(timezone.utc).isoformat()
    project_data = {
        "name": req.name,
        "type": req.type,
        "current_phase": "requirements",
        "tech_stack": {
            "mobile": "React Native",
            "backend": req.backend,
            "database": req.database,
            "deployment": "Docker + docker-compose + SSH + GitHub Actions",
        },
        "phases": {p: "pending" for p in PHASE_ORDER},
        "created_at": now,
        "updated_at": now,
    }
    write_project(project_path, project_data)
    write_deliverables(project_path, deliverables)

    # Create CLAUDE.md
    claude_md = Path(project_path) / "CLAUDE.md"
    claude_md.write_text(
        f"""# {req.name} — AI 开发工作流

## 项目概述
- 类型：{req.type}
- 当前阶段：需求分析
- 工作流状态：.ai-workflow/project.json

## 技术栈
- 移动端：React Native（iOS + Android）
- 后端：{req.backend}
- 数据库：{req.database}
- 部署：Docker + docker-compose + SSH + GitHub Actions

## 工作流规则
1. 每个阶段完成后必须更新 .ai-workflow/deliverables.json 中对应交付物的状态
2. 关键决策必须记录到 .ai-workflow/decisions.md
3. 未经用户确认不得推进到下一阶段
""",
        encoding="utf-8",
    )

    # Create directory structure
    for d in ["docs/requirements", "docs/architecture", "docs/testing", "docs/deployment",
              "docs/development", "backend/tests/unit", "backend/tests/integration",
              "backend/migrations", "mobile/__tests__", "deploy/nginx", ".github/workflows"]:
        (Path(project_path) / d).mkdir(parents=True, exist_ok=True)

    return {"success": True, "project": project_data, "deliverables": deliverables}


@app.get("/api/phases")
def get_phases():
    """Return phase form configs for the frontend."""
    return [
        {
            "id": cfg["id"],
            "name": cfg["name"],
            "order": cfg["order"],
            "description": cfg["description"],
            "form_fields": cfg["form_fields"],
        }
        for cfg in PHASE_CONFIGS.values()
    ]


@app.post("/api/phase/{phase_id}/execute")
async def execute_phase(phase_id: str, req: ExecutePhaseRequest):
    """Execute a phase: stream Claude output, write files, update state."""
    if phase_id not in PHASE_CONFIGS:
        raise HTTPException(status_code=400, detail=f"Unknown phase: {phase_id}")

    _project_or_404(req.project_path)
    cfg = PHASE_CONFIGS[phase_id]
    context = get_project_context(req.project_path)
    docs = read_docs(req.project_path, *cfg.get("context_docs", []))
    prompt = build_prompt(phase_id, req.form_data, context, docs)

    async def stream():
        client = _get_client()
        full_text = ""

        try:
            with client.chat.completions.create(
                model="deepseek-chat",
                max_tokens=16000,
                messages=[{"role": "user", "content": prompt}],
                stream=True,
            ) as stream_obj:
                for chunk in stream_obj:
                    delta = chunk.choices[0].delta.content or ""
                    if delta:
                        full_text += delta
                        yield f"data: {json.dumps({'type': 'text', 'content': delta})}\n\n"

            # Write files
            files_written = write_project_files(req.project_path, full_text)

            # Update phase status
            next_phase = cfg.get("next_phase")
            mark_phase_complete(req.project_path, phase_id, next_phase)

            yield f"data: {json.dumps({'type': 'done', 'files': files_written, 'next_phase': next_phase})}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

    return StreamingResponse(stream(), media_type="text/event-stream")


@app.post("/api/phase/{phase_id}/confirm")
def confirm_phase(phase_id: str, req: ConfirmPhaseRequest):
    """Mark a phase as confirmed (human gate approval)."""
    _project_or_404(req.project_path)
    cfg = PHASE_CONFIGS.get(phase_id, {})
    next_phase = cfg.get("next_phase")
    mark_phase_complete(req.project_path, phase_id, next_phase)
    return {"success": True, "next_phase": next_phase}


@app.post("/api/deliverable/add")
def api_add_deliverable(req: AddDeliverableRequest):
    """Add a new deliverable to a phase."""
    _project_or_404(req.project_path)
    deliverable = {
        "id": req.name.lower().replace(" ", "_"),
        "name": req.name,
        "description": req.description,
        "output_file": req.output_file,
        "status": "pending",
        "required": req.required,
    }
    add_deliverable(req.project_path, req.phase_id, deliverable)
    return {"success": True}


@app.get("/api/deliverable/generate")
async def generate_single_deliverable(project_path: str, deliverable_id: str):
    """Generate a single backlog deliverable on demand (SSE)."""
    _project_or_404(project_path)
    deliverables_data = read_deliverables(project_path)
    target = None
    target_phase = None
    for phase in (deliverables_data or {}).get("phases", []):
        for d in phase.get("deliverables", []):
            if d["id"] == deliverable_id:
                target = d
                target_phase = phase["id"]
                break

    if not target:
        raise HTTPException(status_code=404, detail=f"Deliverable {deliverable_id} not found")

    context = get_project_context(project_path)
    cfg = PHASE_CONFIGS.get(target_phase, {})
    docs = read_docs(project_path, *cfg.get("context_docs", []))

    docs_section = "\n".join(f"### {k}\n{v}" for k, v in docs.items())
    prompt = f"""You are a senior software engineer.

{context}

{docs_section}

Generate the following deliverable:
- **Name**: {target['name']}
- **Description**: {target['description']}
- **Output file**: {target['output_file']}

Output using this format:
<file path="{target['output_file']}">
[complete content]
</file>
"""

    async def stream():
        client = _get_client()
        full_text = ""
        try:
            with client.chat.completions.create(
                model="deepseek-chat",
                max_tokens=8000,
                messages=[{"role": "user", "content": prompt}],
                stream=True,
            ) as stream_obj:
                for chunk in stream_obj:
                    delta = chunk.choices[0].delta.content or ""
                    if delta:
                        full_text += delta
                        yield f"data: {json.dumps({'type': 'text', 'content': delta})}\n\n"

            files_written = write_project_files(project_path, full_text)

            # Mark deliverable as complete
            deliverables_data2 = read_deliverables(project_path)
            from datetime import datetime, timezone
            now = datetime.now(timezone.utc).isoformat()
            for phase in (deliverables_data2 or {}).get("phases", []):
                for d in phase.get("deliverables", []):
                    if d["id"] == deliverable_id:
                        d["status"] = "completed"
                        d["completed_at"] = now
            write_deliverables(project_path, deliverables_data2)

            yield f"data: {json.dumps({'type': 'done', 'files': files_written})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

    return StreamingResponse(stream(), media_type="text/event-stream")


# ---------------------------------------------------------------------------
# Serve React frontend (production build)
# ---------------------------------------------------------------------------

if STATIC_DIR.exists() and (STATIC_DIR / "index.html").exists():
    from fastapi.responses import FileResponse
    app.mount("/assets", StaticFiles(directory=str(STATIC_DIR / "assets")), name="assets")

    @app.get("/")
    def serve_frontend():
        return FileResponse(str(STATIC_DIR / "index.html"))

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        # API routes are handled above; everything else → index.html
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404)
        return FileResponse(str(STATIC_DIR / "index.html"))
