import { createAccountGate, SignInCancelled } from "@zerostick/exo/signin";

const gate = await createAccountGate({ appId: "com.example.tracker", appName: "Tracker" });
try {
  const accountId = await gate.requireSignIn();        // at once when already signed in
  console.log("your id for this player:", accountId);  // exo1_ and 32 characters
} catch (e) {
  if (!(e instanceof SignInCancelled)) throw e;
  console.log(e.message);
  process.exitCode = 1;
} finally {
  gate.close();
}
