from exo.signin import AccountGate, SignInCancelled

with AccountGate(app_id="com.example.tracker", app_name="Tracker") as gate:
    try:
        account_id = gate.require_sign_in()     # at once when already signed in
    except SignInCancelled as e:
        print(e.message)
        raise SystemExit(1)
    print("your id for this player:", account_id)     # exo1_ and 32 characters
