#include <windows.h>
#include <atomic>
#include <cstdio>
#include <fstream>
#include <iterator>
#include <string>
#include <thread>
#include "exo.hpp"

static std::string read_file(const char* path)
{
    std::ifstream f(path);
    return {std::istreambuf_iterator<char>(f), {}};
}

int main()
{
    try {
        exo::HidPort dev("com.example.cvapp", "My CV App");   // sign-in and session included
        dev.install_gpc(read_file("receiver.gpc"), 1);
        std::atomic<bool> run{true};

        std::thread writer([&] {                              // your writer thread
            try {
                for (int i = 0; run; i++) {
                    uint8_t report[65] = {0, 1, 0, uint8_t(i % 100)};   // byte 0 = report number
                    dev.write(report);                        // sends bytes 1..64, never waits
                    Sleep(16);
                }
            } catch (const exo::ExoError&) {                  // the Runtime went away
                run = false;
            }
        });
        try {
            for (int i = 0; run && i < 120; i++)              // your reader
                if (auto fb = dev.read(100); fb && i % 30 == 29)
                    std::printf("console gets %.1f\n", exo::hid_value(fb->val[exo::STICK_1_X]));
        } catch (const exo::ExoError& e) {
            std::puts(e.what());
        }
        run = false;
        writer.join();
    } catch (const exo::ExoError& e) {
        std::puts(e.what());
        return 1;
    }
    return 0;
}
