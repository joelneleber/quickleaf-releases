function enablePackageCheck(version, files, packages) {
  if (!window.crypto?.subtle) return;
  const input = document.getElementById('package-input');
  const result = document.getElementById('package-result');
  let request = 0;
  input.onchange = async () => {
    const current = ++request;
    const file = input.files[0];
    result.textContent = '';
    if (!file) return;
    if (file.size > 128 * 1024 * 1024) {
      result.textContent = 'Choose a Quickleaf download up to 128 MB.';
      return;
    }
    result.textContent = 'Checking the file on this device…';
    try {
      const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      if (request !== current) return;
      const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('');
      const match = packages.find(name => files[name] === hex);
      result.textContent = match
        ? 'SHA-256 matches ' + match + ' for version ' + version + '. Check that this is the package you intended to install.'
        : 'No match for version ' + version + '. Leave this file unopened and check the download and version.';
    } catch {
      if (request === current) result.textContent = 'Could not read this file. Follow the manual verification guide.';
    }
  };
  document.getElementById('package-check').hidden = false;
}

const buttons = document.querySelectorAll('.switch button');
for (const button of buttons) {
  button.addEventListener('click', () => {
    for (const choice of buttons) {
      choice.setAttribute('aria-pressed', String(choice === button));
      document.getElementById(choice.getAttribute('aria-controls')).hidden = choice !== button;
    }
  });
}

async function showDownloads() {
  if (location.protocol === 'http:' && location.hostname !== 'localhost') return;
  const repo = 'joelneleber/quickleaf-releases';
  const response = await fetch('./beta.json', {credentials:'omit', cache:'no-store'});
  if (!response.ok) throw new Error('Beta check failed');
  const {version, files} = await response.json();
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Invalid version');
  const base = 'https://github.com/' + repo + '/releases/download/v' + version + '-beta/';
  const linux = 'Quickleaf-Linux-libraries.zip';
  const available = /^[a-f0-9]{64}$/.test(files[linux]);
  const slots = [...document.querySelectorAll('[data-file]')].filter(
    slot => available || !slot.dataset.file.startsWith('Quickleaf-Linux-')
  );
  if (!slots.every(slot => /^[a-f0-9]{64}$/.test(files[slot.dataset.file]))) throw new Error('Missing package');
  if (available) {
    document.getElementById('linux-source').href = base + linux;
    for (const element of document.querySelectorAll('.linux')) element.hidden = false;
  }
  const formats = {zip:'ZIP', dmg:'DMG', deb:'DEB', AppImage:'AppImage'};
  for (const slot of slots) {
    const link = document.createElement('a');
    link.href = base + slot.dataset.file;
    const format = formats[slot.dataset.file.split('.').pop()];
    link.textContent = 'Download ' + format;
    link.setAttribute('aria-label', 'Download Quickleaf ' + format + ' for ' + slot.previousElementSibling.textContent);
    slot.replaceWith(link);
  }
  const [major, minor, patch] = version.split('.').map(Number);
  if (major > 0 || minor > 1 || (minor === 1 && patch >= 7)) {
    document.getElementById('mcp-version').textContent = 'Quickleaf MCP';
  }
  const primary = document.querySelector('.primary');
  primary.href = '#download';
  primary.textContent = 'Get the free beta';
  const status = document.getElementById('status');
  status.textContent = 'Version ' + version + ' beta. ';
  const sums = document.createElement('a');
  sums.href = base + 'SHA256SUMS';
  sums.textContent = 'Download checksums';
  status.append(sums);
  enablePackageCheck(version, files, slots.map(slot => slot.dataset.file));
  const source = 'Quickleaf-media-sources.zip';
  if (/^[a-f0-9]{64}$/.test(files[source])) {
    document.getElementById('media-source').href = base + source;
  }
}
showDownloads().catch(() => {
  for (const slot of document.querySelectorAll('[data-file]')) slot.textContent = 'Unavailable';
  document.getElementById('status').textContent = 'Open GitHub Releases below to check beta availability.';
});

const copy = document.getElementById('copy');
copy.addEventListener('click', async () => {
  const command = document.getElementById('mcp-command');
  try {
    await navigator.clipboard.writeText(command.textContent);
    copy.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(command);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = 'Selected for manual copy';
  }
  setTimeout(() => { copy.textContent = 'Copy command'; }, 2500);
});
