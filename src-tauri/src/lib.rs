pub mod menu;
pub mod news;
pub mod bitcoin;

use tauri_plugin_sql::{Migration, MigrationKind};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default().add_migrations(
            "sqlite:magia-spegulo.db",
            vec![Migration {
                version: 1,
                description: "create initial tables",
                sql: include_str!("../migrations/1.sql"),
                kind: MigrationKind::Up,
            }],
        ).build())
        .invoke_handler(tauri::generate_handler![news::fetch_news_command,
            bitcoin::fetch_bitcoin_price, menu::command_menu])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}