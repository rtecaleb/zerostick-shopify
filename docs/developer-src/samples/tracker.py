#: import
import time
import exo
from vision import practice_frames, find_red

APP_ID = "com.example.tracker"
RUN_FOR = 20                                # seconds; None = until Ctrl+C
#: end


#: pack
def pack(target):
    """What receiver.gpc reads: found, dx, dy. Big-endian, at most 255 bytes."""
    if target is None:
        return None                         # nothing this frame
    dx, dy = target
    return bytes([1]) + dx.to_bytes(2, "big", signed=True) + dy.to_bytes(2, "big", signed=True)
#: end


#: feedback
def show(fb):
    """The controller, read back from the EXO. Runs on the SDK's own thread."""
    global last
    if time.monotonic() - last > 1:
        last = time.monotonic()
        x = exo.STICK_1_X
        print("player holds %4.0f   console gets %4.0f" % (fb.actual[x], fb.val[x]))


last = 0.0
#: end


#: session
def session():
    """One connection, from start to end."""
    c = exo.connect(APP_ID, app_name="Tracker", app_version="1.0")
    try:
        ready = exo.ensure_ready(c)         # signs the player in, once per PC
        if not ready:
            print(ready.message)
            return
        c.start()
        c.install_gpc(open("receiver.gpc").read(), 1)    # same script again: nothing written
        c.on_feedback(show)
        started = time.monotonic()
        for frame, _ in practice_frames():               # your capture code goes here
            c.send_gcv(pack(find_red(frame)))            # never waits
            if RUN_FOR and time.monotonic() - started > RUN_FOR:
                break
        c.stop()                            # the EXO lets go of everything
    finally:
        c.close()
#: end


#: main
def main():
    while True:
        try:
            return session()
        except exo.RuntimeNotRunning as e:
            print(e.message)                # "The EXO Runtime is not running..."
        except exo.ExoError as e:
            if e.code != "closed":          # closed = the Runtime went away: try again
                print(e.message)            # for the player
                print("fix:", e.fix)        # for you
                return
        time.sleep(1)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
#: end
