---
title: Add EXO to a program you have
lead: Your program keeps working with the device it drives today. A few lines let the same program drive an EXO when one is there. A checker tells you which lines.
---

## 1. Ask the checker {#check}

`exo-check` reads your project and never runs or changes it. It prints the lines to add, then says **EXO READY** when they are in.

@tabset check
@tab Python, C and C++
```sh
pip install exo_sdk-1.0.0rc8-py3-none-any.whl
exo-check .
```
@tab JavaScript
```sh
npm install ./zerostick-exo-1.0.0-rc.8.tgz
npx exo-check .
```
@end

## 2. Add the lines {#lines}

@tabset lines
@tab Python
**A program that uses hidapi.** Ask the SDK for the right module. It gives you the EXO when one is here, else your own `hid`.

@code port_hid.py

No edit at all also works: `python -m exo.shim your_program.py`.
@tab C and C++
**A Windows program that finds and opens a HID device itself.** Add one include after `windows.h`, one check where you look at the device's IDs, and link `exo.lib`.

@code port_compat.c

```sh
cl port_compat.c /I include hid.lib setupapi.lib lib\x64\exo.lib
```
@tab JavaScript
Ask before you open your own device.

```js
import { isPresent, connect, ensureReady } from "@zerostick/exo";

if (await isPresent()) {
  const c = await connect({ appId: "com.example.cvapp", appName: "My CV App" });
  if ((await ensureReady({ client: c })).ready) await c.start();
  // the bytes you write to your device today, without the report number:
  // c.sendGcv(report.subarray(1));
}
```
@tab A GCV worker
Your worker stays as it is. Start it from a small file of your own.

@code port_worker.py
@end

@info For a GCV worker, `exo-check` may print `capture={"device": 0}`. The standard Runtime does not open capture cards. Pass your own pictures with `frames=`, as above.

`is_present()` answers quickly, never asks the player to sign in and changes nothing.

## 3. Your script {#script}

The `.gpc` that reads your data is the same file. The EXO takes the **source**, or a file made with [exo-gpc](@packaging#exo-gpc). It does not take scripts compiled for other devices. Put it in a slot once with EXO Studio or the EXO app, or from your program with `install_gpc(source, 1)`.

## 4. Try it {#try}

Start [the simulated EXO](@test-without-exo#run), then run your program as usual. Before you ship, test on a real EXO.

## CMake and Visual Studio {#cmake}

```cmake
find_package(exo CONFIG REQUIRED)
target_link_libraries(your_app PRIVATE exo::exo)
exo_copy_runtime(your_app)
```

The drop-in zip has the CMake package in `lib/cmake/exo`: pass `-Dexo_DIR=<folder>/lib/cmake/exo`. After `pip install`, `python -m exo.native --cmake-dir` prints its place. The zip's `templates` folder has starter projects for CMake, Visual Studio, Python and JavaScript, each one program for both devices.

What changes in the details: [the porting guide](@porting).
