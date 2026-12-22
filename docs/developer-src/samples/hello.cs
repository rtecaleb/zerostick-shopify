using System;
using System.Collections.Generic;
using System.Threading;
using ZeroStick.Exo;

static class Program
{
    static int Main()
    {
        try
        {
            using (var c = new Client("com.example.hello", "Hello EXO", "1.0"))
            {
                var ready = c.EnsureReady();              // the player signs in here, once per PC
                if (!ready.Ready)
                {
                    Console.WriteLine(ready.Message);     // a sentence for the player
                    return 1;
                }
                c.Start();                                // one program at a time
                for (int i = 0; i < 100; i++)             // about two seconds
                {
                    // Cross / A. Lasts 100 ms: keep sending
                    c.SendInput(new Dictionary<int, float> { { Controls.Button16, 100 } });
                    Thread.Sleep(20);
                }
                c.Release();                              // let go of everything
                c.Stop();
                Console.WriteLine("done");
            }
        }
        catch (ExoException e)                            // no Runtime, EXO in use, ...
        {
            Console.WriteLine(e.Message);
            return 1;
        }
        return 0;
    }
}
