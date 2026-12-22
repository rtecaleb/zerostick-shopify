---
title: Scripts and computer vision
lead: A GPC script runs on the EXO and moves the controls. A vision program runs on the PC and looks at the picture. Use a script alone, or both together.
---

@flow cv | The vision half sends up to 255 bytes a frame. The script half reads them.

## A script on its own {#gpc}

`main` runs every millisecond, on the EXO, with or without a PC. This one presses Cross / A quickly while the player holds it.

```gpc
main {
    if (get_actual(BUTTON_16)) {            // the player holds Cross / A
        combo_run(Rapid);
    } else {
        combo_stop(Rapid);
    }
}

combo Rapid {
    set_val(BUTTON_16, 100.0);
    wait(40);
    set_val(BUTTON_16, 0.0);
    wait(40);
}
```

- `get_actual` is what the player does. `set_val` is what the console gets.
- Each config has eight slots for scripts. Put yours in one from EXO Studio, the EXO app, or [your own program](#install).
- Scripts written for other GPC2 hardware mostly run as they are. Studio's badge tells you, line by line, what would not run on both.

New to GPC? Studio's tutorials start from nothing: [Write your first script](@studio-tutorials). The words of the language are on [GPC and GCV](@api-gpc-gcv).

@pic zs-studio-scripts-build.webp|1600|900|EXO Studio's build report saying that the script runs on the EXO.|Studio builds the script and says what runs where.

## A pair: vision and script {#pair}

Two files with the same name in one folder. EXO Studio opens the `.py` and finds the `.gpc` by itself.

@tabset pair
@tab red_finder.py (PC)
@code red_finder.py
@tab red_finder.gpc (EXO)
@code red_finder.gpc
@end

### Run it in EXO Studio

1. Open **Vision** and choose a picture: your capture device, a video file or a practice source.
2. Open `red_finder.py`. Studio finds the script beside it.
3. Press **Send and run**.
4. Turn on **Advanced** and look at **Data and timing**: every byte you send, read the way the script reads it.

No EXO? In the Device panel choose **Use the simulator**.

@pic zs-studio-vision-adv.webp|0|0|EXO Studio's Vision page before anything runs: the picture in the middle, the script and its partner beside it, and the data sent to the EXO below.|Vision with Advanced on. The script, its partner and the data they share sit beside the picture.

### Or start from a template

**File, New from a template** writes a working pair under your own name: find a colour, read a bar, find a picture, or watch a spot.

## Six rules for a pair that runs everywhere {#rules}

1. **Python 3.8.** That is what GCV programs use.
2. **OpenCV 4.2 and NumPy.** Name anything else at the top of your script.
3. **The worker's shape.** `class GCVWorker` with `__init__(self, width, height)`, `__del__(self)` and `process(self, frame)`, which returns the frame and the data.
4. **Biggest byte first.** `value.to_bytes(2, "big", signed=True)`. A `fix32` is `int(value * 65536)` in four bytes.
5. **GPC2 for the script**, with `gcv_ready()` and `gcv_read()`.
6. **EXO extras are optional.** `import exo` inside `try`, and `if exo:` before you use it.

EXO Studio checks these. The badge under the script's name says it runs on both, or lists the lines to change.

## The same pair in your own app {#app}

`run_gcv` runs the worker unchanged. Your program brings the pictures.

@code run_pair.py

It prints what it did:

```out
{'frames': 240, 'sent': 240, 'truncated': 0, 'period_ms_median': 16.7, ...}
```

Does your program already own the capture card? Use `frames=exo.no_capture(fps=60)`. The worker is then called at that pace with a blank frame, and takes its answer from your own code.

C, C++, C# and JavaScript have no worker. Call your vision code and send the bytes: [the loop in each language](@tutorial#languages).

## Pictures {#frames}

Your program gets its own pictures, with the capture code you use today: OpenCV, Media Foundation, DirectShow or your card's own SDK.

@info The SDK also has `open_capture` and `get_frame`, which ask the Runtime to open the card. The standard Runtime is built without capture and answers `capture_unavailable`, so use your own.

## Sending data {#sending}

- **At most 255 bytes a frame.** Longer data is cut.
- **Nothing found?** Send nothing: `None`, `null`, or `exo_send_gcv(c, NULL, 0)`. `gcv_ready()` stays false and `gcv_read()` keeps the last frame.
- **Stopped sending?** The script still sees the last frame. If it should let go, count the time since `gcv_ready()` in the script.
- **Nothing holds your script back.** What it writes goes out as written. If you want limits, write them.
- **No vision needed?** Send controller values with `send_input`, at least every 100 ms, and skip the script.

## Install the script from your program {#install}

`install_gpc(source, 1)` compiles it with EXO's own compiler, saves it in slot 1 of the player's active config and runs it. The other slots and the script's saved values stay. Rather not ship the source? [Compile it when you build](@packaging#exo-gpc).

## Find out what your script does {#debug}

These calls exist in EXO Studio. Anywhere else, the SDK gives you calls that do nothing.

| Call | In Studio |
|---|---|
| `exo.watch("speed", v)` | shows a value, live |
| `with exo.stage("find"):` | times that part of `process()` |
| `exo.box`, `exo.point`, `exo.line`, `exo.text` | draw on the Inspector, never on the frame you return |
| `exo.log("text")` | a line in Output |
| `exo.setting("Strength", 40)` | reads the script's own settings screen |

Studio can also record a clip and play it into your script after every edit, one frame at a time. The manual shows how: [EXO Studio manual](@manual).

## What was measured {#measured}

| What | Result |
|---|---|
| Our self-checking scripts on a real EXO against reference GPC2 hardware | 174 of 174 reports the same (two more were lost on the reference side) |
| Pictures and data bytes in Studio against a reference host for GCV scripts | 417 of 417 frames the same |
| Published GPC2 functions that compile | 113 of 113 |
| From your call to the line leaving the PC, at one frame each 20 ms | about 0.3 ms, middle value, one desktop PC |
| From your call to the console | not published: we will not quote a number until it is measured on hardware |

We measured from outside, with test scripts we wrote. No one else's code was copied or taken apart. Not measured yet: `asin`, `acos`, `exp`, `log`, and very heavy scripts that need more than a millisecond a pass.
