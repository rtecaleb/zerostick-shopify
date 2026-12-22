#include <stdio.h>
#include "exo.h"

int main(void)
{
    static unsigned char bytes[262144];
    exo_gpc_install job = { 0 };
    exo_ready ready = { 0 };
    exo_client *c;
    FILE *f = fopen("receiver.exogpc", "rb");

    if (!f) { puts("receiver.exogpc is not here"); return 1; }
    ready.size = sizeof ready;
    job.size = sizeof job;
    job.compiled = bytes;
    job.compiled_len = fread(bytes, 1, sizeof bytes, f);
    job.slot = 1;
    fclose(f);

    if (exo_connect("com.example.tracker", "Tracker", "1.0", &c) != EXO_OK) {
        puts(exo_last_error());
        return 1;
    }
    if (exo_ensure_ready(c, NULL, 1, 900000, &ready) != EXO_OK || exo_start(c) != EXO_OK
        || exo_install_gpc_ex(c, &job, NULL) != EXO_OK)
        puts(exo_last_error());
    else
        puts("installed");
    exo_close(c);
    return 0;
}
