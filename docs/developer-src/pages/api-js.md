---
title: JavaScript reference
lead: The @zerostick/exo package, for Node 22 or newer, Electron and web pages on the player's own PC. No dependencies.
---
```sh
npm install ./zerostick-exo-1.0.0-rc.8.tgz
```

## Connect {#connect}

| Call | What it does |
|---|---|
| `connect({ appId, appName, appVersion, port, timeoutMs, WebSocket })` | gives a `Client`. `port` is found by itself |
| `isPresent()` | true when the Runtime runs and has an EXO. Quick, no sign-in |
| `ensureReady({ client, interactive, timeoutMs, showCode })` | signs the player in if needed and checks the EXO. Gives `{ ready, state, message, actions }` |
| `findRuntimePort()` | the port `connect` would use |
| `VERSION`, `API_VERSION`, `DEFAULT_PORT`, `RUNTIME_MISSING` | the SDK version, the API version, 47821, and a sentence for a player without the Runtime |

In Node, `connect` finds a Runtime that had to move to another port. A web page cannot read files: it uses `DEFAULT_PORT` or the `port` you pass.

## Client {#client}

Calls give a promise. The three `send` calls and `notify` do not wait.

| Call | What it does |
|---|---|
| `await c.start()`, `await c.stop()` | take the EXO, give it back |
| `c.sendInput({ [BUTTON_16]: 100 })` | press these controls. Lasts 100 ms: send again to keep holding. An array of up to 42 works too |
| `await c.release()` | let go of everything |
| `c.sendGcv(bytes)` | one frame of data for the script, at most 255 bytes. `null` = nothing this frame |
| `await c.installGpc({ source, slot, name, run, dialect })` | compile, save in slot 1 to 8, run |
| `await c.installGpc({ compiled, slot })` | the same with an `.exogpc` file's bytes |
| `await c.compileGpc(source)` | gives `{ compiled, report, ... }` |
| `await c.runGpcSlot(n)`, `await c.stopGpc()` | run the script in a slot, stop it |
| `await c.nextFeedback(1000)` | the next controller state, or `null` when nothing came in time |
| `c.onFeedback(fn)`, `c.subscribeFeedback(on)` | call `fn(fb)` for each one; turn the stream on or off |
| `c.on(name, fn)`, `c.off(name, fn)` | events. `"*"` is every event |
| `await c.status()`, `await c.accountStatus()` | what the Runtime and the account say |
| `await c.signIn()`, `await c.signOut()` | the player's sign-in on this PC |
| `await c.join(token)` | a helper program joins your session |
| `await c.call(op, args)`, `c.notify(op, args)` | any other Runtime operation |
| `c.close()` | end the session and the connection |

A feedback has `actual` and `val` (42 numbers each), `led`, `ledRgb`, `ffb`, `texts`, `seq` and `tNs`. `openCapture` and `getFrame` exist, but the standard Runtime answers `capture_unavailable`.

## Player sign-in {#signin}

From `@zerostick/exo/signin`, with types. [When to use it](@sign-in#id)

| Call | What it does |
|---|---|
| `createAccountGate({ client, appId, appName, ui })` | gives a gate |
| `gate.requireSignIn()` | signs in if needed, gives your id for the player |
| `gate.isSignedIn()`, `gate.getAccountId()`, `gate.signOut()`, `gate.close()` | ask, read, sign out, done |
| `requireSignIn({ appId, appName })`, `isSignedIn`, `getAccountId`, `signOut` | the same in one line each |
| `domGateUI()`, `consoleGateUI()` | the ready-made windows for a page, and lines for a terminal |

In a page or an Electron window, the gate draws its own dark window over your page.

## From a web page {#page}

The Runtime takes pages from `http://localhost` and `http://127.0.0.1` only. Serve your page from the player's own PC.

@code page.html

## Commands {#commands}

`npx exo-check .` reads your project and prints the lines to add.

## Errors {#errors}

`ExoError` has `code`, `message`, `data` and `fix`. Below it: `SignInRequired`, `SubscriptionRequired`, `CompileError`, and from the sign-in module `SignInCancelled` and `AccountIdUnavailable`. When the Runtime goes away, `closed` fires once and every call fails with the code `closed`. [Every code](@testing)
