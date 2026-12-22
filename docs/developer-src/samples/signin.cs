using System;
using ZeroStick.Exo;

static class Program
{
    static int Main()
    {
        try
        {
            using (var c = new Client("com.example.tracker", "Tracker", "1.0"))
            {
                string id = c.RequireSignIn();        // at once when already signed in
                Console.WriteLine("your id for this player: " + id);
            }
        }
        catch (SignInCancelledException e)            // cancelled, or the time ran out
        {
            Console.WriteLine(e.Message);
            return 1;
        }
        catch (ExoException e)
        {
            Console.WriteLine(e.Message);
            return 1;
        }
        return 0;
    }
}
