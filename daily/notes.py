"""Hand an encrypted preview back through GitHub notes: ten notes of 4,096 characters for each step."""
import os, sys
if os.path.exists('/tmp/sheet.b64'):
    t = open('/tmp/sheet.b64').read(); n = int(sys.argv[1]) * 10
    for i in range(n, n + 10):
        if t[i * 4096:]: print(f'::notice title=sheet {i + 1}/{-(-len(t) // 4096)}::{t[i * 4096:(i + 1) * 4096]}')
