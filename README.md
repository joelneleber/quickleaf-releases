# Quickleaf

**Open your world.**

[Visit Quickleaf](https://quickleaf.joelneleber.com/) · [Releases](https://github.com/joelneleber/quickleaf-releases/releases) · [Installation guide](INSTALL.md)

Quickleaf is a desktop file browser for Windows, macOS and Linux. Use **Dissolve folders** to gather files into one view without moving them. Press **Space** to preview a file, or select several and press **Enter** to compare them side by side.

[Try the folder demo](https://quickleaf.joelneleber.com/#browse) · [Search 10,485 extensions](https://quickleaf.joelneleber.com/#types) · [See what changed in 0.4.0](https://quickleaf.joelneleber.com/#tools)

[Try the interactive examples](https://quickleaf.joelneleber.com/examples.html#tour) or [download the sample pack](https://quickleaf.joelneleber.com/examples/quickleaf-examples.zip).

![Three dashboard exports and review notes open together in Quickleaf](images/dashboard.png)

- **Invoices**. Match two shuffled CSV exports by invoice ID. Find the largest increase and check it against the Word agreement.
- **Dashboard**. Compare three PNGs. Identify what the hotfix restored and which detail is still missing.
- **Audio**. Compare two recordings. Find the tone that started 896 milliseconds late.

Use **Settings > AI assistants > Selected files** to share just the example inputs with your agent. Every session starts read-only. Only a click in Quickleaf can enable edited copies for that session. Check your client's data settings before sharing private files.

This repository hosts the website and public downloads. The free public beta supports Windows x64 and ARM64, Apple Silicon and Intel Macs running macOS 13 or later. Linux x64 and ARM64 downloads come as AppImage and DEB packages. All downloads include audio, video and PDF support.

Start with START-HERE.txt in the extracted samples. [Give feedback](https://github.com/joelneleber/quickleaf-releases/issues/new?template=beta.md) using a public report without private data.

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
