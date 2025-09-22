# Magia Spegulo

![Lizenz: GPL v3](https://img.shields.io/badge/Lizenz-GPLv3-blue.svg)

Dein smarter Spiegel, gebaut mit Tauri, React und Rust.

## ✨ Funktionen

*   **Plattformübergreifend:** Funktioniert unter Windows, macOS und Linux.
*   **Anpassbare Widgets:** Einfaches Hinzufügen, Entfernen und Konfigurieren von Widgets.
*   **Moderner Tech-Stack:** Gebaut mit React, TypeScript und Rust für eine schnelle und zuverlässige Erfahrung.
*   **Erweiterbar:** Füge neue Funktionalität mit benutzerdefinierten Rust-Befehlen und React-Komponenten hinzu.

## 🚀 Erste Schritte

1.  **Klonen & Installieren:**
    ```bash
    git clone https://github.com/dein-benutzername/magia-spegulo.git
    cd magia-spegulo
    npm install
    ```

2.  **Ausführen:**
    ```bash
    npm run tauri dev
    ```

## 🛠️ Entwicklung

### Eine neue Komponente hinzufügen

Verwende das `add-component`-Skript, um eine neue Komponente zu erstellen:

```bash
npm run add-component
```

Dies erstellt einen neuen Ordner in `src/components/` mit einer `.tsx`- und einer `.css`-Datei.

### Backend-Integration

1.  **Erstelle einen Rust-Befehl** in `src-tauri/src/main.rs`:
    ```rust
    #[tauri::command]
    fn mein_befehl() -> String {
      "Hallo aus Rust!".into()
    }
    ```

2.  **Registriere den Befehl** im `invoke_handler`:
    ```rust
    fn main() {
        tauri::Builder::default()
            .invoke_handler(tauri::generate_handler![mein_befehl])
            // ...
    }
    ```

3.  **Rufe ihn von deiner Komponente auf:**
    ```tsx
    import { core } from '@tauri-apps/api';

    const response = await core.invoke<string>('mein_befehl');
    ```

### Projektstruktur

*   `src/`: Frontend-React-Anwendung.
*   `src-tauri/`: Backend-Rust-Anwendung.
*   `scripts/`: Entwicklungs-Skripte.

## 📦 Bauen

Baue die Anwendung für die Produktion:

```bash
npm run tauri build
```

Die ausführbare Datei findest du in `src-tauri/target/release/`.

## 🤝 Mitwirken

Beiträge, Probleme und Funktionswünsche sind willkommen!

## 📜 Lizenz

Dieses Projekt ist unter der GNU General Public License v3.0 lizenziert. Siehe die [LICENSE](LICENSE)-Datei für Details.
