# Magia Spegulo

![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)

Your smart mirror, built with Tauri, React, and Rust.

## ✨ Features

*   **Cross-Platform:** Works on Windows, macOS, and Linux.
*   **Customizable Widgets:** Easily add, remove, and configure widgets.
*   **Modern Tech Stack:** Built with React, TypeScript, and Rust for a fast and reliable experience.
*   **Extensible:** Add new functionality with custom Rust commands and React components.

## 🚀 Getting Started

1.  **Clone & Install:**
    ```bash
    git clone https://github.com/your-username/magia-spegulo.git
    cd magia-spegulo
    npm install
    ```

2.  **Run:**
    ```bash
    npm run tauri dev
    ```

## 🛠️ Development

### Adding a New Component

Use the `add-component` script to scaffold a new component:

```bash
npm run add-component
```

This will create a new folder in `src/components/` with a `.tsx` and `.css` file.

### Backend Integration

1.  **Create a Rust command** in `src-tauri/src/main.rs`:
    ```rust
    #[tauri::command]
    fn my_command() -> String {
      "Hello from Rust!".into()
    }
    ```

2.  **Register the command** in the `invoke_handler`:
    ```rust
    fn main() {
        tauri::Builder::default()
            .invoke_handler(tauri::generate_handler![my_command])
            // ...
    }
    ```

3.  **Call it from your component:**
    ```tsx
    import { core } from '@tauri-apps/api';

    const response = await core.invoke<string>('my_command');
    ```

### Project Structure

*   `src/`: Frontend React application.
*   `src-tauri/`: Backend Rust application.
*   `scripts/`: Development scripts.

## 📦 Building

Build the application for production:

```bash
npm run tauri build
```

Find the executable in `src-tauri/target/release/`.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📜 License

This project is licensed under the GNU General Public License v3.0. See the [LICENSE](LICENSE) file for details.