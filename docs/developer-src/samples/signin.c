#include <stdio.h>
#include "exo.h"

int main(void)
{
    exo_client *c;
    char id[EXO_ACCOUNT_ID_SIZE];               /* exo1_ and 32 characters */

    if (exo_connect("com.example.tracker", "Tracker", "1.0", &c) != EXO_OK) {
        puts(exo_last_error());
        return 1;
    }
    /* at once when already signed in; 0 = wait up to 15 minutes */
    if (exo_require_sign_in(c, NULL, 0, id, sizeof id) != EXO_OK) {
        puts(exo_last_error());                 /* cancelled, expired, offline ... */
        exo_close(c);
        return 1;
    }
    printf("your id for this player: %s\n", id);
    exo_close(c);
    return 0;
}
