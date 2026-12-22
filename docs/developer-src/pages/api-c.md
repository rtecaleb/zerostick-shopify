---
title: C reference
lead: One DLL with a plain C99 header. It works with any compiler, and with any language that can call a DLL.
---
Include `exo.h`, link `lib/x64/exo.lib` (or `x86`), and put the matching `exo.dll` beside your program.

Calls give `EXO_OK` (0) or a negative `EXO_E_...` number.

## Connect and errors {#connect}

| Call | What it does |
|---|---|
| `exo_connect(app_id, name, version, &c)` | connects to the Runtime |
| `exo_connect_ex(&options, &c)` | the same with a port and a time limit |
| `exo_close(c)` | ends the session and frees the client. Safe while other threads are inside calls |
| `exo_is_present()` | 1 when the Runtime runs and has an EXO. Quick, no sign-in |
| `exo_is_simulated(c)` | 1 with exo-sim |
| `exo_last_error()`, `exo_last_error_code()` | the sentence to show, and the code |
| `exo_last_error_fix()`, `exo_last_error_data()` | the fix for you, and more details as JSON |
| `exo_version()`, `exo_strerror(rc)` | the DLL's version, a number in words |

## Make sure the player is ready {#ready}

| Call | What it does |
|---|---|
| `exo_ensure_ready(c, NULL, 1, ms, &ready)` | signs the player in if needed and checks the EXO. Fills an `exo_ready` |
| `exo_require_sign_in(c, NULL, 0, id, sizeof id)` | signs in if needed and gives your id for the player |
| `exo_is_signed_in(c)`, `exo_account_id(c, id, n)` | ask without a server; read the id |
| `exo_sign_in(c, 1, code, n)`, `exo_sign_out(c)` | start the sign-in; sign out |
| `exo_account_status_json(c, buf, n)` | the account, as JSON |
| `exo_show_ready_dialog(&ready)` | a ready-made message box |
| `exo_open_url(url)` | opens a page in the browser |

`exo_ready` has `ready`, `state`, `message`, `user_code`, `verification_uri` and `actions`. An id fits in `EXO_ACCOUNT_ID_SIZE` bytes.

## Drive {#drive}

| Call | What it does |
|---|---|
| `exo_start(c)`, `exo_stop(c)`, `exo_join(c, token)` | take the EXO, give it back, join a session |
| `exo_send_controls(c, ids, values, n)` | press these controls. Lasts 100 ms: send again to keep holding. Never waits |
| `exo_send_input(c, values, n)` | the same for the first n controls |
| `exo_release(c)` | let go of everything |
| `exo_send_gcv(c, data, len)` | one frame of data for the script, at most `EXO_GCV_MAX` bytes. `NULL` = nothing this frame. Never waits |

## Scripts {#scripts}

| Call | What it does |
|---|---|
| `exo_install_gpc(c, source, slot)` | compile, save in slot 1 to 8, run |
| `exo_install_gpc_ex(c, &options, &json)` | the same with a compiled file, a name, or without running it |
| `exo_compile_gpc(c, source, &bytes, &len, &report)` | compile only |
| `exo_run_gpc_slot(c, slot)` | run the script in a slot. 0 stops it |

## Read the controller {#feedback}

| Call | What it does |
|---|---|
| `exo_wait_feedback(c, ms, &fb)` | the newest state. `EXO_E_TIMEOUT` when none came |
| `exo_on_feedback(c, fn, user)` | calls `fn` for each one |
| `exo_subscribe_feedback(c, on)` | turns the stream on or off |

`exo_feedback` has `actual[42]`, `val[42]`, `led[4]`, `led_rgb[4]`, `ffb[4]`, `seq` and two times. Set its `size` first.

## Events and everything else {#events}

| Call | What it does |
|---|---|
| `exo_on_event(c, fn, user)` | one function for all events. `ev->name`, and `ev->json` with the details |
| `exo_status_json(c, buf, n)` | the status. Gives the size it needs when `buf` is too small |
| `exo_call_json(c, op, args, &json)`, `exo_notify_json(c, op, args)` | any other Runtime operation |
| `exo_free(p)` | frees text and bytes the DLL gave you. Never use `free` |
| `exo_open_capture`, `exo_get_frame`, `exo_close_capture` | the standard Runtime answers `EXO_E_CAPTURE_UNAVAILABLE` |

## Use it like a HID device {#hid}

`exo_hid.h`, in the same DLL. [Porting guide](@porting)

| Call | What it does |
|---|---|
| `exo_hid_open(app_id, name, &h)`, `exo_hid_open_ex(&options, &h)` | connect, sign in, start |
| `exo_hid_set_payload(h, start, length)` | where your data sits in each report |
| `exo_hid_write(h, report, len)`, `exo_hid_write_none(h)` | send your data, or nothing this frame. Never waits |
| `exo_hid_read(h, buf, len, ms)` | [the 64-byte report](@porting#layout). `EXO_E_TIMEOUT` when none came |
| `exo_hid_read_feedback(h, &fb, ms)` | the full record, 384 bytes, exact values |
| `exo_hid_read_event(h)` | an event for `WaitForMultipleObjects`. Do not reset or close it |
| `exo_hid_install_gpc(h, source, slot)`, `exo_hid_flush(h)` | install a script; drop waiting reports |
| `exo_hid_reopen(h)` | connect again on the same handle |
| `exo_hid_cancel(h)`, `exo_hid_close(h)` | wake every waiting read; then close |
| `exo_hid_client(h)`, `exo_hid_on_event(h, fn, user)` | the client for all other calls; events |

`exo_hid_compat.h` adds `exo_hid_compat_is_exo(h)`, `exo_hid_compat_handle(h)` and `exo_hid_compat_present()`. [One header](@porting#compat)

Coming from t2py: `exo_t2.h` has `exo_t2_init`, `exo_t2_new`, `exo_t2_connect`, `exo_t2_sendgvc`, `exo_t2_disconnect`, `exo_t2_free`, `exo_t2_shutdown`, `exo_t2_is_connected`, `exo_t2_pack` and `exo_t2_getdisc`.

## Threads and memory {#threads}

- Every call may come from any thread.
- Your event function runs on the DLL's thread, one event at a time. You may call the SDK from it.
- Error texts belong to the thread that made the call, until its next call.
- Texts in an event and in a frame are borrowed. Copy what you keep.
- Set `size = sizeof` in every struct that has a `size` field.

**Other languages.** Rust, Go, Delphi or AutoHotkey can load `exo.dll` with their usual way to call C. The calls are `__cdecl`, and no struct is passed by value. We have not tested those languages.
