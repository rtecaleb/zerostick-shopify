---
title: A complete program
lead: A small vision program built in six steps. It finds a target in a picture, sends its place to a script on the EXO, reads the controller back, and carries on by itself when the Runtime restarts.
---

@flow cv | One trip: a picture goes in, a few bytes go out, the script on the EXO decides what the console gets.

It is in Python, with practice pictures, so you need no capture card and no EXO ([the simulated one](@test-without-exo) works). The same steps in other languages are at the end.

```sh
pip install exo_sdk-1.0.0rc8-py3-none-any.whl numpy
```

Make a folder with three files: `receiver.gpc`, `vision.py` and `tracker.py`.

## 1. The script on the EXO {#receiver}

`receiver.gpc` reads five bytes a frame. While the player holds L2 / LT, it moves the right stick a little toward the target.

@code receiver.gpc

`gcv_ready()` is true once for each new frame. `gcv_read()` takes 1, 2 or 4 bytes, as many as the variable has.

## 2. Find something in the picture {#vision}

`vision.py` stands in for your game and your vision code: a red square that moves, and a function that finds it.

@code vision.py

## 3. Pack the answer {#pack}

Now `tracker.py`. It starts like this:

@code tracker.py#import

The bytes must be in the order the script reads them, biggest part first (big-endian).

@code tracker.py#pack

## 4. Read the controller back {#feedback}

While your data flows, the EXO reports what the player does (`actual`) and what the console gets after the script (`val`). It costs nothing until you ask for it.

@code tracker.py#feedback

## 5. The session {#session}

Connect, make sure the player is ready, take the EXO, install the script, send.

@code tracker.py#session

- `ensure_ready` returns a plain sentence when something is missing. Show it as it is.
- `install_gpc` puts the script in slot 1 of the player's active config. Installing the same script again writes nothing.
- `send_gcv` never waits, so your vision loop keeps its speed.
- Your own capture goes in place of `practice_frames()`. [How to do that](@capture-cv#frames)

## 6. Carry on after a restart {#main}

The Runtime can go away for a moment, for example during an update. Then every call answers `closed`. Connect again and start over.

@code tracker.py#main

## Run it {#run}

```sh
python tracker.py
```

With the simulated EXO, start it with a player who holds L2 / LT:

```sh
exo-sim.exe --input examples\player_lt_held.csv --start-runtime
```

Your program prints a line each second. The player holds the stick still, and the console gets the script's push:

```out
player holds    0   console gets  -11
player holds    0   console gets    8
player holds    0   console gets   14
```

## The whole file {#whole}

@code tracker.py

## The same in other languages {#languages}

Each of these installs `receiver.gpc`, sends data for ten seconds and reads the controller back. Put your own vision code in the first function.

@tabs loop cv_loop.mjs cv_loop.c cv_loop.cpp cv_loop.cs
