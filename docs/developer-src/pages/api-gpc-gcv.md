---
title: GPC and GCV
lead: The controls, the script functions people ask about most, and the GCV worker.
---
## The 42 controls {#controls}

The same numbers everywhere: `BUTTON_16` in GPC, `exo.BUTTON_16` in Python, `EXO_BUTTON_16` in C, `exo::BUTTON_16` in C++, `Controls.Button16` in C#.

| Name | Number | PlayStation | Xbox | Values |
|---|---|---|---|---|
| `BUTTON_1` | 0 | PS | Xbox | 0..100 |
| `BUTTON_2` | 1 | Touchpad press | View | 0..100 |
| `BUTTON_3` | 2 | Options | Menu | 0..100 |
| `BUTTON_4`, `BUTTON_5` | 3, 4 | R1, R2 | RB, RT | 0..100 |
| `BUTTON_6` | 5 | R3 | Right stick press | 0..100 |
| `BUTTON_7`, `BUTTON_8` | 6, 7 | L1, L2 | LB, LT | 0..100 |
| `BUTTON_9` | 8 | L3 | Left stick press | 0..100 |
| `BUTTON_10` to `BUTTON_13` | 9 to 12 | Up, Down, Left, Right | the same | 0..100 |
| `BUTTON_14`, `BUTTON_15` | 13, 14 | Triangle, Circle | Y, B | 0..100 |
| `BUTTON_16`, `BUTTON_17` | 15, 16 | Cross, Square | A, X | 0..100 |
| `BUTTON_18` | 17 | Share or Create | none | 0..100 |
| `BUTTON_19`, `BUTTON_20` | 18, 19 | Finger 1 and 2 on the touchpad | none | 0..100 |
| `BUTTON_21` | 20 | none | Pair button | 0..100 |
| `STICK_1_X`, `STICK_1_Y` | 21, 22 | **Right** stick | **Right** stick | -100..100, down is + |
| `STICK_2_X`, `STICK_2_Y` | 23, 24 | **Left** stick | **Left** stick | -100..100, down is + |
| `POINT_1_X` to `POINT_2_Y` | 25 to 28 | Touchpad places | none | -100..100 |
| `ACCEL_1_X` to `ACCEL_2_Z` | 29 to 34 | Movement | none | -100..100 |
| `GYRO_1_X` to `GYRO_1_Z` | 35 to 37 | Turning | none | -100..100 |
| `PADDLE_1` to `PADDLE_4` | 38 to 41 | Paddles | Paddles | 0..100 |

A console gets only what its own controller has.

## Timing {#timing}

| Function | What it does |
|---|---|
| `init { }`, `main { }` | once at the start, then every millisecond |
| `combo_run(A)`, `combo_stop(A)` | start and stop a combo. Combos run before `main` |
| `combo_running(A)` | ask if it runs. Needs `#include <titanone.gph>` at the top |
| `wait(ms)` | in a combo. `wait(0)` is one pass |
| `call(Other)` | runs another combo, then carries on two passes after it ends |
| `system_time()`, `elapsed_time()` | milliseconds |
| `time_active(b)`, `time_release(b)` | how long a control is held, or let go |

## The controller {#io}

| Function | What it does |
|---|---|
| `get_actual(c)` | what the player does |
| `get_val(c)` | what the console will get |
| `set_val(c, v)` | change it. Goes out as written |
| `is_active(c)`, `is_release(c)` | held, not held |
| `event_active(c)`, `event_release(c)` | true once, at the moment it changes |

## Vision data {#gcv}

| Function | What it does |
|---|---|
| `gcv_ready()` | true once for each new frame of data |
| `gcv_read(place, &variable)` | reads as many bytes as the variable has, biggest first |
| `gcv_read(place)` | reads one byte |

With nothing sent yet, reads give 0. Later they keep the last frame.

## Memory, slots and output {#more}

| Function | What it does |
|---|---|
| `pmem_load()`, `pmem_read`, `pmem_write`, `pmem_save()` | 128 bytes for each slot, saved with the config |
| `mslot_get()`, `mslot_load(n)`, `mslot_check(n)` | the eight slots |
| `ffb_set(FFB_1, v, ms)`, `ffb_get(FFB_1, &ms)` | rumble, motors `FFB_1` to `FFB_4` |
| `led_set(LED_1, v, ms)`, `led_get(LED_1, &ms)` | lights, `LED_1` to `LED_4` |
| `printf("...")` | text, shown in EXO Studio |
| `macro_run("Dodge.gmk")`, `macro_stop()` | an EXO Studio macro beside the script |
| `key_set(key, v)`, `mouse_set(axis, v)` | keyboard and mouse output |

Text that starts with `GCMD:ComputerVision.Start`, `.Stop` or `.PY:` controls the vision half in EXO Studio. `SPEECH:` is read aloud.

## Compile and do nothing {#nothing}

The EXO has no such part: `device_poweroff`, `display_overlay`, `macro_rec`, `port_connect`, `port_disconnect`, `port_usb_poweroff`, `port_usb_poweron`.

## The GCV worker {#worker}

```python
class GCVWorker:
    def __init__(self, width, height): ...
    def __del__(self): ...
    def process(self, frame):       # BGR picture, a NumPy array
        return frame, gcvdata       # up to 255 bytes, or None
```

Return `None` for the frame to show the original.

### Read the controller from the worker

`import gtuner` works in EXO Studio and under `exo.run_gcv`. With nothing connected everything reads 0.

| Call | Gives |
|---|---|
| `gtuner.get_actual(gtuner.BUTTON_5)` | what the player does |
| `gtuner.get_val(id)` | what the console gets |
| `gtuner.led_get(n)`, `gtuner.ffb_get(n)` | lights and rumble |
| `gtuner.gpc_string()` | text the script sent with `GCMD:ComputerVision.PY:` |

### EXO extras

Inside `try`, so the file still runs elsewhere. The names for finding problems are on [Scripts and computer vision](@capture-cv#debug).

| Call | Gives |
|---|---|
| `exo.frame_time()`, `exo.frame_number()` | when this frame was captured, and its number |
| `exo.link_info()`, `exo.capabilities()` | the connection, and what this program offers |
| `exo.model_path("name.onnx")` | a model Studio downloaded, or `None` |
| `exo.capture_delay()`, `exo.capture_mode()` | Studio only: how old the picture is, and what the card really sends |
| `exo.between(fn, 120)` | Studio only: calls `fn(t)` between frames to send more often |
