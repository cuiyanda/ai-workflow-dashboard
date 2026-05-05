"""Read/write .ai-workflow/ project state files."""
from __future__ import annotations
import json
import re
from datetime import datetime, timezone
from pathlib import Path


def workflow_dir(project_path: str) -> Path:
    return Path(project_path) / ".ai-workflow"


def read_project(project_path: str) -> dict | None:
    p = workflow_dir(project_path) / "project.json"
    if not p.exists():
        return None
    return json.loads(p.read_text(encoding="utf-8"))


def write_project(project_path: str, data: dict):
    d = workflow_dir(project_path)
    d.mkdir(parents=True, exist_ok=True)
    data["updated_at"] = _now()
    (d / "project.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def read_deliverables(project_path: str) -> dict | None:
    p = workflow_dir(project_path) / "deliverables.json"
    if not p.exists():
        return None
    return json.loads(p.read_text(encoding="utf-8"))


def write_deliverables(project_path: str, data: dict):
    d = workflow_dir(project_path)
    d.mkdir(parents=True, exist_ok=True)
    (d / "deliverables.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def read_decisions(project_path: str) -> str:
    p = workflow_dir(project_path) / "decisions.md"
    if not p.exists():
        return ""
    return p.read_text(encoding="utf-8")


def read_docs(project_path: str, *relative_paths: str) -> dict[str, str]:
    """Read multiple doc files, return {path: content}. Missing files are skipped."""
    result = {}
    base = Path(project_path)
    for rp in relative_paths:
        fp = base / rp
        if fp.exists():
            result[rp] = fp.read_text(encoding="utf-8")
    return result


def mark_phase_complete(project_path: str, phase_id: str, next_phase: str | None = None):
    project = read_project(project_path)
    if not project:
        return
    project["phases"][phase_id] = "completed"
    if next_phase:
        project["current_phase"] = next_phase
    write_project(project_path, project)

    # Update deliverables
    deliverables = read_deliverables(project_path)
    if deliverables:
        for phase in deliverables.get("phases", []):
            if phase["id"] == phase_id:
                phase["status"] = "completed"
                for d in phase.get("deliverables", []):
                    if d["status"] == "pending":
                        d["status"] = "completed"
                        d["completed_at"] = _now()
        write_deliverables(project_path, deliverables)


def add_deliverable(project_path: str, phase_id: str, deliverable: dict):
    deliverables = read_deliverables(project_path)
    if not deliverables:
        return
    for phase in deliverables.get("phases", []):
        if phase["id"] == phase_id:
            deliverable["added_at"] = _now()
            deliverable["source"] = "user_added"
            phase["deliverables"].append(deliverable)
    write_deliverables(project_path, deliverables)


def write_project_files(project_path: str, claude_output: str) -> list[str]:
    """Parse <file path="...">content</file> blocks from Claude output and write them."""
    pattern = re.compile(r'<file\s+path="([^"]+)">(.*?)</file>', re.DOTALL)
    written = []
    base = Path(project_path)
    for match in pattern.finditer(claude_output):
        rel_path = match.group(1).strip()
        content = match.group(2)
        # Strip leading/trailing newlines but preserve internal formatting
        content = content.strip("\n")
        target = base / rel_path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
        written.append(rel_path)
    return written


def get_project_context(project_path: str) -> str:
    """Build a concise project context string for Claude prompts."""
    project = read_project(project_path)
    if not project:
        return ""
    ts = project.get("tech_stack", {})
    lines = [
        f"Project: {project.get('name', 'Unknown')}",
        f"Type: {project.get('type', 'mobile-app')}",
        f"Tech Stack:",
        f"  Mobile: {ts.get('mobile', 'React Native')}",
        f"  Backend: {ts.get('backend', 'Python FastAPI')}",
        f"  Database: {ts.get('database', 'MySQL')}",
        f"  Deployment: {ts.get('deployment', 'Docker + SSH')}",
    ]
    return "\n".join(lines)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()
