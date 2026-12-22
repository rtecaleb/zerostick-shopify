#include "exo_t2.hpp"

int main()
{
    exo::t2py::init("com.example.mytool");
    exo::t2py::Titan2 t2;
    if (t2.connect())
        for (int i = 0; i < 100; i++)
            t2.sendgvc({1, double(i % 50)});
    return 0;
}
