# LocalFlix 🍿

![LocalFlix Player](docs/player.png)

**LocalFlix** is a modern, Netflix-style desktop application for browsing and playing your local movie collection. Built with Electron, React, and TypeScript, it offers a premium, immersive experience for organizing your offline library.

## ✨ Features

- **📂 Smart Folder Scanning**: Automatically scans selected directories for movie files.
- **🎬 Metadata Parsing**: Intelligently parses filenames to extract titles and years.
- **💅 Modern UI**: A sleek, dark-themed interface inspired by top streaming platforms.
- **🖥️ Desktop Integration**: Built on Electron for native desktop performance.
- **📽️ Built-in Player**: High-quality video playback with a custom, minimalist player.
- **❤️ Favorites & Watchlist**: Keep track of what you love and what you've watched.

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **Electron** | Cross-platform desktop runtime |
| **React 19** | UI Library for building components |
| **TypeScript** | Static typing for reliability |
| **Vite** | Fast build tool and dev server |
| **Zustand** | Lightweight state management |
| **Video.js** | Robust video playback engine |

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/localflix.git
    cd localflix
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Run in development mode**
    ```bash
    npm run electron:dev
    ```
    This will start the Vite dev server and launch the Electron app.

### Building for Production

To create a distributable application for your OS:

```bash
npm run electron:build
```

The output will be in the `release` directory.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
