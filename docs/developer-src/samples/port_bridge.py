from exo.titan_bridge import TitanBridge, tap      # was: your own bridge module

with TitanBridge(app_id="com.example.mytool") as t:
    t.install_gpc(open("bridge.gpc").read(), 1)    # your receiver, once
    t.send(lx=30, ly=-10)
    tap(t, "A", 0.12)
