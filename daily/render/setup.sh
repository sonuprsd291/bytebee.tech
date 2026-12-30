#!/bin/sh
# One-time setup for the image renderer: Blender's Python module, fonts and phone screens in /tmp/r3d.
set -e
cd "$(dirname "$0")/../.."; R=$PWD; mkdir -p /tmp/r3d/out /tmp/r3d/scr; cp daily/render/lib.py daily/render/screens.py /tmp/r3d/
sed -i "s#/home/claude/bytebee.tech#$R#" /tmp/r3d/screens.py
cd /tmp/r3d
[ -x v/bin/python ] || { uv venv -q -p 3.13 v; uv pip install -q -p v/bin/python bpy pillow; }
[ -f scr/amber.png ] || python3 screens.py
v/bin/python -c "import bpy; print('renderer ready', bpy.app.version_string)"
