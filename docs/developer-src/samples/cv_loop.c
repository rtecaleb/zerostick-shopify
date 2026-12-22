#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <windows.h>
#include "exo.h"

/* Yours: look at a frame, return 1 when you found something.
 * This stand-in moves a pretend target from side to side. */
static int find_target(int frame, int *dx, int *dy)
{
    *dx = (int)(60.0 * sin(frame / 40.0));
    *dy = 0;
    return 1;
}

static void put_i16(unsigned char *p, int v)      /* gcv_read() is big-endian */
{
    p[0] = (unsigned char)((v >> 8) & 0xFF);
    p[1] = (unsigned char)(v & 0xFF);
}

static char *read_file(const char *path)
{
    FILE *f = fopen(path, "rb");
    char *s = f ? (char *)calloc(1, 65536) : NULL;
    if (f) { if (s) fread(s, 1, 65535, f); fclose(f); }
    return s;
}

int main(void)
{
    exo_client *c;
    exo_ready ready = { 0 };
    exo_feedback fb = { 0 };
    char *script = read_file("receiver.gpc");
    int i;

    ready.size = sizeof ready;
    fb.size = sizeof fb;
    if (!script) { puts("receiver.gpc is not here"); return 1; }
    if (exo_connect("com.example.cvloop", "CV loop", "1.0", &c) != EXO_OK) {
        puts(exo_last_error());
        return 1;
    }
    if (exo_ensure_ready(c, NULL, 1, 900000, &ready) != EXO_OK) {
        puts(ready.message);
        exo_close(c);
        return 1;
    }
    if (exo_start(c) != EXO_OK || exo_install_gpc(c, script, 1) != EXO_OK) {
        puts(exo_last_error());
        exo_close(c);
        return 1;
    }
    for (i = 0; i < 600; i++) {                   /* ten seconds at 60 a second */
        unsigned char data[5];
        int dx, dy;
        if (find_target(i, &dx, &dy)) {
            data[0] = 1;
            put_i16(data + 1, dx);
            put_i16(data + 3, dy);
            exo_send_gcv(c, data, sizeof data);   /* never waits */
        } else {
            exo_send_gcv(c, NULL, 0);             /* nothing this frame */
        }
        if (exo_wait_feedback(c, 16, &fb) == EXO_E_CLOSED) break;
        if (i % 60 == 59)
            printf("console gets %.0f\n", fb.val[EXO_STICK_1_X]);
    }
    exo_stop(c);
    exo_close(c);
    free(script);
    return 0;
}
