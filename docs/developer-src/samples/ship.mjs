import { readFileSync } from "node:fs";
import { connect, ensureReady } from "@zerostick/exo";

const c = await connect({ appId: "com.example.tracker", appName: "Tracker" });
if ((await ensureReady({ client: c })).ready) {
  await c.start();
  await c.installGpc({ compiled: readFileSync("receiver.exogpc"), slot: 1 });
  await c.stop();
}
c.close();
