import { connect, ensureReady, BUTTON_16 } from "@zerostick/exo";

const appId = "com.example.hello";          // yours, for ever: com.yourname.yourapp

const c = await connect({ appId, appName: "Hello EXO" });
const ready = await ensureReady({ client: c });   // the player signs in here, once per PC
if (ready.ready) {
  await c.start();                          // take the EXO: one program at a time
  for (let i = 0; i < 100; i++) {           // about two seconds
    c.sendInput({ [BUTTON_16]: 100 });      // Cross / A. Lasts 100 ms: keep sending
    await new Promise((done) => setTimeout(done, 20));
  }
  await c.release();                        // let go of everything
  await c.stop();
  console.log("done");
} else {
  console.log(ready.message);               // a sentence for the player: show it as it is
}
c.close();
