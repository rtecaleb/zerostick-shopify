---
title: Player sign-in
lead: A PC program that drives the EXO needs the player to be signed in to their free ZeroStick account. You write nothing for it. The EXO Runtime shows the sign-in, once on each PC, and the player's EXO checks it.
---

@flow signin | The Runtime does all of it. Your program waits for one call.

## What you do {#nothing}

Call `ensure_ready` before you start, as every example here does. If the player is signed in it returns at once. If not, their browser opens the EXO sign-in page and the call waits.

If your program skips that, the player still gets a small sign-in window from the Runtime when your program starts. Until they sign in, start answers `sign_in_required` and nothing you send reaches the EXO.

@ok Your program never sees a password, an email address or a token. Playing with the EXO itself needs no account at all.

## What the player sees {#player}

@pic dev-docs-signin-gate-intro.png|1280|800|A dark window titled Sign in with your EXO account, with a Not now button and a Sign in button.|1. Your program asks. The player presses Sign in.
@pic dev-docs-signin-gate-waiting.png|1280|800|A window titled Finish signing in in your browser, showing a short code and a Cancel button.|2. The browser opens. The code is for people who approve on a phone.
@pic dev-docs-signin-gate-done.png|1280|800|A window that says You're signed in.|3. Done, for every EXO program on this PC.

These windows are what a web page or an Electron app shows. A Python, Node, C, C++ or C# program gets the same browser page, and can show the code in its own window.

## When it ends {#lasts}

- **Offline is fine.** After the first sign-in there is no time limit. The Runtime looks at the sign-in saved on the PC and asks no server.
- **It ends** when the player signs out, or when the account service says it is no longer valid: signed out elsewhere, or not seen for 180 days. Then they sign in again.
- **If it ends while you run**, the EXO lets go of your input and `session.ended` arrives. Call `ensure_ready` again.

## Get an id for the player {#id}

Only if you want one, for example to find a customer in your own records.

@tabs signin signin.py signin.mjs signin.c signin.cpp signin.cs

```out
your id for this player: exo1_ and 32 letters and digits
```

- **The same player gets the same id** in your program, on every PC, as long as your app id stays the same.
- **Every developer gets a different id** for that player. It cannot be turned back into an account or an email address.
- **It is a name tag, not a key.** Your program runs on the player's PC, where anything can be changed. Keep your own licence checks on your side.
- The first read needs the internet. After that it is kept on the PC.

## Show the code yourself {#code}

While the call waits, an `account` event arrives with `state` `waiting`, the `user_code` and a `message` you can show. In Python, pass `show_code=your_function` to `ensure_ready` or `require_sign_in`. In JavaScript, pass your own `ui` to `createAccountGate`, or import `domGateUI` to draw the windows above.

## When it does not work {#errors}

| Code | What happened | What to do |
|---|---|---|
| `sign_in_required` | Nobody has signed in on this PC | Call `ensure_ready`, then start again |
| `sign_in_cancelled` | The player pressed Cancel or Not now | Offer the button again |
| `sign_in_expired` | The code ran out after 15 minutes | Try again for a new code |
| `sign_in_timeout` | Your own time limit passed | Try again, or allow longer |
| `sign_in_failed` | The sign-in could not start, usually no internet | Check the connection, try again |
| `account_id_unavailable`, `offline` | Signed in, but the id could not be read yet | Try again later; the program can still run |

## What it is not {#not}

It is not a licence check on your program, and it cannot turn a program off. Once the player is signed in, the Runtime refuses no program, whatever its name. App ids that start with `com.zerostick.` are reserved for our own programs. Please pick your own.

`sign_out` signs the player out of every EXO program on the PC, EXO Studio too. Most programs never need it.
