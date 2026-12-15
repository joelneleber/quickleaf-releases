# Install Quickleaf

**Browse your world.** See what’s inside.

Check [Quickleaf downloads](https://quickleaf.joelneleber.com/#download) for availability. Choose a download listed for your processor. Some platforms may still be in development.

## Windows

In **Settings > System > About**, check **System type**. For an x64 processor, open **[Quickleaf.appinstaller](https://github.com/joelneleber/quickleaf-releases/releases/latest/download/Quickleaf.appinstaller)**. For an Arm processor, open **[Quickleaf-arm64.appinstaller](https://github.com/joelneleber/quickleaf-releases/releases/latest/download/Quickleaf-arm64.appinstaller)**. Choose **Install**. Launch Quickleaf Preview from Start. Windows manages updates.

## macOS

Check **Apple menu > About This Mac**. For an Apple chip, open **[Quickleaf-macOS.dmg](https://github.com/joelneleber/quickleaf-releases/releases/latest/download/Quickleaf-macOS.dmg)**. For an Intel processor, open **[Quickleaf-macOS-Intel.dmg](https://github.com/joelneleber/quickleaf-releases/releases/latest/download/Quickleaf-macOS-Intel.dmg)**. Drag **Quickleaf** into **Applications**. Eject the disk image, then open Quickleaf from Applications. When you own the app and can write to **/Applications**, Quickleaf checks for signed updates on quit after a normal launch. It checks at most once a day after a successful check. Change **Automatic updates** under **Settings > Welcome**. If your Mac requires administrator permission, replace the app using the latest DMG.

## Ubuntu

On Ubuntu 24.04 x64, open **[quickleaf-amd64.deb](https://github.com/joelneleber/quickleaf-releases/releases/latest/download/quickleaf-amd64.deb)** in App Center and choose **Install**. Launch Quickleaf from Applications. To install the downloaded package from a terminal instead, run the following command.

```sh
sudo apt install ~/Downloads/quickleaf-amd64.deb
```

Install the newer DEB the same way to update.

## Media and PDFs

For playback on Mac, install [Homebrew mpv](https://formulae.brew.sh/formula/mpv). PDF viewing on Mac and Ubuntu requires PDFium from a trusted source. Quickleaf searches beside the executable, in `QUICKLEAF_LIB_DIR`, and on the system library path. Use `libpdfium.dylib` on Mac or `libpdfium.so` on Ubuntu.

## Alternative per-user installer for macOS and Linux

Choose this method instead of the DMG or DEB. It installs for your account only. To switch from a manual install, remove that copy first.

For managed installation, download **[install-quickleaf.sh](https://github.com/joelneleber/quickleaf-releases/releases/latest/download/install-quickleaf.sh)** from [GitHub Releases](https://github.com/joelneleber/quickleaf-releases/releases). Check its SHA-256 against the value in the release notes before running it. Use `shasum -a 256 install-quickleaf.sh` on macOS or `sha256sum install-quickleaf.sh` on Linux.

On Ubuntu, install the desktop and media dependencies first.

```sh
sudo apt install curl openssl libmpv2 libegl1 libgl1 libwayland-client0 libxkbcommon0 libxkbcommon-x11-0 libx11-6 libx11-xcb1 libxcb1 libxcursor1 libxi6 libxrandr2 xdg-desktop-portal
```

Run `bash install-quickleaf.sh` as your desktop user from the download folder. It installs to **~/Applications/Quickleaf.app** on Mac or **~/.local/opt/quickleaf** with an application menu entry on Linux. Enable **Automatic updates** under **Settings → Welcome** after starting Quickleaf from the application menu. Quickleaf checks GitHub on quit, at most once a day after a successful check. For a manual check, close Quickleaf and run `bash ~/.local/share/quickleaf-install/installer update`.

## Uninstall

For standard installs, use Windows Installed apps, move the Mac app to Trash, or remove Quickleaf in Ubuntu App Center.

To remove a managed copy, quit Quickleaf, remove its installation directory and **~/.local/share/quickleaf-install**. On Linux also remove **~/.local/share/applications/org.quickleaf.Quickleaf.desktop**.
