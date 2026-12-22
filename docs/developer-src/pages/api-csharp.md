---
title: C# reference
lead: ZeroStick.Exo, for .NET Framework 4.6.1 or newer, .NET Core 2 or newer, and .NET 5 or newer.
---
Reference `lib/net45/ZeroStick.Exo.dll`, or add the project in `src`. Put the matching `exo.dll` beside your program: `native/x64`, or `native/x86` for a 32-bit program.

## Client {#client}

| Call | What it does |
|---|---|
| `new Client(appId, appName, appVersion, port, timeoutMs)` | connects. Use it in a `using` |
| `EnsureReady(interactive, ms)`, `EnsureReadyAsync(...)` | signs the player in if needed and checks the EXO. Gives a `Readiness` with `Ready`, `Message` and `State` |
| `Start()`, `Stop()`, `Join(token)` | take the EXO, give it back, join a session |
| `SendInput(dictionary)`, `SendInput(float[])` | press these controls. Lasts 100 ms: send again to keep holding. Never waits |
| `Release()` | let go of everything |
| `SendGcv(bytes)` | one frame of data for the script, at most 255 bytes. `null` = nothing this frame. Never waits |
| `InstallGpc(source, slot, name, noRun)` | compile, save in slot 1 to 8, run |
| `InstallGpcCompiled(bytes, slot, name)` | the same with a compiled file |
| `CompileGpc(source, out report)` | compile only |
| `RunGpcSlot(n)` | run the script in a slot. 0 stops it |
| `WaitFeedback(ms)` | the newest controller state, or `null` when none came |
| `FeedbackReceived`, `SubscribeFeedback(on)` | an event for each one; turn the stream on or off |
| `EventReceived`, `WaitForEventAsync(name, match, ms)` | events, with `Name` and `Json` |
| `Status()`, `AccountStatus()` | JSON text |
| `Call(op, json)`, `Notify(op, json)` | any other Runtime operation |
| `Dispose()` | end the session and the connection |

A `Feedback` has `Actual` and `Val` (42 numbers each), `Led`, `LedRgb`, `Ffb` and `Seq`. Control numbers are in `Controls`: `Controls.Button16`, `Controls.Stick1X`. `OpenCapture`, `GetFrame` and `CloseCapture` exist, but the standard Runtime answers `capture_unavailable`.

## Player sign-in {#signin}

| Call | What it does |
|---|---|
| `RequireSignIn(ms)`, `Exo.RequireSignIn(appId)` | signs in if needed, gives your id for the player |
| `AccountId()`, `IsSignedIn()` | the id or `null`; ask without a server |
| `SignIn(openBrowser)`, `SignOut()` | start the sign-in; sign out |

## Use it like a HID device {#hid}

| Call | What it does |
|---|---|
| `new HidAdapter(appId, ...)` | connect, sign in, start. Use it in a `using` |
| `SetPayload(start, length)` | where your data sits in each report |
| `Write(report)`, `WriteNone()` | send your data, or nothing this frame |
| `Read(buffer, ms)` | [the 64-byte report](@porting#layout) |
| `ReadFeedback(ms)`, `ReadEvent` | the 384-byte record; the wait handle |
| `InstallGpc(source, slot)`, `Flush()` | install a script; drop waiting reports |
| `Reopen()`, `Cancel()` | connect again in place; wake every waiting read |

`ZeroStick.Exo.T2py` has the t2py names: `T2.Init`, `T2.LastError`, `T2.PackValues`, `T2.Shutdown` and `Titan2`, in the same DLL.

Other functions: `Exo.EnsureReady(appId)`, `Exo.Version`, `Exo.OpenUrl(url)`.

## Errors {#errors}

Everything throws an `ExoException`, with `Code`, `Message`, `Result` and `DataJson`. Below it: `RuntimeNotRunningException`, `SignInRequiredException`, `SignInCancelledException`, `SignInFailedException`, `AccountIdUnavailableException`, `SubscriptionRequiredException`, `AuxBusyException`, `NoSessionException`, `BadRequestException`, `LinkUnavailableException`, `LinkDownException`, `LinkTimeoutException`, `CoreErrorException`, `CompileErrorException`, `UnsupportedFormatException`, `CompilerUnavailableException`, `CaptureUnavailableException`, `ExoTimeoutException` and `ClosedException`. [Every code](@testing)

After `Dispose`, a client throws `ObjectDisposedException`.

## Threads {#threads}

Use a client from any thread. Events arrive on the SDK's thread: use `Dispatcher.Invoke` or `Control.BeginInvoke` to touch your window. `Dispose` is safe while another thread is inside a call.

**Not in C#:** `exo_is_present` and the error fixes. Use `Call("status.get")` to see whether an EXO is connected, and [the table](@testing) for fixes.
