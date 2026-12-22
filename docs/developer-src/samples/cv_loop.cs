using System;
using System.IO;
using ZeroStick.Exo;

static class Program
{
    // Yours: look at a frame; null = nothing found.
    // This stand-in moves a pretend target from side to side.
    static byte[] FindTarget(int frame)
    {
        short dx = (short)(60 * Math.Sin(frame / 40.0)), dy = 0;
        return new byte[] { 1, (byte)(dx >> 8), (byte)dx, (byte)(dy >> 8), (byte)dy };
    }

    static int Main()
    {
        try
        {
            using (var c = new Client("com.example.cvloop", "CV loop", "1.0"))
            {
                var ready = c.EnsureReady();
                if (!ready.Ready) { Console.WriteLine(ready.Message); return 1; }
                c.Start();
                c.InstallGpc(File.ReadAllText("receiver.gpc"), 1);
                for (int i = 0; i < 600; i++)              // ten seconds at 60 a second
                {
                    c.SendGcv(FindTarget(i));              // never waits
                    var fb = c.WaitFeedback(16);           // null = nothing new in 16 ms
                    if (fb != null && i % 60 == 59)
                        Console.WriteLine("console gets {0:0}", fb.Val[Controls.Stick1X]);
                }
                c.Stop();
            }
        }
        catch (ExoException e)
        {
            Console.WriteLine(e.Message);
            return 1;
        }
        return 0;
    }
}
