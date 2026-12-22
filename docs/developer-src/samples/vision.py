"""Practice frames and a small target finder. Needs only NumPy."""
import math
import time
import numpy as np


def practice_frames(fps=60, width=640, height=360):
    """A red square moving on black: (frame, capture time in ns) pairs."""
    n = 0
    while True:
        frame = np.zeros((height, width, 3), np.uint8)      # BGR, as OpenCV gives
        x = int(width / 2 + width / 4 * math.sin(n / 40))
        frame[170:190, x - 10:x + 10] = (0, 0, 255)
        yield frame, time.perf_counter_ns()
        n += 1
        time.sleep(1 / fps)


def find_red(frame):
    """(dx, dy) from the middle of the picture, -100..100, or None."""
    b, g, r = frame[..., 0], frame[..., 1], frame[..., 2]
    ys, xs = np.nonzero((r > 180) & (g < 80) & (b < 80))
    if len(xs) == 0:
        return None
    h, w = frame.shape[:2]
    return (int((xs.mean() - w / 2) * 200 / w), int((ys.mean() - h / 2) * 200 / h))
