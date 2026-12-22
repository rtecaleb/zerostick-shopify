---
title: Errors and reconnecting
lead: Every error has a code for your program, a sentence for the player and a fix for you.
---
## Read an error {#read}

| Language | The code | For the player | The fix, for you |
|---|---|---|---|
| Python | `e.code` | `e.message` | `e.fix` |
| JavaScript | `e.code` | `e.data.message` when it is there, else `e.message` | `e.fix` |
| C | `exo_last_error_code()` | `exo_last_error()` | `exo_last_error_fix()` |
| C++ | `e.code()` | `e.what()` | `exo_last_error_fix()` |
| C# | `e.Code` | `e.Message` | the table below |

Sending never waits, so a problem found later arrives as an `error` event, at most one a second.

## The Runtime went away: connect again {#reconnect}

| What happened | What you see | What to do |
|---|---|---|
| The EXO was unplugged | `link.disconnected`, and later `link.connected`. Calls answer `link_down` meanwhile | Nothing. Your session is kept |
| The Runtime closed or restarted | every call answers `closed` | Close your client, connect, `ensure_ready`, start |

Try about once a second, and never loop on `closed` without a pause. In a read loop, only a timeout means "go on".

Python does this in [the complete program](@tutorial#main). In C++, catch errors **inside each thread**: one that leaves a `std::thread` ends your whole program.

@code reconnect.cpp

With the HID-style calls it is one call on the same handle: `exo_hid_reopen(h)`, or `port.reopen()` in C++.

## Errors a player can fix {#player}

Show the message as it is.

| Code | What happened | What helps |
|---|---|---|
| `runtime_not_running` | The Runtime is not installed or not running | Install it, or start it from the Start menu |
| `link_unavailable`, `no_core` | No EXO is connected | Plug it in and turn on EXO Studio in its app |
| `link_down` | The connection to the EXO was lost | Wait: it comes back by itself |
| `link_timeout` | The EXO did not answer in time | Try again. If it stays, unplug the EXO and plug it in |
| `aux_busy` | Another program has the EXO | Press Stop there or close it |
| `sign_in_required` | Nobody signed in on this PC yet | Call `ensure_ready` |
| `signing_in` | The player is signing in now | Wait for the call, do not poll |
| `sign_in_cancelled`, `sign_in_expired`, `sign_in_timeout`, `sign_in_failed` | The sign-in did not finish | Offer it again. [More](@sign-in#errors) |
| `update_required` | The EXO's firmware is too old for PC programs | Update it in EXO Studio or the EXO app |
| `offline` | This PC must be online once | Connect to the internet and try again |
| `device_limit` | The account is in use on too many EXOs | The message says when it frees up |
| `subscription_required` | Not used today: the EXO needs no subscription | Show the message, should you ever get it |

## Errors in the program {#developer}

| Code | What happened | The fix |
|---|---|---|
| `closed` | The connection to the Runtime ended | Connect again, above |
| `timeout` | No answer from the Runtime in time | Check that it still runs, try again |
| `no_session` | You sent something before start or after stop | Call `start` first |
| `bad_request` | A value is wrong; the message names it | Check slots (1 to 8), controls (0 to 41), and `size` in C structs |
| `compile_error` | The script does not compile | The data has the line and column |
| `unsupported_format` | A script compiled for another device | Install the `.gpc` source, or a file from `exo-gpc` |
| `compiler_unavailable` | This Runtime has no script compiler | Update the Runtime |
| `core_error` | The EXO refused the request | The message says why |
| `core_busy` | Too many requests are waiting | Wait for each answer |
| `capture_unavailable` | The Runtime could not open a capture card | [Bring your own pictures](@capture-cv#frames) |
| `account_id_unavailable` | Signed in, but the id is not there yet | Wait for `require_sign_in` to return |
| `unknown_op`, `not_implemented` | The Runtime is older than your SDK | Ask the player to update it |
| `api_mismatch`, `protocol` | The SDK and the Runtime do not match | Update both |
| `not_loopback` | You tried to reach another PC | Leave the host alone. The Runtime takes programs on the same PC only |
| `not_allowed` | A web page asked for something only a program may do | Call it from your program |
| `no_websocket` | This JavaScript is too old | Node 22 or newer, or pass `WebSocket` to `connect` |
| `buffer_too_small`, `out_of_memory` | A buffer or the PC ran out of room | The message names the size |
| `internal`, `hello_first` | A fault that is not yours, or a hand-written client | Try once more, then [tell us](@support) |

## Test it well {#test}

1. Run it against [exo-sim](@test-without-exo).
2. Test your script alone with [`exo-sim trace`](@test-without-exo#trace).
3. Close the Runtime while your program runs. It should wait and carry on.
4. Sign out, then start your program. The player should see the sign-in.
5. Play with it on a real EXO and a real console.
