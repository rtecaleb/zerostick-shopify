---
title: C++ reference
lead: One header over the C DLL, for C++17. It closes things for you and throws errors.
---
Include `exo.hpp`, link `exo.lib`, and put `exo.dll` beside your program.

## Client {#client}

| Call | What it does |
|---|---|
| `exo::Client c(app_id, name, version)` | connects. Throws `RuntimeNotRunning`. The end of its scope closes it |
| `exo::Client c(exo::Client::Options{...})` | the same with a port and a time limit |
| `c.ensure_ready(interactive, ms)` | signs the player in if needed and checks the EXO. Gives a `Readiness`: true when ready, with `message` and `state` |
| `c.start()`, `c.stop()`, `c.join(token)` | take the EXO, give it back, join a session |
| `c.send_input({{exo::BUTTON_16, 100}})` | press these controls. Lasts 100 ms: send again to keep holding. A `std::map`, `std::array` or `std::vector` works too. Never waits |
| `c.release()` | let go of everything |
| `c.send_gcv(bytes)` | a `std::vector<uint8_t>` of at most 255 bytes. `std::nullopt` = nothing this frame. Never waits |
| `c.install_gpc(source, slot, options)` | compile, save in slot 1 to 8, run |
| `c.install_gpc_compiled(bytes, slot, options)` | the same with a compiled file |
| `c.compile_gpc(source, &report)` | compile only |
| `c.run_gpc_slot(n)`, `c.stop_gpc()` | run the script in a slot, stop it |
| `c.wait_feedback(ms)` | the newest controller state, empty when none came in time |
| `c.on_feedback(fn)`, `c.subscribe_feedback(on)` | call `fn` for each one; turn the stream on or off |
| `c.on(name, fn)`, `c.off(id)` | events. `"*"` is every event |
| `c.status()`, `c.account_status()` | JSON text |
| `c.simulated()` | true with exo-sim |
| `c.call(op, json)`, `c.notify(op, json)` | any other Runtime operation |
| `c.handle()` | the `exo_client*`, for any [C call](@api-c) |

`c.open_capture`, `c.get_frame` and `c.close_capture` exist, but the standard Runtime answers `capture_unavailable`.

## Player sign-in {#signin}

| Call | What it does |
|---|---|
| `c.require_sign_in(ms)`, `exo::require_sign_in(app_id)` | signs in if needed, gives your id for the player |
| `c.account_id()`, `c.is_signed_in()` | the id, empty when signed out; ask without a server |
| `c.sign_in()`, `c.sign_out()` | start the sign-in; sign out |

## Use it like a HID device {#hid}

| Call | What it does |
|---|---|
| `exo::HidPort dev(app_id, name)` | connect, sign in, start |
| `dev.set_payload(start, length)` | where your data sits in each report |
| `dev.write(report, len)`, `dev.write_none()` | send your data, or nothing this frame |
| `dev.read(ms)` | the full record, empty when none came. `exo::hid_value(x)` turns a value into a `float` |
| `dev.read_into(buf, len, ms)` | [the 64-byte report](@porting#layout) into your buffer |
| `dev.read_event()` | the event for `WaitForMultipleObjects` |
| `dev.install_gpc(source, slot)`, `dev.flush()` | install a script; drop waiting reports |
| `dev.reopen()`, `dev.cancel()` | connect again in place; wake every waiting read |
| `dev.handle()`, `dev.client()`, `dev.on_event(fn)` | the C handles; events |

`exo_t2.hpp` has the t2py names: `exo::t2py::init`, `Titan2`, `pack_values`, `last_error` and `shutdown`.

Other functions: `exo::ensure_ready(app_id)`, `exo::version()`, `exo::open_url(url)`.

## Errors {#errors}

Everything throws an `exo::ExoError`, with `code()`, `what()`, `result()` and `data_json()`. Below it: `RuntimeNotRunning`, `SignInRequired`, `SignInCancelled`, `SignInFailed`, `AccountIdUnavailable`, `SubscriptionRequired`, `AuxBusy`, `NoSession`, `BadRequest`, `LinkUnavailable`, `LinkDown`, `LinkTimeout`, `CoreError`, `CompileError`, `UnsupportedFormat`, `CompilerUnavailable`, `CaptureUnavailable`, `Timeout` and `Closed`. [Every code](@testing)

@warn Catch errors inside every `std::thread`. One that gets out of a thread ends the whole program. [An example](@testing#reconnect)

A `Client` and a `HidPort` can be moved, not copied. Use them from any thread. Do not destroy a client from inside its own event function.
