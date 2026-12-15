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
  const response = await fetch('https://api.github.com/repos/' + repo + '/releases/latest', {credentials:'omit'});
  if (!response.ok) return;
  const release = await response.json();
  if (!/^v\d+\.\d+\.\d+$/.test(release.tag_name) || release.draft || release.prerelease) return;
  const base = 'https://github.com/' + repo + '/releases/download/' + release.tag_name + '/';
  const available = name => release.assets.some(asset => asset.name === name && asset.size > 0 && asset.state === 'uploaded' && asset.browser_download_url === base + name);
  const slots = [...document.querySelectorAll('[data-file]')];
  if (!slots.every(slot => available(slot.dataset.file)) ||
      !available('Quickleaf-' + release.tag_name.slice(1) + '.0-x64.msix')) return;
  for (const slot of slots) {
    const link = document.createElement('a');
    link.href = base + slot.dataset.file;
    link.textContent = 'Download ' + slot.dataset.file.slice(slot.dataset.file.lastIndexOf('.')) + ' ↓';
    slot.replaceWith(link);
  }
  document.querySelector('.primary').firstChild.textContent = 'Get Quickleaf ';
  document.getElementById('status').textContent = 'Quickleaf ' + release.tag_name + ' · See GitHub Releases for installation instructions and checksums.';
}
showDownloads().catch(() => {});
