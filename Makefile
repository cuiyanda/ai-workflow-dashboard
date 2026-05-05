.PHONY: dev build install clean

# 开发模式：前端 Vite dev server + 后端 uvicorn 同时运行
dev:
	@echo "Starting development servers..."
	@cd frontend && npm install --silent
	@(cd frontend && npm run dev) &
	@ANTHROPIC_API_KEY=$${ANTHROPIC_API_KEY} uvicorn ai_workflow.server:app --host 127.0.0.1 --port 8899 --reload

# 生产构建
build:
	@bash scripts/build.sh

# 仅安装 Python 包（假设前端已构建）
install:
	pip3 install -e . 2>/dev/null || python3 -m pip install -e .

# 前端依赖
frontend-deps:
	cd frontend && npm install

clean:
	rm -rf frontend/node_modules frontend/dist ai_workflow/static
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
