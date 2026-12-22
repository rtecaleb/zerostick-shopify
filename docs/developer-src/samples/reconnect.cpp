#include <atomic>
#include <chrono>
#include <cstdio>
#include <thread>
#include "exo.hpp"

static std::atomic<bool> run{true};

static void one_session()
{
    exo::Client c("com.example.cvloop", "CV loop", "1.0");
    if (auto ready = c.ensure_ready(); !ready) { std::puts(ready.message.c_str()); return; }
    c.start();                                   // your script is still in its slot
    while (run) {
        c.send_gcv(std::vector<uint8_t>{0, 0, 0, 0, 0});
        c.wait_feedback(16);                     // throws exo::Closed when the Runtime goes
    }
    c.stop();
}

int main()
{
    std::thread worker([] {
        while (run) {
            try { one_session(); }
            catch (const exo::RuntimeNotRunning&) { std::puts("waiting for the EXO Runtime"); }
            catch (const exo::Closed&) { std::puts("the EXO Runtime went away"); }
            catch (const exo::ExoError& e) { std::puts(e.what()); run = false; }
            std::this_thread::sleep_for(std::chrono::seconds(1));
        }
    });
    std::this_thread::sleep_for(std::chrono::seconds(20));      // your program's own work
    run = false;
    worker.join();
    return 0;
}
