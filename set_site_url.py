#!/usr/bin/env python3
"""
사이트 주소를 한 번에 바꿉니다.

    python set_site_url.py https://내계정.github.io/ufic-website

GitHub Pages 주소를 받은 뒤 딱 한 번 실행하면 됩니다.
sitemap.xml, robots.txt, 그리고 두 HTML 파일의 검색엔진용 주소가 모두 바뀝니다.

나중에 도메인을 사면 새 주소로 다시 실행하면 됩니다.
"""

import io
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
TARGETS = ["index.html", "reports.html", "sitemap.xml", "robots.txt"]

# 이 패턴에 해당하는 주소를 모두 새 주소로 바꿉니다
URL_PATTERN = re.compile(r"https://[A-Za-z0-9._-]+\.github\.io/[A-Za-z0-9._-]*|https://EXAMPLE\.github\.io/ufic-website")


def main():
    if len(sys.argv) != 2:
        sys.exit("사용법:  python set_site_url.py https://내계정.github.io/ufic-website")

    new_url = sys.argv[1].rstrip("/")

    if not new_url.startswith("https://"):
        sys.exit("주소는 https:// 로 시작해야 합니다.")

    changed = []
    for name in TARGETS:
        path = os.path.join(ROOT, name)
        if not os.path.exists(path):
            print(f"  건너뜀 (파일 없음): {name}")
            continue

        text = io.open(path, encoding="utf-8").read()
        updated, count = URL_PATTERN.subn(new_url, text)
        if count:
            io.open(path, "w", encoding="utf-8").write(updated)
            changed.append((name, count))

    print()
    if not changed:
        print("바꿀 주소를 찾지 못했습니다. 이미 적용된 상태일 수 있습니다.")
        return

    print(f"사이트 주소를 다음으로 바꿨습니다:\n  {new_url}\n")
    for name, count in changed:
        print(f"  {name}  ({count}곳)")
    print()
    print("이제 변경사항을 GitHub에 올리세요:")
    print('  git add -A && git commit -m "사이트 주소 설정" && git push')


if __name__ == "__main__":
    main()
