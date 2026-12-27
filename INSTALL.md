# Install the free Quickleaf beta

Get your copy from [Quickleaf downloads](https://quickleaf.joelneleber.com/#download). Keep backups of important files. Windows packages are unsigned. Mac packages use ad hoc signatures without Apple notarization. Your system may warn you or block the app. Keep security protections enabled.

## Windows

Check **Settings > System > About > System type**. Choose the x64 ZIP for Intel or AMD processors, or the ARM64 ZIP for Windows on Arm. Extract the entire ZIP to a folder you own. Open **quickleaf.exe** in that folder. Keep all the DLLs and the license files beside it.

## Mac

Use macOS 13 or later. In **Apple menu > About This Mac**, choose the Apple Silicon DMG for an Apple chip, or the Intel DMG for an Intel processor. Open the image, drag Quickleaf into Applications and eject the image.

## Linux

Choose x64 for Intel or AMD processors, or ARM64 for 64-bit Arm. Use a desktop with glibc 2.36 or newer, graphics drivers and ALSA. Ubuntu 24.04 and Debian 12 are examples.

- **DEB** — Open the matching package in your software installer. You can also run `sudo apt install ./Quickleaf-Linux-x64.deb` in the download folder, substituting arm64 for x64 if needed.
- **AppImage** — Allow execution in file properties and double-click the file. From a terminal, run `chmod +x Quickleaf-Linux-x64.AppImage` and then `./Quickleaf-Linux-x64.AppImage`. If FUSE is unavailable, use `./Quickleaf-Linux-x64.AppImage --appimage-extract-and-run`.

For the Linux build instructions and AppImage runtime sources, see Quickleaf-Linux-libraries.zip in the same release.

## Updates

Choose **Settings > General > Check for updates** to check once. Enable **Beta update notifications** to check at launch. On compatible portable Windows installations, choose **Download and verify** and then **Install and restart on quit**. Finish editing and quit normally. Quickleaf keeps a backup of the previous executable. If verification fails, keep the existing installation and check the release source.

For other platforms, read-only installations or runtime library changes, quit Quickleaf and replace the old folder, app or AppImage with the new download. For a DEB installation, install the new DEB. No automatic software installation occurs.

## Included libraries

From beta 0.1.1, every package includes PDFium for PDFs and libmpv with [FFmpeg](https://ffmpeg.org/) libraries for local audio and video. This build omits libass text subtitles. Some advanced features use separate FFmpeg command-line tools.

FFmpeg and modified libmpv are available under LGPL 2.1 or later. For the matching library sources, notices and build instructions, download Quickleaf-media-sources.zip from the same [release](https://github.com/joelneleber/quickleaf-releases/releases).

## Verify your copy

Download SHA256SUMS and SHA256SUMS.sig from the same [beta release](https://github.com/joelneleber/quickleaf-releases/releases). The [Quickleaf public key](https://quickleaf.joelneleber.com/update-key.pem) verifies the checksum list with OpenSSL.

```sh
openssl dgst -sha256 -verify update-key.pem -signature SHA256SUMS.sig SHA256SUMS
```

Compare the listed hash for your download with the output of **Get-FileHash** on Windows or **shasum -a 256** on Mac. This verifies the files against the Quickleaf key. It does not establish Microsoft or Apple publisher trust.

## Feedback

[Report a beta problem](https://github.com/joelneleber/quickleaf-releases/issues/new?template=beta.md). Reports are public. Please omit private files, paths and credentials.
