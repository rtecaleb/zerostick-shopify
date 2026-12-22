import { readFileSync } from "node:fs";
import { connect, ensureReady, STICK_1_X } from "@zerostick/exo";

// Yours: look at a frame; null = nothing found.
// This stand-in moves a pretend target from side to side.
function findTarget(frame) {
  const data = Buffer.alloc(5);
  data[0] = 1;
  data.writeInt16BE(Math.round(60 * Math.sin(frame / 40)), 1);   // dx
  data.writeInt16BE(0, 3);                                       // dy
  return data;
}

const c = await connect({ appId: "com.example.cvloop", appName: "CV loop" });
const ready = await ensureReady({ client: c });
if (ready.ready) {
  await c.start();
  await c.installGpc({ source: readFileSync("receiver.gpc", "utf8"), slot: 1 });
  for (let i = 0; i < 600; i++) {                 // ten seconds at 60 a second
    c.sendGcv(findTarget(i));                     // never waits
    const fb = await c.nextFeedback(16);          // null = nothing new in 16 ms
    if (fb && i % 60 === 59) console.log("console gets", Math.round(fb.val[STICK_1_X]));
  }
  await c.stop();
} else {
  console.log(ready.message);
}
c.close();
