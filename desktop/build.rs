fn main() {
    if std::env::var("CARGO_CFG_WINDOWS").is_ok() {
        let mut r = winresource::WindowsResource::new();
        r.set_icon("icon.ico").set("ProductName", "Last Mile").set("FileDescription", "Last Mile");
        r.compile().expect("no icon");
    }
}
