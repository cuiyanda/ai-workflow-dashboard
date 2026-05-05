"""Phase form definitions and Claude prompt builders."""
from __future__ import annotations
from pathlib import Path

# ---------------------------------------------------------------------------
# Phase form field definitions (rendered by the React frontend)
# ---------------------------------------------------------------------------

PHASE_CONFIGS: dict[str, dict] = {
    "requirements": {
        "id": "requirements",
        "name": "需求分析",
        "order": 1,
        "next_phase": "architecture",
        "description": "明确产品目标、用户和功能范围",
        "form_fields": [
            {
                "id": "app_description",
                "label": "产品核心价值",
                "type": "textarea",
                "placeholder": "用一两句话描述这个 APP 是做什么的，解决了谁的什么问题",
                "required": True,
                "rows": 3,
            },
            {
                "id": "target_users",
                "label": "目标用户",
                "type": "textarea",
                "placeholder": "主要用户是谁？有什么特征？（如：18-35岁上班族，有健身习惯）",
                "required": True,
                "rows": 3,
            },
            {
                "id": "core_features",
                "label": "核心功能（每行一个）",
                "type": "textarea",
                "placeholder": "用户注册登录\n训练计划创建\n训练记录\n数据统计图表",
                "required": True,
                "rows": 6,
            },
            {
                "id": "monetization",
                "label": "商业模式",
                "type": "radio",
                "options": ["免费", "内购", "订阅制", "广告", "企业版/B端"],
                "required": True,
            },
            {
                "id": "non_functional",
                "label": "非功能性需求（可多选）",
                "type": "checkboxes",
                "options": ["性能优先（首屏 < 2s）", "高安全要求（数据加密）", "多语言/国际化", "离线功能支持"],
                "required": False,
            },
            {
                "id": "competitors",
                "label": "竞品参考（可选）",
                "type": "input",
                "placeholder": "如：参考 Nike Training Club 的风格，简洁运动感",
                "required": False,
            },
        ],
        "output_files": [
            "docs/requirements/00-app-overview.md",
            "docs/requirements/01-PRD.md",
            "docs/requirements/02-user-stories.md",
            "docs/requirements/03-wireframe-spec.md",
        ],
    },
    "architecture": {
        "id": "architecture",
        "name": "架构设计",
        "order": 2,
        "next_phase": "development",
        "description": "系统架构、数据库设计、API 规范",
        "form_fields": [
            {
                "id": "user_scale",
                "label": "预期用户规模",
                "type": "radio",
                "options": ["小规模（< 1万用户）", "中等规模（1万~100万）", "大规模（> 100万）"],
                "required": True,
            },
            {
                "id": "auth_methods",
                "label": "用户认证方式（可多选）",
                "type": "checkboxes",
                "options": ["手机号 + 验证码", "邮箱 + 密码", "微信登录", "Apple 登录", "Google 登录"],
                "required": True,
            },
            {
                "id": "realtime_features",
                "label": "实时功能需求（可多选）",
                "type": "checkboxes",
                "options": ["推送通知（FCM/APNs）", "实时消息/聊天", "实时数据更新", "不需要实时功能"],
                "required": True,
            },
            {
                "id": "file_storage",
                "label": "文件存储需求",
                "type": "radio",
                "options": ["需要（用户可上传图片/视频）", "不需要"],
                "required": True,
            },
        ],
        "context_docs": [
            "docs/requirements/00-app-overview.md",
            "docs/requirements/01-PRD.md",
            "docs/requirements/02-user-stories.md",
        ],
        "output_files": [
            "docs/architecture/01-system-arch.md",
            "docs/architecture/02-db-schema.md",
            "docs/architecture/03-api-spec.yaml",
            "docs/architecture/04-tech-decisions.md",
        ],
    },
    "development": {
        "id": "development",
        "name": "开发实现",
        "order": 3,
        "next_phase": "testing",
        "description": "后端 API、移动端代码、数据库迁移",
        "form_fields": [
            {
                "id": "mobile_framework",
                "label": "移动端框架",
                "type": "radio",
                "options": ["Expo（推荐，更快上手）", "React Native CLI（更多原生控制）"],
                "required": True,
            },
            {
                "id": "state_management",
                "label": "状态管理方案",
                "type": "radio",
                "options": ["Zustand（轻量，推荐）", "Redux Toolkit（功能完整）"],
                "required": True,
            },
            {
                "id": "api_client",
                "label": "API 请求库",
                "type": "radio",
                "options": ["React Query + axios（推荐）", "SWR + fetch", "纯 axios"],
                "required": True,
            },
            {
                "id": "extra_notes",
                "label": "其他开发说明（可选）",
                "type": "textarea",
                "placeholder": "如：需要深色模式、需要离线缓存、需要特定第三方 SDK 等",
                "required": False,
                "rows": 3,
            },
        ],
        "context_docs": [
            "docs/requirements/01-PRD.md",
            "docs/requirements/02-user-stories.md",
            "docs/architecture/01-system-arch.md",
            "docs/architecture/02-db-schema.md",
            "docs/architecture/03-api-spec.yaml",
        ],
        "output_files": [
            "backend/app/main.py",
            "backend/app/models/",
            "backend/app/routers/",
            "backend/app/services/",
            "backend/app/schemas/",
            "backend/migrations/",
            "backend/requirements.txt",
            "mobile/src/",
            ".env.example",
            "docs/development/api-docs.md",
        ],
    },
    "testing": {
        "id": "testing",
        "name": "测试验证",
        "order": 4,
        "next_phase": "deployment",
        "description": "测试用例、单元测试、集成测试",
        "form_fields": [
            {
                "id": "coverage_target",
                "label": "目标测试覆盖率（%）",
                "type": "number",
                "placeholder": "70",
                "min": 50,
                "max": 100,
                "required": True,
            },
            {
                "id": "include_mobile_tests",
                "label": "生成移动端组件测试",
                "type": "radio",
                "options": ["是（Jest + React Native Testing Library）", "否（跳过）"],
                "required": True,
            },
            {
                "id": "test_focus",
                "label": "重点测试模块（可多选）",
                "type": "checkboxes",
                "options": ["用户认证流程", "核心业务逻辑", "数据 CRUD 操作", "错误处理和边界用例", "权限控制"],
                "required": False,
            },
        ],
        "context_docs": [
            "docs/requirements/02-user-stories.md",
            "docs/architecture/03-api-spec.yaml",
        ],
        "output_files": [
            "docs/testing/01-test-cases.md",
            "backend/tests/unit/",
            "backend/tests/integration/",
            "mobile/__tests__/",
            "docs/testing/02-test-report.md",
            "backend/run_tests.sh",
        ],
    },
    "deployment": {
        "id": "deployment",
        "name": "部署交付",
        "order": 5,
        "next_phase": None,
        "description": "Docker、CI/CD、部署文档",
        "form_fields": [
            {
                "id": "server_os",
                "label": "服务器操作系统",
                "type": "radio",
                "options": ["Ubuntu 22.04（推荐）", "Ubuntu 20.04", "CentOS / RHEL"],
                "required": True,
            },
            {
                "id": "domain",
                "label": "API 域名（可选）",
                "type": "input",
                "placeholder": "如：api.example.com（留空则使用 IP 访问）",
                "required": False,
            },
            {
                "id": "https",
                "label": "HTTPS 配置",
                "type": "radio",
                "options": ["是（Let's Encrypt 免费证书，需要域名）", "否（仅 HTTP）"],
                "required": True,
            },
            {
                "id": "github_repo",
                "label": "GitHub 仓库（可选）",
                "type": "input",
                "placeholder": "如：username/repo-name（用于生成 CI/CD 配置）",
                "required": False,
            },
        ],
        "context_docs": [
            "docs/architecture/01-system-arch.md",
            ".env.example",
        ],
        "output_files": [
            "backend/Dockerfile",
            "docker-compose.yml",
            "docker-compose.dev.yml",
            "deploy/nginx/nginx.conf",
            ".github/workflows/deploy.yml",
            "docs/deployment/01-deployment-guide.md",
            "docs/deployment/02-env-setup.md",
        ],
    },
}

PHASE_ORDER = ["requirements", "architecture", "development", "testing", "deployment"]

# ---------------------------------------------------------------------------
# Claude prompt builders
# ---------------------------------------------------------------------------

OUTPUT_FORMAT_INSTRUCTION = """
Output ALL files using this exact format (no other text outside these tags):
<file path="relative/path/to/file.ext">
file content here
</file>

Generate COMPLETE file contents — no truncation, no placeholders like "# ... rest of code".
"""


def build_prompt(phase_id: str, form_data: dict, project_context: str, docs: dict[str, str]) -> str:
    builders = {
        "requirements": _requirements_prompt,
        "architecture": _architecture_prompt,
        "development": _development_prompt,
        "testing": _testing_prompt,
        "deployment": _deployment_prompt,
    }
    builder = builders.get(phase_id)
    if not builder:
        raise ValueError(f"Unknown phase: {phase_id}")
    return builder(form_data, project_context, docs)


def _docs_section(docs: dict[str, str]) -> str:
    if not docs:
        return ""
    parts = ["\n## Reference Documents\n"]
    for path, content in docs.items():
        parts.append(f"### {path}\n```\n{content}\n```\n")
    return "\n".join(parts)


def _requirements_prompt(form_data: dict, project_context: str, docs: dict) -> str:
    features = form_data.get("core_features", "").strip()
    non_func = ", ".join(form_data.get("non_functional", [])) or "None specified"
    return f"""You are a senior product manager. Generate comprehensive requirements documentation for this mobile app project.

## Project Context
{project_context}

## User Input
- **Product Description**: {form_data.get("app_description", "")}
- **Target Users**: {form_data.get("target_users", "")}
- **Core Features**:
{chr(10).join(f"  - {f.strip()}" for f in features.splitlines() if f.strip())}
- **Monetization Model**: {form_data.get("monetization", "")}
- **Non-functional Requirements**: {non_func}
{f'- **Details**: {form_data.get("non_functional_detail", "")}' if form_data.get("non_functional_detail") else ""}
- **Competitor References**: {form_data.get("competitors") or "None specified"}

## Required Output Files

Generate these 4 documents:

1. **docs/requirements/00-app-overview.md** — One-page overview: elevator pitch, target user persona, core value proposition, feature list (5-10 items), success metrics (KPIs)

2. **docs/requirements/01-PRD.md** — Full PRD: background & goals, user roles, functional requirements (each with description, priority P0/P1/P2, business rules), non-functional requirements, out-of-scope, open questions

3. **docs/requirements/02-user-stories.md** — User stories in "As a [role], I want [action], so that [value]" format with 2-5 acceptance criteria each (Given/When/Then), grouped by module, with priority labels

4. **docs/requirements/03-wireframe-spec.md** — UI/UX wireframe spec: navigation structure (ASCII tree), description of each main screen (purpose, elements, user actions, transitions), 2-3 key user flows, design style guide

{OUTPUT_FORMAT_INSTRUCTION}"""


def _architecture_prompt(form_data: dict, project_context: str, docs: dict) -> str:
    auth = ", ".join(form_data.get("auth_methods", [])) or "TBD"
    realtime = ", ".join(form_data.get("realtime_features", [])) or "None"
    return f"""You are a senior system architect. Design a complete technical architecture for this mobile app.

## Project Context
{project_context}

## Architecture Decisions
- **Expected User Scale**: {form_data.get("user_scale", "")}
- **Authentication Methods**: {auth}
- **Real-time Features**: {realtime}
- **File Storage**: {form_data.get("file_storage", "")}

{_docs_section(docs)}

## Required Output Files

1. **docs/architecture/01-system-arch.md** — Architecture overview with ASCII component diagram, component descriptions (mobile app, Nginx, FastAPI, MySQL, file storage if needed, 3rd-party services), 2-3 core data flow descriptions, security design (JWT, HTTPS), scalability notes

2. **docs/architecture/02-db-schema.md** — Complete database schema: all tables with full field definitions (name, type, constraints, description), table relationships, index design, complete CREATE TABLE SQL statements (MySQL syntax), data dictionary for enums

3. **docs/architecture/03-api-spec.yaml** — Full OpenAPI 3.0 spec covering ALL endpoints from the user stories. Include: paths, HTTP methods, request params/body, response formats, status codes, Bearer JWT auth, request/response examples, error codes

4. **docs/architecture/04-tech-decisions.md** — Architecture Decision Records (ADRs) for: auth approach, DB choice, API style, file storage, deployment. Each ADR: status, context, decision, rationale, alternatives considered, consequences

{OUTPUT_FORMAT_INSTRUCTION}"""


def _development_prompt(form_data: dict, project_context: str, docs: dict) -> str:
    mobile_fw = form_data.get("mobile_framework", "Expo")
    state_mgmt = form_data.get("state_management", "Zustand")
    api_client = form_data.get("api_client", "React Query + axios")
    extra = form_data.get("extra_notes", "")
    return f"""You are a senior full-stack engineer. Implement the complete project based on the architecture documents.

## Project Context
{project_context}

## Technology Choices
- **Mobile Framework**: {mobile_fw}
- **State Management**: {state_mgmt}
- **API Client**: {api_client}
{f"- **Additional Notes**: {extra}" if extra else ""}

{_docs_section(docs)}

## Required Output Files

Generate COMPLETE, RUNNABLE code for:

### Backend (Python FastAPI)
- `backend/app/main.py` — FastAPI entry point, CORS, middleware, router registration
- `backend/app/config.py` — Pydantic Settings from env vars
- `backend/app/database.py` — SQLAlchemy engine, session, Base
- `backend/app/dependencies.py` — get_db, get_current_user (JWT)
- `backend/app/models/__init__.py` + one file per table from db-schema
- `backend/app/schemas/__init__.py` + one Pydantic schema file per module
- `backend/app/routers/__init__.py` + one router file per API module
- `backend/app/services/__init__.py` + one service file per module (business logic, no direct SQL in routers)
- `backend/app/utils/auth.py` — JWT create/verify, password hash/verify (bcrypt)
- `backend/migrations/env.py` — Alembic env
- `backend/migrations/versions/0001_initial.py` — Initial migration with upgrade() and downgrade()
- `backend/requirements.txt` — All dependencies with pinned versions

### Mobile (React Native)
- `mobile/package.json` — All dependencies
- `mobile/app.json` — Expo/RN config
- `mobile/src/navigation/index.tsx` — React Navigation stack/tab setup
- `mobile/src/services/api.ts` — Axios instance + all API methods (typed)
- `mobile/src/store/authStore.ts` — Auth state with {state_mgmt}
- One screen file per main screen: `mobile/src/screens/[Module]/[Screen].tsx`
- Key reusable components: `mobile/src/components/`

### Config
- `.env.example` — All env vars with descriptions, no real values

### Docs
- `docs/development/api-docs.md` — How to access Swagger UI, auth instructions, endpoint index

{OUTPUT_FORMAT_INSTRUCTION}"""


def _testing_prompt(form_data: dict, project_context: str, docs: dict) -> str:
    coverage = form_data.get("coverage_target", "70")
    mobile = form_data.get("include_mobile_tests", "否")
    focus = ", ".join(form_data.get("test_focus", [])) or "all modules"
    mobile_test_item = (
        "9. **mobile/__tests__/[MainScreen].test.tsx** — Jest + React Native Testing Library"
        " tests for key screens. Mock API calls. Include snapshot tests."
    ) if "是" in mobile else ""
    return f"""You are a QA engineer and test automation expert. Generate comprehensive tests.

## Project Context
{project_context}

## Test Configuration
- **Coverage Target**: {coverage}%
- **Mobile Tests**: {mobile}
- **Focus Areas**: {focus}

{_docs_section(docs)}

## Required Output Files

1. **docs/testing/01-test-cases.md** — Test cases from acceptance criteria. Format per case: ID, objective, preconditions, steps, expected result, priority (P0/P1/P2), type (positive/boundary/negative). Cover all P0 user stories + security cases (unauthorized access, privilege escalation).

2. **backend/tests/conftest.py** — Shared pytest fixtures: test DB (SQLite in-memory), test client (httpx AsyncClient), user fixtures for different roles, auth header fixture

3. **backend/tests/unit/test_services.py** — pytest unit tests for ALL service layer methods. Use mocks for DB. Naming: test_[method]_[scenario]. One assertion per test.

4. **backend/tests/unit/test_utils.py** — Tests for JWT (create/verify/expire), password hashing, utility functions

5. **backend/tests/integration/test_auth_api.py** — Full auth flow integration tests: register, login, token refresh, expired token, unauthorized access

6. **backend/tests/integration/test_[main_module]_api.py** — CRUD integration tests for main business module. At least 1 success + 1 failure case per endpoint.

7. **backend/pytest.ini** — pytest config: testpaths, asyncio_mode=auto

8. **backend/run_tests.sh** — Script: `pytest tests/ --cov=app --cov-report=term-missing --cov-report=html -v`

{mobile_test_item}

10. **docs/testing/02-test-report.md** — Test report template with summary table, results sections, known issues table, sign-off checklist (all P0 pass, coverage ≥ {coverage}%, no critical bugs)

{OUTPUT_FORMAT_INSTRUCTION}"""


def _deployment_prompt(form_data: dict, project_context: str, docs: dict) -> str:
    domain = form_data.get("domain", "").strip()
    https_enabled = "是" in form_data.get("https", "")
    repo = form_data.get("github_repo", "").strip()
    server_os = form_data.get("server_os", "Ubuntu 22.04")
    return f"""You are a DevOps engineer. Generate complete deployment configuration.

## Project Context
{project_context}

## Deployment Configuration
- **Server OS**: {server_os}
- **Domain**: {domain or "IP address (no domain)"}
- **HTTPS**: {"Yes (Let's Encrypt)" if https_enabled else "No (HTTP only)"}
- **GitHub Repo**: {repo or "Not specified"}

{_docs_section(docs)}

## Required Output Files

1. **backend/Dockerfile** — Multi-stage build: builder stage (pip install), runtime stage (python:3.11-slim). Production-optimized: non-root user, PYTHONDONTWRITEBYTECODE, PYTHONUNBUFFERED. Expose 8000. CMD: uvicorn.

2. **backend/.dockerignore** — Exclude: tests/, __pycache__/, .env, .git, *.pyc

3. **docker-compose.yml** — Services: backend (build from Dockerfile), db (mysql:8.0 with named volume + healthcheck), nginx (alpine). All in app-network. Only nginx exposes ports 80{"/443" if https_enabled else ""}. env_file: .env for backend and db.

4. **docker-compose.dev.yml** — Override for development: mount backend/ as volume for hot reload, expose backend port directly, use simpler nginx config.

5. **deploy/nginx/nginx.conf** — {"Redirect 80→443, SSL termination with Let's Encrypt certs, " if https_enabled and domain else ""}Reverse proxy to backend:8000, gzip compression, reasonable buffer/timeout settings{f", server_name {domain}" if domain else ""}.

6. **.github/workflows/deploy.yml** — {"" if not repo else f"Trigger: push to main. Job 1 (test): install deps, run pytest with mysql service. Job 2 (deploy, needs test): SSH to server, docker-compose pull + up -d, run alembic upgrade head. Required secrets listed in comments: SSH_HOST, SSH_USER, SSH_PRIVATE_KEY, DOCKER_USERNAME, DOCKER_PASSWORD."}{"# Placeholder CI/CD workflow (GitHub repo not specified)" if not repo else ""}

7. **docs/deployment/01-deployment-guide.md** — Step-by-step first deployment: server setup (Docker + Compose install on {server_os}), clone repo, configure .env, start services, run migrations{", configure Nginx + Let's Encrypt" if https_enabled and domain else ""}. Daily ops: view logs, restart, update, rollback steps. Troubleshooting: DB connection fail, service startup fail, Nginx 502.

8. **docs/deployment/02-env-setup.md** — Every env var: name, purpose, format, example value. How to generate JWT_SECRET_KEY. Password security requirements. Dev/staging/prod config differences.{" GitHub Secrets setup steps." if repo else ""}

{OUTPUT_FORMAT_INSTRUCTION}"""
