# Install the free Quickleaf beta

Get your copy from [Quickleaf downloads](https://quickleaf.joelneleber.com/#download). Keep backups of important files. Windows packages are unsigned. Mac packages use ad hoc signatures without Apple notarization. Your system may warn you or block the app. Keep security protections enabled.

## Windows

Check **Settings > System > About > System type**. Choose the x64 ZIP for Intel or AMD processors, or the ARM64 ZIP for Windows on Arm. Extract the entire ZIP to a folder you own. Open **quickleaf.exe** in that folder. Keep pdfium.dll and the license files beside it.

## Mac

In **Apple menu > About This Mac**, choose the Apple Silicon DMG for an Apple chip, or the Intel DMG for an Intel processor. Open the image, drag Quickleaf into Applications and eject the image.

## Updates

The beta reads a version file from the Quickleaf website at launch. You can turn off beta notifications in **Settings > Welcome**. To update, quit Quickleaf and replace the old folder or app with the new download. No automatic software installation occurs.

## Optional libraries

Audio and video need libmpv. Windows looks for libmpv-2.dll beside quickleaf.exe. Mac builds look in the standard [Homebrew mpv](https://formulae.brew.sh/formula/mpv) directory. Windows includes PDFium. Mac PDF viewing requires libpdfium.dylib. Use trusted libraries for your processor. QUICKLEAF_LIB_DIR can point to a directory containing the libraries.

## Verify your copy

Download SHA256SUMS and SHA256SUMS.sig from the same [beta release](https://github.com/joelneleber/quickleaf-releases/releases). The [Quickleaf public key](https://quickleaf.joelneleber.com/update-key.pem) verifies the checksum list with OpenSSL.

```sh
openssl dgst -sha256 -verify update-key.pem -signature SHA256SUMS.sig SHA256SUMS
```

Compare the listed hash for your download with the output of **Get-FileHash** on Windows or **shasum -a 256** on Mac. This verifies the files against the Quickleaf key. It does not establish Microsoft or Apple publisher trust.
