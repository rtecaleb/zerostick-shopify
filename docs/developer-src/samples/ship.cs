using System;
using System.IO;
using ZeroStick.Exo;

static class Program
{
    static void Main()
    {
        using (var c = new Client("com.example.tracker", "Tracker", "1.0"))
        {
            if (!c.EnsureReady().Ready) return;
            c.Start();
            c.InstallGpcCompiled(File.ReadAllBytes("receiver.exogpc"), 1);
            c.Stop();
            Console.WriteLine("installed");
        }
    }
}
