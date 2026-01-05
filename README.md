# MyConverter Free

A free, open-source batch file converter built with Electron. Convert videos, audio files, images, and work with PDFs - all in one app.

![License](https://img.shields.io/badge/license-GPL--3.0-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey.svg)
![Electron](https://img.shields.io/badge/electron-30.x-47848F.svg)

## ✨ Features

- **Video Conversion** - Convert between popular formats (MP4, AVI, MKV, MOV, WebM, etc.)
- **Audio Conversion** - Convert audio files (MP3, WAV, AAC, FLAC, OGG, etc.)
- **Image Conversion** - Convert images (PNG, JPG, WebP, GIF, BMP, etc.)
- **Video Compression** - Reduce video file size with quality control
- **Audio Extraction** - Extract audio tracks from video files
- **PDF Tools** - Merge, split, and convert PDF files
- **Batch Processing** - Process multiple files at once
- **Hardware Acceleration** - Supports NVIDIA NVENC, AMD AMF, and Intel QSV for faster encoding
- **Modern UI** - Clean, responsive interface with dark mode

## 🖼️ Screenshots

*Coming soon*

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- npm (comes with Node.js)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/myconverter-free.git
   cd myconverter-free
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run in development mode:
   ```bash
   npm run dev
   ```

### Building

To build the application for distribution:

```bash
npm run dist
```

This will create:
- Windows installer (NSIS)
- Windows Store package (APPX)

## 🛠️ Tech Stack

- **Framework**: [Electron](https://www.electronjs.org/)
- **Frontend**: [React](https://react.dev/) + [Tailwind CSS](https://tailwindcss.com/)
- **Build Tool**: [electron-vite](https://electron-vite.org/)
- **Media Processing**: [FFmpeg](https://ffmpeg.org/) via [fluent-ffmpeg](https://github.com/fluent-ffmpeg/node-fluent-ffmpeg)
- **Image Processing**: [Sharp](https://sharp.pixelplumbing.com/)
- **PDF Processing**: [pdf-lib](https://pdf-lib.js.org/)

## 📁 Project Structure

```
myconverter-free/
├── src/
│   ├── main/           # Electron main process
│   │   ├── index.js    # Main entry point
│   │   ├── ffmpeg.js   # FFmpeg conversion logic
│   │   ├── pdfUtils.js # PDF processing utilities
│   │   └── logger.js   # Debug logging
│   ├── preload/        # Preload scripts
│   │   └── index.js    # IPC bridge
│   └── renderer/       # React frontend
│       ├── src/
│       │   ├── components/  # UI components
│       │   ├── views/       # Page views
│       │   ├── App.jsx      # Main app component
│       │   └── index.css    # Global styles
│       └── index.html
├── build/              # Build assets (icons)
├── libs/               # External binaries (FFmpeg)
├── package.json
├── electron.vite.config.mjs
└── tailwind.config.js
```

## ⚖️ License

This project is licensed under the **GNU General Public License v3.0** - see the [LICENSE](LICENSE) file for details.

### Why GPL-3.0?

This application uses FFmpeg compiled with GPL-licensed codecs (like libx264, libmp3lame). Under GPL requirements:
- The source code must be made available
- Any modifications must also be open-sourced under GPL
- You can use, modify, and distribute this software freely

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Changelog

See [CHANGELOG.md](CHANGELOG.md) for a list of changes.

## 🙏 Acknowledgments

- [FFmpeg](https://ffmpeg.org/) - The backbone of all media conversions
- [Electron](https://www.electronjs.org/) - Cross-platform desktop framework
- [React](https://react.dev/) - UI library
- [Sharp](https://sharp.pixelplumbing.com/) - High-performance image processing

## 📧 Contact

- GitHub Issues: For bug reports and feature requests
- Email: *your-email@example.com*

---

Made with ❤️ by [myworks07](https://github.com/myworks07)
