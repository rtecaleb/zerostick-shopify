from exo import t2py                          # was: import t2py

t2py.init("com.example.mytool")               # new: the sign-in, once per PC

t2 = t2py.Titan2()
if t2.connect():
    for i in range(100):
        t2.sendgvc([1, i % 50])               # unchanged: up to 12 numbers
    t2.disconnect()
else:
    print(t2py.last_error())
