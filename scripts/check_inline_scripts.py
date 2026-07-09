from __future__ import annotations

import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path


class ScriptCollector(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self._capture = False
        self._parts: list[str] = []
        self.scripts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.lower() != "script":
            return
        attr_map = {name.lower(): value for name, value in attrs}
        if attr_map.get("src"):
            return
        self._capture = True
        self._parts = []

    def handle_data(self, data: str) -> None:
        if self._capture:
            self._parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "script" and self._capture:
            self.scripts.append("".join(self._parts))
            self._capture = False
            self._parts = []


def check_script(source: str, label: str) -> tuple[bool, str]:
    with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as handle:
        path = Path(handle.name)
        handle.write(source)
    try:
        result = subprocess.run(["node", "--check", str(path)], text=True, capture_output=True)
    finally:
        path.unlink(missing_ok=True)
    return result.returncode == 0, (result.stderr or result.stdout or label).strip()


def main() -> int:
    roots = [Path("public/stitch_ai"), Path("public/h5")]
    failures: list[str] = []
    for root in roots:
        for html_path in sorted(root.glob("**/*.html")):
            parser = ScriptCollector()
            parser.feed(html_path.read_text(encoding="utf-8"))
            for index, script in enumerate(parser.scripts, start=1):
                if not script.strip():
                    continue
                ok, output = check_script(script, f"{html_path} script #{index}")
                if not ok:
                    failures.append(f"{html_path} script #{index}\n{output}")
    if failures:
        print("\n\n".join(failures))
        return 1
    print("Inline script syntax OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
