---
title: Test without an EXO
lead: exo-sim is a simulated EXO for developers. Your program, the EXO Runtime and the sign-in are the real ones. Only the box is pretend.
---

@flow sim | The same program, the same Runtime. In developer mode the Runtime talks to exo-sim and to nothing else.

exo-sim runs your script on the EXO's own script engine, takes your vision data and answers like an EXO does. It is a developer tool: players never see it, and it is in no player download.

## Set up once {#setup}

1. Install the EXO Runtime.
2. Unzip `exo-sim-1.0.0rc8.zip` anywhere. It needs nothing else. (The Python package brings the same `exo-sim` command.)

Both are on [Downloads](@downloads).

## Run your program {#run}

Use Command Prompt: open Start, type `cmd`, press Enter.

1. **Stop the Runtime** if it is running. It is waiting for a real EXO.

```sh
"%LOCALAPPDATA%\Programs\ZeroStick\EXO Runtime\EXO Runtime.exe" --exit
```

2. **Start exo-sim** in its folder. This example has a pretend player who holds L2 / LT. The last part starts the Runtime in developer mode.

```sh
exo-sim.exe --input examples\player_lt_held.csv --start-runtime
```

3. **Run your program** in another window, as usual. Nothing in it changes. The first time, sign in as a player would.

Twice a second, exo-sim prints what the console would get:

```out
[SIM    12.0s] slot 1 'Tracker' running | CV 60/s | feedback 76/s | console gets: BUTTON_8 100, STICK_1_X 14 (player 0)
```

Add `--window` for a small window instead.

4. **When you are done**, press Ctrl+C in exo-sim, run the `--exit` line again, and start EXO Runtime from the Start menu.

## Pretend to be the player {#player}

**From a file.** A row holds until the next one. Times are in milliseconds. `--loop` repeats it.

```text
t_ms,BUTTON_8,STICK_1_X,STICK_1_Y
0,0,0,0
1000,100,0,0
4000,100,20,0
6000,0,0,0
```

**From a real controller** plugged into your PC (one that Windows sees as an Xbox controller): add `--xinput`.

## Run a script with no program at all {#trace}

`exo-sim trace` runs a script from two files, one for the player and one for the vision data, as fast as your PC can. No Runtime and no sign-in.

```sh
exo-sim.exe trace examples\receiver.gpc --ms 2500 --input examples\player_lt_held.csv --gcv examples\cv_frames.csv
```

```out
     0  -
  1000  BUTTON_8 100
  1200  BUTTON_8 100, STICK_1_X 30
  1500  BUTTON_8 100, STICK_1_X 50, STICK_1_Y -20
  2100  BUTTON_8 100
```

Each line of the vision file is a time and bytes in hex: `1200,0101012c0000`. Add `--out result.csv` to save the changes, which makes a good automatic test for a script.

## What it cannot show you {#limits}

| Works | Needs a real EXO |
|---|---|
| Sign-in, sessions, installing scripts | Driving a console: nothing leaves your PC |
| Vision data in, controller feedback out | The console's picture |
| The script engine, `printf`, lights and rumble values | Real delay. The pace here comes from Windows, so expect a millisecond or two of jitter |
| Controller input from your program | Keyboard and mouse frames, motion, the touchpad, the player's own EXO settings |

**Test on a real EXO before you ship.** Numbers measured against exo-sim are not the EXO's delay.

Every reply says `"simulated": true`, and Python and C++ have `client.simulated`. Do not ship code that acts differently when it is true: you would be testing something players never run.

## Options {#options}

| Option | What it does |
|---|---|
| `--script FILE`, `--slot N` | run this script from the start, without your program |
| `--input FILE.csv`, `--loop` | the player, from a file |
| `--xinput [N]` | the player, from a controller on this PC |
| `--every 500` | milliseconds between lines; 0 = none |
| `--window` | a small window instead of lines |
| `--seconds S` | stop after S seconds |
| `--start-runtime` | start the installed Runtime in developer mode |

## If something is wrong {#help}

| You see | Do this |
|---|---|
| `link_unavailable` when your program starts | exo-sim is not running, or the Runtime is not in developer mode. |
| An EXO Runtime is running for a real EXO | Run the `--exit` line, then start again. |
| The script runs but nothing changes | The example acts only while L2 / LT is held. Use `--input`. |
| The EXO would refuse this script | The message says why. [Check it with exo-gpc](@packaging#exo-gpc). |
