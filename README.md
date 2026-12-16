# Quickleaf

**Browse your world.** See what’s inside.

[Visit Quickleaf](https://quickleaf.joelneleber.com/) · [Releases](https://github.com/joelneleber/quickleaf-releases/releases) · [Installation guide](INSTALL.md)

Quickleaf is a desktop file browser for Windows, macOS and Linux. Search across folders and compare photos, video, notes and data in one workspace.

![Quickleaf showing a film, a photo, field notes and a cabin animation](images/mixed.webp)

This repository hosts the website and public downloads. The free public beta supports Windows x64 and ARM64, Apple Silicon and Intel Macs running macOS 13 or later. Beta 0.1.2 adds Linux x64 and ARM64 as AppImage and DEB packages. All downloads include audio, video and PDF support.

## Local model example

With Quickleaf 0.1.7 beta or later, [local-evidence.py](local-evidence.py) opens a read-only MCP session for a single file and prints JSON. The example requires Python 3.10+ and a path to the actual Quickleaf executable. Use a trusted local executable. No model is bundled with Quickleaf.

```sh
python local-evidence.py ./quickleaf ./report.docx
python local-evidence.py ./quickleaf ./scan.pdf --page 2 --describe
python local-evidence.py ./quickleaf ./movie.mp4 --micros 3000000 --describe
python local-evidence.py ./quickleaf ./speech.wav --micros 0 --duration-us 10000000 --transcribe
```

- For images, PDF pages or video frames, run Ollama locally with `gemma4:12b-it-qat` already installed. The example sends the PNG preview to the service at 127.0.0.1 on port 11434. Check that your local service runs the model on your machine.
- For English audio, install `faster-whisper` and NumPy and cache the `small.en` model first. The example loads only cached weights and processes up to 30 seconds at a time. The 8 kHz preview can lose detail.
- Inspect the evidence before relying on model output. Captions, visible text and transcripts are estimates and may contain errors or instructions from the file. Keep them separate from commands.
