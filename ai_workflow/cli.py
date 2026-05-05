import click
import uvicorn
import webbrowser
import threading
import time
import os
import json
from pathlib import Path

CONFIG_PATH = Path.home() / ".ai-workflow" / "config.json"


def load_config() -> dict:
    if CONFIG_PATH.exists():
        return json.loads(CONFIG_PATH.read_text())
    return {}


def save_config(config: dict):
    CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
    CONFIG_PATH.write_text(json.dumps(config, indent=2))


@click.group()
def main():
    """AI Workflow Dashboard — AI 驱动的软件开发工作流工具"""
    pass


@main.command()
@click.option("--port", default=8899, help="端口号 (默认: 8899)")
@click.option("--host", default="127.0.0.1", help="监听地址 (默认: 127.0.0.1)")
@click.option("--path", default=None, help="项目目录路径 (默认: 当前目录)")
@click.option("--no-browser", is_flag=True, help="不自动打开浏览器")
def start(port: int, host: str, path: str, no_browser: bool):
    """启动 AI Workflow Dashboard"""

    # 确认 API Key
    api_key = os.environ.get("DEEPSEEK_API_KEY")
    if not api_key:
        config = load_config()
        api_key = config.get("api_key")

    if not api_key:
        click.echo("⚠️  未找到 DEEPSEEK_API_KEY")
        api_key = click.prompt("请输入你的 DeepSeek API Key", hide_input=True)
        save = click.confirm("是否保存到本地配置？(~/.ai-workflow/config.json)")
        if save:
            config = load_config()
            config["api_key"] = api_key
            save_config(config)
        os.environ["DEEPSEEK_API_KEY"] = api_key

    # 设置初始项目路径
    project_path = path or os.getcwd()
    os.environ["AI_WORKFLOW_PROJECT_PATH"] = project_path

    url = f"http://{host}:{port}"
    click.echo(f"\n🚀 AI Workflow Dashboard 启动中...")
    click.echo(f"   地址: {url}")
    click.echo(f"   项目: {project_path}")
    click.echo(f"   按 Ctrl+C 停止\n")

    if not no_browser:
        def open_browser():
            time.sleep(1.2)
            webbrowser.open(url)
        threading.Thread(target=open_browser, daemon=True).start()

    uvicorn.run(
        "ai_workflow.server:app",
        host=host,
        port=port,
        reload=False,
        log_level="warning",
    )


@main.command()
def config():
    """查看或编辑配置"""
    cfg = load_config()
    if cfg:
        click.echo(f"配置文件: {CONFIG_PATH}")
        for k, v in cfg.items():
            if k == "api_key":
                click.echo(f"  api_key: {v[:8]}...{v[-4:]}")
            else:
                click.echo(f"  {k}: {v}")
    else:
        click.echo("暂无配置。运行 `ai-workflow start` 进行初始化。")
