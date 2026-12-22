---
title: Packaging and publishing
lead: Your program is yours. Ship it from your own site, a store or your Discord, free or paid. You need no key, review or permission from us.
---
## What goes in your download {#ship}

| Your program is in | Put this in your download |
|---|---|
| Python | the `exo` package. PyInstaller, Nuitka and Cython builds are fine |
| JavaScript | `@zerostick/exo`, for Node 22 or newer and Electron |
| C or C++ | `exo.dll` beside your program |
| C# | `ZeroStick.Exo.dll` and `exo.dll` beside your program |
| Any, with a script | your `.gpc`, or the compiled `.exogpc` |

Take the `exo.dll` that matches your program: `x64` or `x86`. Keep the SDK's licence file with it.

## What players install {#runtime}

The **EXO Runtime**, once. It is free, needs no administrator rights and starts with Windows. EXO Studio brings the same one. Send players to our download rather than packing your own copy: every EXO program on a PC shares one Runtime.

If it is missing, `ensure_ready` says so in a sentence you can show.

@info Windows may say "unknown publisher" the first time a new program runs. Tell your players where your download comes from. Do not tell them to turn protection off.

## Ship a script without its source {#exo-gpc}

`exo-gpc` is EXO's script compiler as a program of its own. It needs no EXO, no Runtime and no sign-in, so it runs on a build machine. It comes with the Python package, and in `bin` of the C zip for Windows and Linux.

```sh
exo-gpc receiver.gpc
exo-gpc receiver.gpc --check --report
exo-gpc receiver.gpc --json
```

The first line writes `receiver.exogpc`. The second writes nothing and tells you what runs, what differs, and what other GPC2 hardware would refuse. The third is for build scripts.

| Option | What it does |
|---|---|
| `-o FILE` | where to write |
| `--dialect auto`, `t2`, `gpc1` or `gpc32` | which GPC. `auto` works it out |
| `-I DIR` | another folder for `#include` files |
| `--macro-dir DIR` | another folder for EXO Studio macros |
| `--check` | write no file |
| `--report`, `--json`, `-q` | say more, say it as JSON, say nothing |

It ends with 0 when it worked, 1 for an error in the script (with file, line and column), and 2 for a wrong option or a missing file.

Then install the compiled file from your program:

@tabs ship ship.py ship.mjs ship.c ship.cs

An EXO with older firmware refuses a file it cannot run, and says so. Updating the EXO fixes it.

In a CMake build:

```cmake
add_custom_command(OUTPUT receiver.exogpc
  COMMAND ${EXO_SDK}/bin/windows-x64/exo-gpc.exe
          ${CMAKE_CURRENT_SOURCE_DIR}/receiver.gpc
          -o ${CMAKE_CURRENT_BINARY_DIR}/receiver.exogpc -q
  DEPENDS receiver.gpc)
```

## Your app id {#app-id}

Use `com.yourname.yourapp`: 1 to 64 letters, digits, `.`, `_` or `-`. Keep it for ever, because each player's id in your program is made from it. It never decides whether your program works.

## Versions {#versions}

- The Runtime API is version 1 and frozen. We add, we do not remove.
- Every SDK 1.x works with every Runtime 1.x. A call the Runtime does not know answers `unknown_op`.
- Ignore events and fields you do not know.
- C structs with a `size` field only grow at the end. Set `size` before every call.

## Before you publish {#checklist}

- You call `ensure_ready` before the first start, and show its message.
- You show who has the EXO when you get `aux_busy`.
- You call `stop`, or close the client, when your program stops driving.
- You connect again after `closed`, and never spin on it. [How](@testing#reconnect)
- You tried it on a real EXO, not only on exo-sim.
- `exo-gpc --check --report` has no errors for your script.

Would you like players to find you? [Ask to be listed](@support#apply)
