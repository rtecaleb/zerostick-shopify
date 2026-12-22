import cv2

try:
    import exo                  # EXO Studio's extras: optional
except ImportError:
    exo = None                  # other GCV programs: carry on without them


def fix32(v):
    return int(v * 65536).to_bytes(4, "big", signed=True)


class GCVWorker:
    def __init__(self, width, height):
        self.w, self.h = width, height

    def __del__(self):
        pass

    def process(self, frame):
        hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
        mask = cv2.inRange(hsv, (0, 150, 150), (8, 255, 255))
        m = cv2.moments(mask, True)
        if m["m00"] < 50:
            return frame, None                              # nothing this frame
        x, y = m["m10"] / m["m00"], m["m01"] / m["m00"]
        if exo:
            exo.watch("target x", round(x))                 # shown in EXO Studio
        cv2.circle(frame, (int(x), int(y)), 12, (0, 255, 0), 2)
        dx = (x - self.w / 2) * 200 / self.w                # -100..100
        dy = (y - self.h / 2) * 200 / self.h
        return frame, bytearray(fix32(dx) + fix32(dy) + bytes([1]))
