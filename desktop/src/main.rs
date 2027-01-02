//! Last Mile, as a program: one window with the game in it and nothing else. It's the same game off the same
//! site, so there's nothing in here to keep up to date. Windows only; it uses the browser engine that's part of Windows.
//!   F11 or the pause menu: full screen, or a window.   Alt and F4, or "Leave the game": out.
//!   lastmile://play, from open.html on the site: opens this and goes straight in, without waiting for Play. What else is in the link is never read.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::path::PathBuf;
use tao::{
    dpi::LogicalSize,
    event::{Event, WindowEvent},
    event_loop::{ControlFlow, EventLoopBuilder},
    window::{Fullscreen, Icon, WindowBuilder},
};
use wry::{WebContext, WebViewBuilder};
#[cfg(windows)]
use tao::platform::windows::WindowBuilderExtWindows;
#[cfg(windows)]
use wry::WebViewBuilderExtWindows;

#[cfg(windows)]
mod link;

/* what Windows calls our kind of window, so the link can find the one that's open */
#[cfg(windows)]
const CLASS: &str = "LastMileApp";
const HOME: &str = "https://last-mile.michael-meridari.workers.dev/";
/* the page can ask for these and nothing else (js/carry.js) */
enum Ask {
    Quit,
    Full,
}
const SCRIPT: &str = r#"
window.LMAPP={v:2,go:GOING,ask:function(s){window.ipc.postMessage(s);}};
addEventListener('keydown',function(e){if(e.key==='F11'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)LMAPP.ask('full');}},true);
"#;

fn main() {
    /* come by the link: if it's open already, that one comes to the front, and there's never two with one courier */
    let going = std::env::args().nth(1).is_some_and(|a| a.to_ascii_lowercase().starts_with("lastmile:"));
    #[cfg(windows)]
    {
        if !link::first() && going && link::show() {
            return;
        }
        link::know();
    }
    let events = EventLoopBuilder::<Ask>::with_user_event().build();
    let asks = events.create_proxy();
    let icon = Icon::from_rgba(include_bytes!("../icon.rgba").to_vec(), 64, 64).ok();
    let window = WindowBuilder::new()
        .with_title("Last Mile")
        .with_window_icon(icon)
        .with_inner_size(LogicalSize::new(1280.0, 720.0))
        .with_min_inner_size(LogicalSize::new(640.0, 400.0))
        .with_background_color((20, 16, 42, 255));
    #[cfg(windows)]
    let window = window.with_window_classname(CLASS);
    let window = window
        .build(&events)
        .expect("no window");

    /* your courier lives here, and not in your browser */
    let keep = std::env::var_os("LOCALAPPDATA").map(PathBuf::from).unwrap_or_default().join("Last Mile");
    let mut context = WebContext::new(Some(keep));
    let view = WebViewBuilder::new_with_web_context(&mut context)
        .with_background_color((20, 16, 42, 255))
        .with_initialization_script(SCRIPT.replace("GOING", if going { "true" } else { "false" }))
        .with_autoplay(true)
        .with_focused(true)
        .with_devtools(false)
        .with_ipc_handler(move |r| {
            let _ = match r.body().as_str() {
                "quit" => asks.send_event(Ask::Quit),
                "full" => asks.send_event(Ask::Full),
                _ => Ok(()),
            };
        })
        .with_url(HOME);
    #[cfg(windows)]
    let view = view
        /* Edge has gestures: hold the right button and pull it about, and it goes back a page, or on one, or starts the page again.
           That's the button you zoom with, so they're off */
        .with_additional_browser_args(
            "--disable-features=msWebOOUI,msPdfOOUI,msEdgeMouseGestureSupported,msEdgeMouseGestureDefaultEnabled --autoplay-policy=no-user-gesture-required --force_high_performance_gpu",
        )
        .with_browser_accelerator_keys(true)
        .with_default_context_menus(false);
    let view = match view.build(&window) {
        Ok(v) => v,
        Err(e) => {
            /* only on a Windows that's had its engine taken out */
            window.set_fullscreen(None);
            window.set_title(&format!("Last Mile needs Microsoft Edge WebView2, which is free from Microsoft. ({e})"));
            events.run(move |event, _, flow| {
                let _keep = &window;
                *flow = ControlFlow::Wait;
                if let Event::WindowEvent { event: WindowEvent::CloseRequested, .. } = event {
                    *flow = ControlFlow::Exit;
                }
            });
        }
    };

    events.run(move |event, _, flow| {
        *flow = ControlFlow::Wait;
        match event {
            Event::WindowEvent { event: WindowEvent::CloseRequested, .. } | Event::UserEvent(Ask::Quit) => *flow = ControlFlow::Exit,
            Event::WindowEvent { event: WindowEvent::Focused(true), .. } => {
                let _ = view.focus();
            }
            Event::UserEvent(Ask::Full) => {
                let full = window.fullscreen().is_some();
                window.set_fullscreen(if full { None } else { Some(Fullscreen::Borderless(None)) });
                let _ = view.evaluate_script(if full { "window.lmFull&&lmFull(false)" } else { "window.lmFull&&lmFull(true)" });
            }
            _ => {}
        }
    });
}
