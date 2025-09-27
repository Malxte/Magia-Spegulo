#[tauri::command]
pub fn command_menu(name: &str) -> String {
    format!("Hello, {}! This is the Menu backend.", name)
}
