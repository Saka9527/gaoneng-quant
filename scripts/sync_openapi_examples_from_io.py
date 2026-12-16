"""Fill Mintlify OpenAPI request/response examples from docs/api/io fixtures.

Usage:
  python scripts/sync_openapi_examples_from_io.py
  python scripts/sync_openapi_examples_from_io.py --io D:/project/gn_quant/gaoneng-quant-backtest/docs/api/io
"""

from __future__ import annotations

import argparse
import copy
import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_IO = Path(r"D:/project/gn_quant/gaoneng-quant-backtest/docs/api/io")

OPENAPI_FILES = [
    ROOT / "api" / "external.openapi.json",
    ROOT / "api" / "internal.openapi.json",
    ROOT / "api" / "factor-service.openapi.json",
    ROOT / "api" / "openapi.json",
]

# Cap large arrays in examples so Mintlify stays readable.
TRIM_LIST_KEYS = {
    "codes": 8,
    "preview": 3,
    "items": 3,
    "list": 3,
    "rows": 3,
    "data": 3,
    "positions": 3,
    "rebalances": 3,
    "selections": 3,
    "signals": 3,
    "trades": 3,
    "history": 3,
    "curve": 5,
    "navCurve": 5,
    "equityCurve": 5,
    "dailyNav": 5,
    "points": 5,
    "days": 3,
}


def is_empty_example(value: Any) -> bool:
    if value is None:
        return True
    if isinstance(value, str):
        return value.strip() in ("", "<string>", "<unknown>", "string")
    if isinstance(value, bool):
        return False
    if isinstance(value, (int, float)):
        return value == 0
    if isinstance(value, list):
        if not value:
            return True
        return all(is_empty_example(v) for v in value)
    if isinstance(value, dict):
        if not value:
            return True
        return all(is_empty_example(v) for v in value.values())
    return False


def unwrap_truncated_list(value: Any) -> Any:
    """Archive scripts store long lists as {_type:list, head, tail}; flatten to a normal array."""
    if isinstance(value, list):
        return [unwrap_truncated_list(v) for v in value]
    if isinstance(value, dict):
        if value.get("_type") == "list" and ("head" in value or "tail" in value):
            head = value.get("head") or []
            tail = value.get("tail") or []
            if not isinstance(head, list):
                head = []
            if not isinstance(tail, list):
                tail = []
            # Dedupe overlapping head/tail when the source list was short.
            merged: list[Any] = []
            seen: set[str] = set()
            for item in [*head, *tail]:
                key = json.dumps(item, ensure_ascii=False, sort_keys=True, default=str)
                if key in seen:
                    continue
                seen.add(key)
                merged.append(unwrap_truncated_list(item))
            return merged
        return {k: unwrap_truncated_list(v) for k, v in value.items() if k != "_truncated"}
    return value


def trim_example(value: Any, key: str | None = None) -> Any:
    value = unwrap_truncated_list(value)
    if isinstance(value, list):
        limit = TRIM_LIST_KEYS.get(key or "", 5 if key in TRIM_LIST_KEYS else 8)
        # Always trim long anonymous lists a bit.
        if key not in TRIM_LIST_KEYS and len(value) > 8:
            limit = 5
        elif key not in TRIM_LIST_KEYS:
            limit = len(value)
        return [trim_example(v, None) for v in value[:limit]]
    if isinstance(value, dict):
        return {k: trim_example(v, k) for k, v in value.items()}
    return value


def fixture_richness(data: dict[str, Any]) -> tuple[int, int, int]:
    """Prefer fixtures with a non-empty successful response body."""
    resp = data.get("response")
    score = 0
    size = 0
    if isinstance(resp, dict):
        payload = resp.get("data", resp)
        if isinstance(payload, list):
            score = 2 if payload else 0
            size = len(payload)
        elif isinstance(payload, dict):
            score = 2 if payload else 0
            size = len(json.dumps(payload, ensure_ascii=False))
        elif payload not in (None, "", 0, False):
            score = 1
            size = 1
    if data.get("request") is not None:
        score += 1
    # Prefer concrete path captures named ..._annual over generic ..._board.
    path = str(data.get("path") or "")
    bonus = 1 if path.endswith("/annual") else 0
    return (score, bonus, size)


def load_fixtures(io_dir: Path) -> dict[tuple[str, str], dict[str, Any]]:
    out: dict[tuple[str, str], dict[str, Any]] = {}
    for path in sorted(io_dir.glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        method = str(data.get("method") or "").lower()
        template = data.get("pathTemplate") or data.get("path")
        if not method or not template:
            continue
        key = (method, template)
        prev = out.get(key)
        if prev is None or fixture_richness(data) >= fixture_richness(prev):
            out[key] = data
    return out


def ensure_content(node: dict[str, Any]) -> dict[str, Any]:
    content = node.setdefault("content", {})
    app = content.setdefault("application/json", {})
    return app


def set_example(app_json: dict[str, Any], example: Any) -> None:
    app_json["example"] = example
    schema = app_json.get("schema")
    if isinstance(schema, dict) and not schema.get("$ref"):
        schema["example"] = example


def fix_factor_id_types(node: Any) -> int:
    """Add type:string to factorId properties that only have description."""
    fixed = 0
    if isinstance(node, dict):
        props = node.get("properties")
        if isinstance(props, dict) and "factorId" in props and isinstance(props["factorId"], dict):
            if "type" not in props["factorId"] and "$ref" not in props["factorId"]:
                props["factorId"]["type"] = "string"
                fixed += 1
        for value in node.values():
            fixed += fix_factor_id_types(value)
    elif isinstance(node, list):
        for value in node:
            fixed += fix_factor_id_types(value)
    return fixed


def stock_set_example_from_fixtures(fixtures: dict[tuple[str, str], dict[str, Any]]) -> dict[str, Any] | None:
    save = fixtures.get(("post", "/api/internal/product/factor-combo/save"))
    if not save or not isinstance(save.get("request"), dict):
        return None
    req = copy.deepcopy(save["request"])
    req.pop("name", None)
    return req


def apply_stock_set_examples(spec: dict[str, Any], example: dict[str, Any] | None) -> int:
    if not example:
        return 0
    schemas = (spec.get("components") or {}).get("schemas") or {}
    changed = 0
    for name in ("StockSet", "FactorComboSave", "FactorComboPreview"):
        schema = schemas.get(name)
        if isinstance(schema, dict):
            schema["example"] = example if name == "StockSet" else {**example, **({"name": "io-combo"} if name == "FactorComboSave" else {})}
            changed += 1
    # Also attach example on requestBodies that only $ref StockSet
    for path, item in (spec.get("paths") or {}).items():
        for method, op in item.items():
            if method not in ("get", "post", "put", "patch", "delete"):
                continue
            rb = op.get("requestBody")
            if not isinstance(rb, dict):
                continue
            app = (rb.get("content") or {}).get("application/json")
            if not isinstance(app, dict):
                continue
            schema = app.get("schema") or {}
            ref = schema.get("$ref") if isinstance(schema, dict) else None
            if ref in ("#/components/schemas/StockSet",):
                if "example" not in app or is_empty_example(app.get("example")):
                    app["example"] = example
                    changed += 1
            if path.endswith("/factor-combo/preview") and method == "post":
                if "example" not in app or is_empty_example(app.get("example")):
                    app["example"] = example
                    changed += 1
    return changed


def patch_spec(spec: dict[str, Any], fixtures: dict[tuple[str, str], dict[str, Any]]) -> dict[str, int]:
    stats = {"matched": 0, "request": 0, "response": 0, "factorIdType": 0, "stockSet": 0}
    paths = spec.get("paths") or {}
    for path, item in paths.items():
        for method, op in list(item.items()):
            if method not in ("get", "post", "put", "patch", "delete"):
                continue
            fixture = fixtures.get((method, path))
            if not fixture:
                continue
            stats["matched"] += 1
            if fixture.get("request") is not None:
                rb = op.setdefault("requestBody", {"required": True, "content": {}})
                app = ensure_content(rb)
                example = trim_example(copy.deepcopy(fixture["request"]))
                set_example(app, example)
                stats["request"] += 1
            if fixture.get("response") is not None and "200" in (op.get("responses") or {}):
                resp = op["responses"]["200"]
                app = ensure_content(resp)
                example = trim_example(copy.deepcopy(fixture["response"]))
                set_example(app, example)
                stats["response"] += 1

    # If preview fixture is missing, still attach a real StockSet request example from save.
    preview = (paths.get("/api/internal/product/factor-combo/preview") or {}).get("post")
    if isinstance(preview, dict) and ("post", "/api/internal/product/factor-combo/preview") not in fixtures:
        stock_example = stock_set_example_from_fixtures(fixtures)
        if stock_example:
            rb = preview.setdefault("requestBody", {"required": True, "content": {}})
            app = ensure_content(rb)
            set_example(app, stock_example)
            stats["request"] += 1

    stats["factorIdType"] = fix_factor_id_types(spec)
    stats["stockSet"] = apply_stock_set_examples(spec, stock_set_example_from_fixtures(fixtures))
    return stats


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--io", type=Path, default=DEFAULT_IO)
    args = parser.parse_args()
    fixtures = load_fixtures(args.io)
    print(f"loaded {len(fixtures)} fixtures from {args.io}")

    for openapi_path in OPENAPI_FILES:
        if not openapi_path.exists():
            print(f"skip missing {openapi_path}")
            continue
        spec = json.loads(openapi_path.read_text(encoding="utf-8"))
        stats = patch_spec(spec, fixtures)
        openapi_path.write_text(
            json.dumps(spec, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"{openapi_path.name}: {stats}")


if __name__ == "__main__":
    main()
