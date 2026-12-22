---
title: Your first program
lead: In about ten minutes your program will hold a button on the console, and let go. You can do it with a simulated EXO if you do not have one yet.
---
## 1. Get the pieces {#install}

You need a Windows 10 or 11 PC and one of the five languages.

1. Install the **EXO Runtime**. It is the small program your code talks to, and players install it too. EXO Studio brings it along.
2. Put the SDK in your project:

@tabset install
@tab Python
Python 3.8 or newer. Nothing else to install.

```sh
pip install exo_sdk-1.0.0rc8-py3-none-any.whl
```
@tab JavaScript
Node 22 or newer. No dependencies.

```sh
npm install ./zerostick-exo-1.0.0-rc.8.tgz
```
@tab C and C++
Unzip `exo-sdk-c-1.0.0rc8.zip` beside your code. You will use `include` and `lib/x64`.
@tab C#
Unzip `exo-sdk-dotnet-1.0.0rc8.zip` beside your code. You will use `lib/net45/ZeroStick.Exo.dll` and `native/x64/exo.dll`.
@end

All files are on [Downloads](@downloads).

3. Plug in your EXO and turn on EXO Studio in its app. **No EXO?** Do [the simulated EXO set-up](@test-without-exo#setup) first, then come back.

## 2. Write it {#write}

Save this as `hello`, with your language's ending.

@tabs hello hello.py hello.mjs hello.c hello.cpp hello.cs

## 3. Run it {#run}

The commands in these pages are for **Command Prompt**: open Start, type `cmd`, press Enter. PowerShell needs `.\` before a program's name.

@tabset run
@tab Python
```sh
python hello.py
```
@tab JavaScript
```sh
node hello.mjs
```
@tab C
With zig or clang (put `exo.dll` beside the finished program):

```sh
zig cc hello.c -I include lib/x64/exo.lib -o hello.exe
copy lib\x64\exo.dll .
hello.exe
```
With Visual Studio's command line:

```sh
cl hello.c /I include lib\x64\exo.lib
```
@tab C++
```sh
zig c++ -std=c++17 hello.cpp -I include lib/x64/exo.lib -o hello.exe
copy lib\x64\exo.dll .
hello.exe
```
With Visual Studio's command line:

```sh
cl /std:c++17 /EHsc hello.cpp /I include lib\x64\exo.lib
```
@tab C#
With the compiler that comes with Windows:

```sh
copy lib\net45\ZeroStick.Exo.dll .
copy native\x64\exo.dll .
%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe -platform:x64 -r:ZeroStick.Exo.dll hello.cs
hello.exe
```
@end

**The first time**, your browser opens the EXO sign-in page. Sign in and approve. This happens once on each PC, and you wrote no code for it.

Then Cross / A is held for about two seconds and your program prints:

```out
done
```

With the simulated EXO, its window shows the press as it happens:

```out
[SIM    12.3s] no script running | CV 0/s | feedback 0/s | console gets: BUTTON_16 100 (player 0)
```

## If it did not work {#help}

| You see | Do this |
|---|---|
| The EXO Runtime is not running | Start EXO Runtime from the Start menu. |
| Connect your EXO, or "no EXO" | Check the USB cable, and that EXO Studio is switched on in the EXO app. |
| The EXO is in use | Another program is driving it. Press Stop there, or close it. |
| `exo.dll` was not found | Copy the `exo.dll` of the same kind (x64 or x86) beside your program. |

Every other message is on [Errors and reconnecting](@testing).

## What you just learned {#learned}

- **Control numbers.** `BUTTON_16` is Cross / A. There are 42 controls. Buttons and triggers go from 0 to 100, sticks from -100 to 100, and down is positive. [The full list](@api-gpc-gcv#controls)
- **Your app id.** Pick `com.yourname.yourapp` and never change it. The player's id in your program is made from it.
- **Input lasts 100 milliseconds.** To hold a button, send it again about every 20. If your program freezes, the EXO lets go by itself.
- **The player comes first.** Your input is added to theirs. It cannot let go of a button they hold, and a stick they are moving stays theirs.
- **Ending is safe.** Stop, close or crash: the EXO lets go of everything you pressed.

Next: [a complete program](@tutorial) with vision data and a script.
