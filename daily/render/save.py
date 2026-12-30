"""save.py <render.png> <post folder>: writes image.jpg (1600px wide)."""
import sys; from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); assert im.width>=1600; im.save(sys.argv[2]+'/image.jpg',quality=90,optimize=True,progressive=True)
