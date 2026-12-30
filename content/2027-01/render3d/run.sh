for s in "$@"; do /tmp/r3d/v/bin/python /tmp/r3d/scenes.py $s ${SMP:-24} >/tmp/r3d/out/$s.log 2>&1 || tail -4 /tmp/r3d/out/$s.log; done
