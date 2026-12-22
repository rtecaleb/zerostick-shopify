#include <stdio.h>
#include <windows.h>
#include "exo.h"

int main(void)
{
    exo_client *c;
    exo_ready ready = { 0 };
    int   id = EXO_BUTTON_16;                 /* Cross / A */
    float on = 100.0f;

    ready.size = sizeof ready;
    if (exo_connect("com.example.hello", "Hello EXO", "1.0", &c) != EXO_OK) {
        puts(exo_last_error());               /* the EXO Runtime is not running */
        return 1;
    }
    /* the player signs in here, once per PC (waits up to 15 minutes) */
    if (exo_ensure_ready(c, NULL, 1, 900000, &ready) != EXO_OK) {
        puts(ready.message);                  /* a sentence for the player */
        exo_close(c);
        return 1;
    }
    if (exo_start(c) == EXO_OK) {             /* one program at a time */
        for (int i = 0; i < 100; i++) {       /* about two seconds */
            exo_send_controls(c, &id, &on, 1);  /* lasts 100 ms: keep sending */
            Sleep(20);
        }
        exo_release(c);                       /* let go of everything */
        exo_stop(c);
        puts("done");
    } else {
        puts(exo_last_error());
    }
    exo_close(c);
    return 0;
}
