using ZeroStick.Exo.T2py;

static class Program
{
    static void Main()
    {
        T2.Init("com.example.mytool");
        using (var t2 = new Titan2())
            if (t2.Connect())
                for (int i = 0; i < 100; i++)
                    t2.SendGvc(new double[] { 1, i % 50 });
    }
}
