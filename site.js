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
  if (response.status === 404) return;
  if (!response.ok) throw new Error('Release check failed');
  const release = await response.json();
  if (!/^v\d+\.\d+\.\d+$/.test(release.tag_name) || release.draft || release.prerelease) return;
  const base = 'https://github.com/' + repo + '/releases/download/' + release.tag_name + '/';
  const available = name => release.assets.some(asset => asset.name === name && asset.size > 0 && asset.state === 'uploaded' && asset.browser_download_url === base + name);
  const slots = [...document.querySelectorAll('[data-file]')];
  if (!available('Quickleaf.appinstaller') || !available('Quickleaf-macOS.dmg') ||
      !available('Quickleaf-' + release.tag_name.slice(1) + '.0-x64.msix') ||
      !available('SHA256SUMS') || !available('SHA256SUMS.sig')) return;
  for (const slot of slots) {
    if (!available(slot.dataset.file)) continue;
    if (slot.dataset.file === 'Quickleaf-arm64.appinstaller' &&
        !available('Quickleaf-' + release.tag_name.slice(1) + '.0-arm64.msix')) continue;
    const link = document.createElement('a');
    link.href = base + slot.dataset.file;
    link.textContent = 'Download ' + slot.dataset.file.slice(slot.dataset.file.lastIndexOf('.')) + ' ↓';
    link.setAttribute('aria-label', 'Download Quickleaf for ' + slot.previousElementSibling.textContent);
    slot.replaceWith(link);
  }
  const primary = document.querySelector('.primary');
  primary.href = '#download';
  primary.textContent = 'Get Quickleaf \u2193';
  document.getElementById('status').textContent = 'Quickleaf ' + release.tag_name + ' · See GitHub Releases for installation instructions and checksums.';
}
showDownloads().catch(() => {
  document.getElementById('status').textContent = 'Could not check downloads. Open GitHub Releases below to check availability.';
});

const verb = document.querySelector('#verb');
const phrases = [verb.textContent, 'find files faster.', 'compare photos.', 'play videos.', 'edit your notes.'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let phrase = 0;
let timer;
function rotate() {
  if (reduced.matches || document.hidden) return;
  phrase = (phrase + 1) % phrases.length;
  const line = phrases[phrase];
  let length = 0;
  function type() {
    verb.textContent = line.slice(0, ++length);
    timer = length < line.length ? setTimeout(type, 48) : setTimeout(rotate, 3400);
  }
  type();
}
function reset() {
  clearTimeout(timer);
  phrase = 0;
  verb.textContent = phrases[0];
  if (!reduced.matches && !document.hidden) timer = setTimeout(rotate, 3800);
}
reduced.addEventListener('change', reset);
document.addEventListener('visibilitychange', reset);
reset();
const copy = document.getElementById('copy');
copy.addEventListener('click', async () => {
  const command = document.querySelector('code');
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
