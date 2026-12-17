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
