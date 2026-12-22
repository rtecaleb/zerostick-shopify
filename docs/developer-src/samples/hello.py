import time
import exo

APP_ID = "com.example.hello"        # yours, for ever: com.yourname.yourapp

c = exo.connect(APP_ID, app_name="Hello EXO")
ready = exo.ensure_ready(c)         # the player signs in here, once per PC
if ready:
    c.start()                       # take the EXO: one program at a time
    for _ in range(100):            # two seconds
        c.send_input({exo.BUTTON_16: 100})   # Cross / A. Lasts 100 ms: keep sending
        time.sleep(0.02)
    c.release()                     # let go of everything
    c.stop()
    print("done")
else:
    print(ready.message)            # a sentence for the player: show it as it is
c.close()
