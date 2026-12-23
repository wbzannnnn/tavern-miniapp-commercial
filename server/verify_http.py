#!/usr/bin/env python3
"""Read-only HTTP smoke tests for tavern API (port 48181, context-path /api)."""
from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request

BASE = "http://localhost:48181/api"
REQUIRED_COCKTAILS = {
    "内格罗尼": "assets/cocktails/negroni.jpg",
    "古典": "assets/cocktails/old-fashioned.jpg",
    "玛格丽特": "assets/cocktails/margarita.jpg",
    "浓缩咖啡马天尼": "assets/cocktails/espresso-martini.jpg",
    "阿佩罗橙光": "assets/cocktails/aperol-spritz.jpg",
    "威士忌酸": "assets/cocktails/whiskey-sour.jpg",
    "莫吉托": "assets/cocktails/mojito.jpg",
    "曼哈顿": "assets/cocktails/manhattan.jpg",
}


def get(path: str):
    url = BASE + path
    req = urllib.request.Request(url)
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, json.loads(raw) if raw else None
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        try:
            return e.code, json.loads(raw) if raw else None
        except json.JSONDecodeError:
            return e.code, raw


def check(name: str, ok: bool, detail: str = ""):
    mark = "PASS" if ok else "FAIL"
    print(f"[{mark}] {name}" + (f" — {detail}" if detail else ""))
    return ok


def main() -> int:
    results = []

    status, body = get("/health")
    results.append(check("health", status == 200 and isinstance(body, dict) and body.get("code") == 0,
                         f"status={status} body={body}"))

    status, body = get("/app/catalog/products")
    products = (body or {}).get("data") or []
    by_name = {p.get("name"): p for p in products if isinstance(p, dict)}
    missing = [n for n in REQUIRED_COCKTAILS if n not in by_name]
    results.append(check("products contains 8 cocktails", status == 200 and not missing,
                         f"status={status} total={len(products)} missing={missing}"))
    bad_img = []
    for name, expect in REQUIRED_COCKTAILS.items():
        img = (by_name.get(name) or {}).get("image") or ""
        # ProductDto maps DB image_url -> JSON "image"
        if img != expect and (by_name.get(name) or {}).get("image_url") != expect:
            bad_img.append(f"{name}->{img}")
    results.append(check("cocktail images are assets/cocktails/*.jpg", not bad_img, f"bad={bad_img}"))

    # The API now requires a member login for order and reservation history.
    for path in ("/app/orders", "/app/tables/reservations/my", "/admin/orders"):
        status, _ = get(path)
        results.append(check(f"anonymous access denied for {path}", status == 401,
                             f"status={status}"))

    status, body = get("/app/tables/A01/sessions")
    sessions = (body or {}).get("data") or []
    results.append(check("sessions", status == 200 and len(sessions) > 0,
                         f"status={status} count={len(sessions)}"))

    failed = results.count(False)
    print(f"\n{len(results) - failed}/{len(results)} passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
