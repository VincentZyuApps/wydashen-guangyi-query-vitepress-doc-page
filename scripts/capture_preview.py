#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""截图广翼 VitePress 站点预览图。

默认将截图保存到 temp/screenshot/，不会修改 preview/。
使用 -r / --replace 时，截图完成后再覆盖 preview/ 中的对应图片。

脚本不会自动启动开发服务器，请先在仓库根目录运行:
    yarn dev
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEV_BASE_URL = "http://localhost:61127/wydashen-guangyi-query-vitepress-doc-page/"
OUTPUT_DIR = ROOT / "temp" / "screenshot"
PREVIEW_DIR = ROOT / "preview"

PAGES = (
    {"name": "homepage", "url": DEV_BASE_URL, "width": 1440, "height": 900},
    {"name": "guangyi", "url": f"{DEV_BASE_URL}docs/guangyi", "width": 1440, "height": 1000},
    {"name": "inventory", "url": f"{DEV_BASE_URL}docs/inventory", "width": 1440, "height": 1000},
    {"name": "tutorial", "url": f"{DEV_BASE_URL}docs/tutorial", "width": 1440, "height": 1000},
)

OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def find_chrome() -> str | None:
    candidates: list[str] = []
    env_path = os.environ.get("CHROME_PATH")
    if env_path:
        candidates.append(env_path)

    local_app_data = os.environ.get("LOCALAPPDATA", "")
    home = os.path.expanduser("~")
    candidates.extend(
        [
            # Windows
            "C:/Program Files/Google/Chrome/Application/chrome.exe",
            "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
            os.path.join(local_app_data, "Google/Chrome/Application/chrome.exe") if local_app_data else "",
            "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
            "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
            # Linux
            "/usr/bin/google-chrome",
            "/usr/bin/google-chrome-stable",
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser",
            "/snap/bin/chromium",
            "/usr/bin/microsoft-edge",
            "/usr/bin/microsoft-edge-stable",
            # macOS
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            os.path.join(home, "Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
        ]
    )
    for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome", "msedge"):
        found = shutil.which(name)
        if found:
            candidates.append(found)

    for candidate in candidates:
        if candidate and Path(candidate).is_file():
            return candidate
    return None


def check_dev_server() -> bool:
    try:
        with OPENER.open(DEV_BASE_URL, timeout=5) as response:
            if response.status >= 400:
                raise RuntimeError(f"HTTP {response.status}")
        return True
    except Exception as error:
        print(f"❌ 无法连接本地 VitePress 服务: {DEV_BASE_URL}")
        print(f"   错误信息: {error}")
        print()
        print("请先手动启动开发服务器（本脚本不会自动启动 dev 服务）：")
        print(f'  cd "{ROOT}"')
        print("  yarn dev")
        print()
        print("等待终端显示本地地址后，再重新运行本脚本。")
        return False


def capture(chrome: str, url: str, output_path: Path, width: int, height: int) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.unlink(missing_ok=True)
    profile_dir = Path(tempfile.mkdtemp(prefix="vp-preview-profile-"))
    command = [
        chrome,
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--no-first-run",
        "--no-default-browser-check",
        "--no-proxy-server",
        "--force-device-scale-factor=1",
        f"--user-data-dir={profile_dir}",
        f"--window-size={width},{height}",
        "--virtual-time-budget=5000",
        "--run-all-compositor-stages-before-draw",
        f"--screenshot={output_path}",
        url,
    ]
    try:
        result = subprocess.run(command, capture_output=True, text=True, timeout=90)
        if result.returncode != 0:
            detail = (result.stderr or result.stdout or "").strip()
            if len(detail) > 800:
                detail = detail[-800:]
            raise RuntimeError(f"Chrome 截图失败（退出码 {result.returncode}）: {detail}")

        # Windows 上 Chrome 启动器会先返回，由后台进程稍后写入截图文件，因此轮询等待。
        deadline = time.monotonic() + 90
        last_size = -1
        while time.monotonic() < deadline:
            if output_path.is_file():
                size = output_path.stat().st_size
                if size > 0 and size == last_size:
                    return
                last_size = size
            time.sleep(0.25)
        raise RuntimeError("等待 Chrome 写入截图文件超时")
    except subprocess.TimeoutExpired as error:
        raise RuntimeError(f"Chrome 截图超时（{error.timeout} 秒）") from error
    finally:
        for _ in range(5):
            if not profile_dir.exists():
                break
            shutil.rmtree(profile_dir, ignore_errors=True)
            if profile_dir.exists():
                time.sleep(0.2)


def main() -> int:
    parser = argparse.ArgumentParser(description="截图广翼 VitePress 站点预览图（需先手动运行 yarn dev）")
    parser.add_argument(
        "-r",
        "--replace",
        action="store_true",
        help="截图完成后，用 temp/screenshot/ 中的图片覆盖 preview/ 中的预览图",
    )
    args = parser.parse_args()

    if not check_dev_server():
        return 1

    chrome = find_chrome()
    if not chrome:
        print("❌ 未找到 Chrome / Chromium / Edge，可通过环境变量 CHROME_PATH 指定浏览器路径。")
        return 1

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    total = len(PAGES)
    for index, page in enumerate(PAGES, start=1):
        output_path = OUTPUT_DIR / f"{page['name']}.png"
        print(f"[{index}/{total}] 正在截图 {page['name']} -> {output_path.relative_to(ROOT)}")
        try:
            capture(chrome, page["url"], output_path, page["width"], page["height"])
        except Exception as error:
            print(f"❌ {page['name']} 截图失败: {error}")
            return 1
        print(f"    ✅ 已保存 {output_path.stat().st_size} 字节")

    if args.replace:
        PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
        for page in PAGES:
            source = OUTPUT_DIR / f"{page['name']}.png"
            target = PREVIEW_DIR / f"{page['name']}.png"
            shutil.copy2(source, target)
            print(f"🔁 已替换 {target.relative_to(ROOT)}")
    else:
        print()
        print(f"📁 临时截图已保存到 {OUTPUT_DIR.relative_to(ROOT)}/，未修改 preview/。")
        print("如需替换 preview/ 中的预览图，请追加参数: -r 或 --replace")

    return 0


if __name__ == "__main__":
    sys.exit(main())
