---
title: Python reference
lead: The exo package. Python 3.8 or newer, nothing else to install.
---
```sh
pip install exo_sdk-1.0.0rc8-py3-none-any.whl
```

## Connect {#connect}

| Call | What it does |
|---|---|
| `exo.connect(app_id, app_name="", app_version="", port=None, timeout=5.0)` | connects to the Runtime and gives a `Client`. Raises `RuntimeNotRunning`. `timeout` is how long each call waits |
| `exo.is_present(timeout=1.5)` | true when the Runtime runs and has an EXO. Quick, no sign-in |
| `exo.ensure_ready(client, interactive=True, timeout=900, show_code=None)` | signs the player in if needed and checks the EXO. Gives a `Readiness`: true when ready, with `message`, `state` and `actions` |
| `exo.__version__` | the SDK version |

## Client {#client}

| Call | What it does |
|---|---|
| `c.start()`, `c.stop()` | take the EXO, give it back |
| `c.send_input({control: value})` | press these controls. Lasts 100 ms: send again to keep holding. A list of up to 42 values works too. Never waits |
| `c.release()` | let go of everything |
| `c.send_gcv(data)` | one frame of data for the script, at most 255 bytes. `None` = nothing this frame. Never waits |
| `c.install_gpc(source, slot, name=None, run=True, dialect="auto")` | compile, save in slot 1 to 8, run |
| `c.install_gpc(compiled=data, slot=1)` | the same with an `.exogpc` file's bytes |
| `c.compile_gpc(source)` | gives a `Compiled` with `bytecode` and `info` |
| `c.run_gpc_slot(n)`, `c.stop_gpc()` | run the script in a slot, stop it |
| `c.feedback(timeout=1.0)` | the newest controller state, or `None` when nothing came in time |
| `c.on_feedback(fn)`, `c.subscribe_feedback(on=True)` | call `fn(fb)` for each one; turn the stream on or off |
| `c.on(name, fn)`, `c.off(name, fn)` | events. `"*"` is every event |
| `c.status()`, `c.account_status()` | what the Runtime and the account say, as dicts |
| `c.sign_in()`, `c.sign_out()` | the player's sign-in on this PC |
| `c.simulated` | true with exo-sim |
| `c.join(token)` | a helper program joins your session |
| `c.call(op, **args)`, `c.notify(op, **args)` | any other Runtime operation |
| `c.close()` | end the session and the connection |

A `Feedback` has `actual` and `val` (42 numbers each), `led`, `led_rgb`, `ffb`, `texts` (what the script printed), `seq`, `t_ns` and `t_recv_ns`.

**Events:** `status`, `account`, `link.connected`, `link.disconnected`, `session.ended`, `seat.requested`, `feedback`, `error`, `closed`.

**Asking for the EXO.** When another program has it, `c.call("seat.request")` asks that program politely. It never takes it.

## Run a GCV worker {#gcv}

| Call | What it does |
|---|---|
| `exo.run_gcv(worker, client=c, frames=pictures)` | calls the worker for each picture and sends its data. Gives a `RunStats` |
| `exo.run_gcv(worker, app_id="...", frames=pictures)` | the same, and connects by itself |
| `stop=`, `max_frames=`, `on_result=` | a `threading.Event`, a number, and a function that gets each finished frame |
| `exo.no_capture(fps=60, width=1920, height=1080)` | blank pictures, for a program that owns the capture card |
| `stats.summary()` | counts and times, as a dict |

`frames` is anything that gives `(frame, capture time in ns)` pairs. `c.open_capture()` and `c.get_frame()` exist, but the standard Runtime answers `capture_unavailable`.

The worker's EXO extras (`exo.watch`, `exo.stage` and others) are on [GPC and GCV](@api-gpc-gcv#worker).

## Player sign-in {#signin}

From `exo.signin`. [When to use it](@sign-in#id)

| Call | What it does |
|---|---|
| `require_sign_in(app_id, app_name="")` | one line: signs in if needed, gives your id for the player |
| `AccountGate(client=None, app_id="", app_name="")` | the same as an object, for `with` |
| `gate.require_sign_in()`, `gate.is_signed_in()` | sign in if needed; ask without asking a server |
| `gate.get_account_id()`, `gate.sign_out()`, `gate.close()` | the id or `None`; sign out; done |

## Use it like a HID device {#hid}

From `exo.hidbridge`. [Porting guide](@porting#python)

| Call | What it does |
|---|---|
| `either("hid")` | this module when an EXO is here, else your own |
| `configure(app_id=, app_name=, payload_offset=, payload_length=)` | set once, before you open |
| `open(app_id, app_name)` | a `Bridge`: `write`, `read`, `read_feedback`, `install_gpc`, `close` |
| `enumerate()`, `device()`, `Device`, `is_exo(d)` | the hidapi names, and a check for the EXO |
| `HidDeviceFilter`, `find_all_hid_devices()` | the pywinusb names |

`exo.t2py` has `init`, `Titan2`, `last_error`, `pack_values` and `shutdown`. `exo.titan_bridge` has `TitanBridge`, `ControllerState`, `tap`, `either` and `run_gcv_worker`.

## Commands {#commands}

| Command | What it does |
|---|---|
| `exo-check .` | reads your project and prints the lines to add |
| `exo-gpc receiver.gpc` | [compiles a script](@packaging#exo-gpc) |
| `exo-sim --start-runtime` | [the simulated EXO](@test-without-exo) |
| `python -m exo.shim program.py` | runs a hidapi, pywinusb or t2py program unchanged |
| `python -m exo.t2py_check program.py` | lists lines that run on one device only |
| `python -m exo.native --cmake-dir` | where the C SDK for CMake is |

## Errors {#errors}

`exo.ExoError` has `code`, `message`, `data` and `fix`. Below it: `RuntimeNotRunning`, `SignInRequired`, `SubscriptionRequired`, `CompileError`, and from `exo.signin` also `SignInCancelled` and `AccountIdUnavailable`. [Every code](@testing)

## Threads and asyncio {#threads}

- Use one client from as many threads as you like.
- Your event functions run one after another on the SDK's own thread. A slow one delays the next event, never an answer.
- Calls wait. In asyncio, put them on a thread:

@code async_app.py
