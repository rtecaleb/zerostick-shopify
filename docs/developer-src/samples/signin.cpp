#include <cstdio>
#include <string>
#include "exo.hpp"

int main()
{
    try {
        exo::Client c("com.example.tracker", "Tracker", "1.0");
        std::string id = c.require_sign_in();   // at once when already signed in
        std::printf("your id for this player: %s\n", id.c_str());
    } catch (const exo::SignInCancelled& e) {   // cancelled, or the time ran out
        std::puts(e.what());
        return 1;
    } catch (const exo::ExoError& e) {
        std::puts(e.what());
        return 1;
    }
    return 0;
}
