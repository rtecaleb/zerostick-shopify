import threading
import time
import exo.hidbridge

exo.hidbridge.configure(app_id="com.example.cvapp", app_name="My CV App")
hid = exo.hidbridge.either("hid")            # the EXO when one is here, else your hid module

MY_VID, MY_PID = 0x0000, 0x0000              # your device's own IDs
entry = next((d for d in hid.enumerate()
              if exo.hidbridge.is_exo(d) or (d["vendor_id"], d["product_id"]) == (MY_VID, MY_PID)), None)
if entry is None:
    raise SystemExit("no device found")

dev = hid.device()
dev.open_path(entry["path"])                 # the EXO: the player signs in here, once per PC
stop = threading.Event()


def writer():                                # your packing code, unchanged
    n = 0
    while not stop.is_set():
        report = bytearray(65)               # byte 0 = the report number
        report[1:6] = bytes([1, 0, n % 100, 0, 0])      # reaches gcv_read(0), gcv_read(1) ...
        dev.write(report)
        n += 1
        time.sleep(1 / 60)


t = threading.Thread(target=writer)
t.start()
for _ in range(120):
    report = dev.read(64, 100)               # the EXO's own layout: controls 0..41 are bytes 2..43
    if report:
        print("L2 / LT held", report[2 + exo.BUTTON_8])
stop.set()
t.join()
dev.close()
