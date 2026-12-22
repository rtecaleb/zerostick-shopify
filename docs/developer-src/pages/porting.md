---
title: Porting guide
lead: Keep your capture, your vision, your packing code, your threads and your script. Change how the program finds and opens the device.
---
## Which way fits you {#which}

| Your program today | On the EXO | What changes |
|---|---|---|
| A GPC script | the same file | nothing, for most scripts |
| A GCV worker (`GCVWorker`) | EXO Studio, or [`run_gcv`](@capture-cv#app) in your own app | nothing in the worker |
| A Windows HID program in C or C++ | [`exo_hid_compat.h`](#compat) | one include, one check |
| The same, and you want cleaner code | [`exo_hid.h` or `exo::HidPort`](#hidport) | open, read and close lines |
| Python with hidapi or pywinusb | [`exo.hidbridge`](#python) | the import |
| A Python program that uses t2py | [`exo.t2py`](#t2py) | the import, and one `init` |
| Your own Python bridge class | [`exo.titan_bridge`](#bridge) | the import |

Start with [Add EXO to a program you have](@add-exo). This page has the details.

## Your bytes stay where they are {#payload}

The SDK takes your data out of your own report by position. By default that is byte 1 to the end, because byte 0 is the report number. Those bytes arrive at `gcv_read(0)` and on, exactly as you wrote them, 255 at most.

If your data starts somewhere else, say where: `payload_offset` and `payload_length` in Python, `exo_hid_set_payload` in C, `set_payload` in C++, or the environment variables below for the header.

## The controller read back has our layout {#layout}

Every HID-style read gives this 64-byte report. Change the positions in your reader.

| Byte | What it is |
|---|---|
| 0 | always 1 |
| 1 | a counter, 0 to 255 |
| 2 to 43 | what the player does, controls 0 to 41. Buttons 0..100, sticks -100..100 as a signed byte |
| 44 to 47 | lights 1 to 4 |
| 48 to 51 | rumble motors 1 to 4 |
| 52 to 63 | 0 |

One report comes back for the vision data you send, at most one every 7 ms. None come while you send nothing.

## C and C++: one header {#compat}

`exo_hid_compat.h` works inside your program only. Your search for HID devices finds one more: the EXO. Opening, writing, reading (waiting or overlapped), cancelling and closing it work as with any device. Everything else goes straight to Windows, so your current device still works. The whole program is on [Add EXO](@add-exo#lines).

Settings, if you need them, in the environment:

| Name | What it does |
|---|---|
| `EXO_HID_PAYLOAD_OFFSET` | where your data starts in each report (1) |
| `EXO_HID_PAYLOAD_LENGTH` | how many bytes (the rest) |
| `EXO_HID_PAYLOAD_SELECT` | send only reports with this byte, for example `1:1`. Others are accepted and dropped |
| `EXO_HID_COMPAT_APP_ID` | your app id |

Good to know:

- **The IDs differ.** The EXO's device entry has vendor and product 0. Your filter needs `|| exo_hid_compat_is_exo(h)`.
- **No HID usages.** Find your bytes by position. The value and usage calls answer "none".
- **No feature reports.** They fail with `ERROR_INVALID_FUNCTION`.
- **Only files that include it.** A call from another DLL sees real devices only.
- **The first read or write** can wait for the player's sign-in. `CancelIo` and `CloseHandle` end that wait.
- **Compiled scripts are not taken.** If your program uploads one, drop those reports with `EXO_HID_PAYLOAD_SELECT` and install your `.gpc` instead.

## C and C++: your own connection {#hidport}

The same shape, with calls made for it. `HidPort` signs the player in, starts the session, and puts everything back at the end.

@code port_hidport.cpp

In C the calls are `exo_hid_open`, `exo_hid_write`, `exo_hid_read`, `exo_hid_read_event` for your `WaitForMultipleObjects`, `exo_hid_cancel` and `exo_hid_close`. [All of them](@api-c#hid)

## Python: hidapi and pywinusb {#python}

`exo.hidbridge` has the names you use: `enumerate`, `device`, `open_path`, `write`, `read`, `close` for hidapi, and `HidDeviceFilter`, `find_output_reports`, `set_raw_data` and `send` for pywinusb. [A whole program](@add-exo#lines).

- Filter by ID? Add `exo.hidbridge.is_exo(d)`.
- `read` raises an `OSError` when the Runtime goes away, as hidapi does for an unplugged device. Close and open again.
- To install a script or get the full numbers, use `exo.hidbridge.open(app_id, name)`. It has `install_gpc` and `read_feedback` too.

## t2py {#t2py}

Your script reads up to twelve `fix32` values: the first at `gcv_read(0)`, the next at 4, and so on.

@tabs t2 port_t2.gpc port_t2.py port_t2.c port_t2.cpp port_t2.cs

- The bytes and the 20 ms pause are the same. The EXO adds one limit: at most one frame each millisecond.
- `upload` does not upload, as in t2py 0.1.1. Use `install_gpc`, Studio or the app.
- Want one file for both? `python -m exo.t2py_check your_program.py` lists the lines that run on only one.

## A Python bridge class {#bridge}

For programs with a `TitanBridge` class and a `tap` function that send stick and button values.

@tabs bridge port_bridge.py bridge.gpc

Your receiver reads the same bytes as before: 0xAA, the command, four signed stick bytes, two button bytes and two trigger bytes. No receiver? `TitanBridge(mode="input")` sends the values as controller input.

## What is different on the EXO {#differences}

- **One program at a time.** A second one gets `aux_busy` with the first one's name.
- **`send_input` lasts 100 ms.** Send again to keep holding. Vision data for a script has no such limit.
- **`send_input` adds to the player.** It never lets go of what they hold, and a stick they move is theirs. What a GPC script writes is not limited.
- **The player signs in once.** [Player sign-in](@sign-in)
- **Eight slots in every config**, and as many configs as fit in 6 MB.
- **More room for scripts.** A running script gets 24 KB for variables, stacks and screen.
- **Seven functions compile and do nothing**, because the EXO has no such part: [the list](@api-gpc-gcv#nothing).
- **`macro_rec` does nothing.** Record macros in EXO Studio.

## Keep one program for both {#both}

Ask once at the start, then use the code you have.

```python
import exo

if exo.is_present():
    run_with_exo()
else:
    run_with_my_device()
```

The same question is `isPresent()` in JavaScript and `exo_is_present()` in C and C++.
