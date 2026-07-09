from __future__ import annotations

from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
TARGETS = [
    ROOT / "public" / "h5",
    ROOT / "public" / "stitch_ai",
    ROOT / "public" / "assets" / "youzi-api-client.js",
    ROOT / "public" / "assets" / "youzi-h5-interactions.js",
]

FORBIDDEN = [
    "正式接口接入后",
    "本地预览已保存",
    "后端未连接",
    "https://api.example.com",
    "example.com/v1",
    "_占位符",
    "{{购买方",
]


def iter_files() -> list[Path]:
    files: list[Path] = []
    for target in TARGETS:
        if target.is_file():
            files.append(target)
        elif target.exists():
            files.extend(path for path in target.rglob("*") if path.suffix.lower() in {".html", ".js"})
    return files


def main() -> int:
    findings: list[str] = []
    for path in iter_files():
        text = path.read_text(encoding="utf-8")
        for forbidden in FORBIDDEN:
            if forbidden in text:
                rel = path.relative_to(ROOT)
                findings.append(f"{rel}: contains forbidden copy {forbidden!r}")
    if findings:
        print("Product copy check failed:")
        print("\n".join(findings))
        return 1
    print("Product copy check OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
