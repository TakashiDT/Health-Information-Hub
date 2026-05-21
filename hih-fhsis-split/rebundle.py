#!/usr/bin/env python3
"""
rebundle.py — Collapse the multi-file split back into a single standalone HTML.
Useful for sending the whole codebase back to Claude Design as one file.

Usage: python3 rebundle.py
Output: standalone.html (next to index.html)
"""
import re
from pathlib import Path

here = Path(__file__).parent
src_dir = here / 'src'

# Read all jsx files in numeric order
jsx_files = sorted(src_dir.glob('*.jsx'))
print(f"Found {len(jsx_files)} jsx files")

# Build a single standalone HTML
inline_scripts = "\n\n".join(
    f'    <!-- {p.name} -->\n    <script type="text/babel" data-presets="react">\n{p.read_text(encoding="utf-8")}\n    </script>'
    for p in jsx_files
)

standalone = f"""<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>HIH / FHSIS</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
  </head>
  <body style="font-size: 12px">
    <div id="root"></div>

    <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>

{inline_scripts}
  </body>
</html>
"""

out = here / 'standalone.html'
out.write_text(standalone, encoding='utf-8')
print(f"✓ Wrote {out} ({len(standalone):,} chars)")
