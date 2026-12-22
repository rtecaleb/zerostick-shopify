import sys
import time
import cv2
import exo
from red_finder import GCVWorker            # the worker, unchanged

APP_ID = "com.example.redfinder"


def camera(source):
    """(frame, capture time in ns) pairs: what run_gcv takes."""
    cam = cv2.VideoCapture(source)
    while True:
        ok, frame = cam.read()
        if not ok:
            return
        yield frame, time.perf_counter_ns()


source = sys.argv[1] if len(sys.argv) > 1 else 0      # a video file, or capture device 0
c = exo.connect(APP_ID, app_name="Red finder")
ready = exo.ensure_ready(c)
if ready:
    c.start()
    c.install_gpc(open("red_finder.gpc").read(), 1)
    stats = exo.run_gcv(GCVWorker, client=c, frames=camera(source))
    print(stats.summary())
    c.stop()
else:
    print(ready.message)
c.close()
