import exo

c = exo.connect("com.example.tracker", app_name="Tracker")
if exo.ensure_ready(c):
    c.start()
    c.install_gpc(compiled=open("receiver.exogpc", "rb").read(), slot=1)
    c.stop()
c.close()
