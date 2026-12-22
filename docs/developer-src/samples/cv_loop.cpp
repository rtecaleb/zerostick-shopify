#include <chrono>
#include <cmath>
#include <cstdio>
#include <fstream>
#include <iterator>
#include <optional>
#include <string>
#include <thread>
#include <vector>
#include "exo.hpp"

// Yours: look at a frame; std::nullopt = nothing found.
// This stand-in moves a pretend target from side to side.
static std::optional<std::vector<uint8_t>> find_target(int frame)
{
    auto dx = static_cast<int16_t>(60 * std::sin(frame / 40.0));
    int16_t dy = 0;
    return std::vector<uint8_t>{1, uint8_t(dx >> 8), uint8_t(dx), uint8_t(dy >> 8), uint8_t(dy)};
}

int main()
{
    try {
        std::ifstream f("receiver.gpc");
        std::string script{std::istreambuf_iterator<char>(f), {}};

        exo::Client c("com.example.cvloop", "CV loop", "1.0");
        if (auto ready = c.ensure_ready(); !ready) {
            std::puts(ready.message.c_str());
            return 1;
        }
        c.start();
        c.install_gpc(script, 1);
        for (int i = 0; i < 600; i++) {               // ten seconds at 60 a second
            c.send_gcv(find_target(i));               // never waits
            auto fb = c.wait_feedback(16);            // empty = nothing new in 16 ms
            if (fb && i % 60 == 59)
                std::printf("console gets %.0f\n", fb->val[exo::STICK_1_X]);
        }
        c.stop();
    } catch (const exo::ExoError& e) {
        std::puts(e.what());
        return 1;
    }
    return 0;
}
