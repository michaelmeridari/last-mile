//! lastmile:// links. Windows is told about them each time the app opens, for this person only, so moving the file mends itself.
//! Straight calls to Windows, so there's nothing more to download to build it.
use std::ffi::c_void;
use std::ptr::{null, null_mut};

type H = *mut c_void;
#[link(name = "user32")]
extern "system" {
    fn FindWindowW(class: *const u16, title: *const u16) -> H;
    fn IsIconic(w: H) -> i32;
    fn ShowWindow(w: H, how: i32) -> i32;
    fn SetForegroundWindow(w: H) -> i32;
}
#[link(name = "kernel32")]
extern "system" {
    fn CreateMutexW(safe: *const c_void, own: i32, name: *const u16) -> H;
    fn GetLastError() -> u32;
}
#[link(name = "advapi32")]
extern "system" {
    fn RegSetKeyValueW(key: H, sub: *const u16, name: *const u16, kind: u32, data: *const c_void, len: u32) -> i32;
}
const USER: H = 0x8000_0001_u32 as i32 as isize as H;
const TEXT: u32 = 1;
const ALREADY: u32 = 183;
const RESTORE: i32 = 9;

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain([0]).collect()
}

/// Is this the only one open? The mark goes when the program does.
pub fn first() -> bool {
    unsafe {
        let m = CreateMutexW(null(), 0, wide("Local\\LastMileApp").as_ptr());
        m == null_mut() || GetLastError() != ALREADY
    }
}

/// The one that's open, to the front. False if it can't be found.
pub fn show() -> bool {
    unsafe {
        let w = FindWindowW(wide(crate::CLASS).as_ptr(), null());
        if w.is_null() {
            return false;
        }
        if IsIconic(w) != 0 {
            ShowWindow(w, RESTORE);
        }
        SetForegroundWindow(w);
        true
    }
}

/// lastmile:// is ours. If Windows won't have it, the app works as it always did.
pub fn know() {
    let Ok(me) = std::env::current_exe() else { return };
    let key = "Software\\Classes\\lastmile";
    for (sub, name, text) in [
        (key.to_string(), None, "URL:Last Mile".to_string()),
        (key.to_string(), Some("URL Protocol"), String::new()),
        (format!("{key}\\DefaultIcon"), None, format!("\"{}\",0", me.display())),
        (format!("{key}\\shell\\open\\command"), None, format!("\"{}\" \"%1\"", me.display())),
    ] {
        let (sub, data) = (wide(&sub), wide(&text));
        let name = name.map(wide);
        unsafe {
            RegSetKeyValueW(USER, sub.as_ptr(), name.as_ref().map_or(null(), |n| n.as_ptr()), TEXT, data.as_ptr().cast(), (data.len() * 2) as u32);
        }
    }
}
