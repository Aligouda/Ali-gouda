#!/usr/bin/env python3
"""Check the 0.5 s rule: no gap longer than MAX between two meaningful moves.
Usage: python3 check_rhythm.py src/GlassLight.tsx [max_gap=0.5]
Reads the `export const EVENTS: [number, string][] = [...]` list from the composition."""
import re, sys
src = open(sys.argv[1], encoding='utf-8').read()
mx = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5
block = src.split('export const EVENTS')[1]
ev = sorted((float(t), name) for t, name in re.findall(r"\[(\d+(?:\.\d+)?),\s*'([^']*)'\]", block))
bad = [(a, b) for a, b in zip(ev, ev[1:]) if b[0] - a[0] > mx + 1e-6]
print(f"{len(ev)} events, longest gap {max(b[0]-a[0] for a, b in zip(ev, ev[1:])):.2f}s")
for a, b in bad:
    print(f"  GAP {b[0]-a[0]:.2f}s  {a[0]:.2f} '{a[1]}'  ->  {b[0]:.2f} '{b[1]}'")
sys.exit(1 if bad else 0)
