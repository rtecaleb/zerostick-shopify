#include <stdio.h>
#include <string.h>
#include <windows.h>
#include "exo_hid_compat.h"                  /* the line you add, after windows.h */
#include <setupapi.h>
#include <hidsdi.h>

#define MY_VID 0x0000                        /* your device's own IDs */
#define MY_PID 0x0000

/* Your discovery, as it is today, with one extra check. */
static HANDLE open_device(void)
{
    GUID hid;
    HDEVINFO set;
    SP_DEVICE_INTERFACE_DATA item = { sizeof item };
    HANDLE found = INVALID_HANDLE_VALUE;
    DWORD i;

    HidD_GetHidGuid(&hid);
    set = SetupDiGetClassDevsW(&hid, NULL, NULL, DIGCF_PRESENT | DIGCF_DEVICEINTERFACE);
    if (set == INVALID_HANDLE_VALUE) return found;
    for (i = 0; found == INVALID_HANDLE_VALUE
                && SetupDiEnumDeviceInterfaces(set, NULL, &hid, i, &item); i++) {
        union { SP_DEVICE_INTERFACE_DETAIL_DATA_W d; BYTE room[1024]; } u;
        HIDD_ATTRIBUTES a = { sizeof a };
        HANDLE h;
        u.d.cbSize = sizeof u.d;
        if (!SetupDiGetDeviceInterfaceDetailW(set, &item, &u.d, sizeof u, NULL, NULL)) continue;
        h = CreateFileW(u.d.DevicePath, GENERIC_READ | GENERIC_WRITE,
                        FILE_SHARE_READ | FILE_SHARE_WRITE, NULL, OPEN_EXISTING,
                        FILE_FLAG_OVERLAPPED, NULL);
        if (h == INVALID_HANDLE_VALUE) continue;
        if ((HidD_GetAttributes(h, &a) && a.VendorID == MY_VID && a.ProductID == MY_PID)
            || exo_hid_compat_is_exo(h))     /* the check you add */
            found = h;
        else
            CloseHandle(h);
    }
    SetupDiDestroyDeviceInfoList(set);
    return found;
}

int main(void)
{
    HANDLE dev = open_device();
    OVERLAPPED w = { 0 }, r = { 0 };
    BYTE out[65], in[65];
    DWORD n;
    int i;

    if (dev == INVALID_HANDLE_VALUE) { puts("no device found"); return 1; }
    w.hEvent = CreateEventW(NULL, TRUE, FALSE, NULL);
    r.hEvent = CreateEventW(NULL, TRUE, FALSE, NULL);
    for (i = 0; i < 120; i++) {
        memset(out, 0, sizeof out);          /* byte 0 = the report number */
        out[1] = 1;                          /* reaches gcv_read(0) */
        out[3] = (BYTE)(i % 100);            /* reaches gcv_read(2) */
        if (!WriteFile(dev, out, sizeof out, NULL, &w) && GetLastError() != ERROR_IO_PENDING) break;
        GetOverlappedResult(dev, &w, &n, TRUE);
        if (!ReadFile(dev, in, sizeof in, NULL, &r) && GetLastError() != ERROR_IO_PENDING) break;
        if (WaitForSingleObject(r.hEvent, 1000) != WAIT_OBJECT_0) { CancelIo(dev); continue; }
        if (GetOverlappedResult(dev, &r, &n, FALSE) && i % 30 == 29)
            printf("L2 / LT held %d\n", in[2 + 7]);   /* the EXO's own layout */
        Sleep(16);
    }
    CloseHandle(dev);
    CloseHandle(w.hEvent);
    CloseHandle(r.hEvent);
    return 0;
}
