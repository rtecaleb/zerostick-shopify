#include <stdio.h>
#include "exo_t2.h"

int main(void)
{
    exo_ready ready = { 0 };
    exo_t2 *t2;
    int i;

    ready.size = sizeof ready;
    if (exo_t2_init("com.example.mytool", "My Tool", 1, &ready) != EXO_OK) {
        puts(ready.message);
        return 1;
    }
    t2 = exo_t2_new();
    if (exo_t2_connect(t2)) {
        for (i = 0; i < 100; i++) {
            double values[2] = { 1, i % 50 };
            exo_t2_sendgvc(t2, values, 2, 0.02);
        }
        exo_t2_disconnect(t2);
    }
    exo_t2_free(t2);
    exo_t2_shutdown();
    return 0;
}
