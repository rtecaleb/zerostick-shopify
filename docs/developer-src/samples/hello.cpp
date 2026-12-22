#include <chrono>
#include <cstdio>
#include <thread>
#include "exo.hpp"

int main()
{
    try {
        exo::Client c("com.example.hello", "Hello EXO", "1.0");
        auto ready = c.ensure_ready();            // the player signs in here, once per PC
        if (!ready) {
            std::puts(ready.message.c_str());     // a sentence for the player
            return 1;
        }
        c.start();                                // one program at a time
        c.send_input({{exo::BUTTON_16, 100}});    // hold Cross / A
        std::this_thread::sleep_for(std::chrono::seconds(2));
        c.release();                              // let go of everything
        c.stop();
        std::puts("done");
    } catch (const exo::ExoError& e) {            // no Runtime, EXO in use, ...
        std::puts(e.what());
        return 1;
    }
    return 0;
}
