pub mod news;
pub mod bitcoin;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            news::fetch_news_command,
            bitcoin::fetch_bitcoin_price
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}