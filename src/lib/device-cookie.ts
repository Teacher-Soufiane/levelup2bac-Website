/** Random id for this browser, used to limit a student account to 2 devices. */
export const DEVICE_COOKIE = "lu_device";
export const DEVICE_COOKIE_MAX_AGE = 60 * 60 * 24 * 400; // the most browsers keep a cookie

/** A short, human name for a device, from its user agent: "Android phone · Chrome". */
export function deviceLabel(ua: string | null | undefined) {
  const s = ua ?? "";
  const os = /iPhone/.test(s)
    ? "iPhone"
    : /iPad/.test(s)
      ? "iPad"
      : /Android/.test(s)
        ? /Mobile/.test(s) ? "Android phone" : "Android tablet"
        : /Windows/.test(s)
          ? "Windows PC"
          : /Mac OS X|Macintosh/.test(s)
            ? "Mac"
            : /CrOS/.test(s)
              ? "Chromebook"
              : /Linux/.test(s)
                ? "Linux PC"
                : "Device";
  const browser = /Edg\//.test(s)
    ? "Edge"
    : /OPR\/|Opera/.test(s)
      ? "Opera"
      : /SamsungBrowser/.test(s)
        ? "Samsung Internet"
        : /Firefox\//.test(s)
          ? "Firefox"
          : /Chrome\//.test(s)
            ? "Chrome"
            : /Safari\//.test(s)
              ? "Safari"
              : "";
  return browser ? `${os} · ${browser}` : os;
}
