(async function showPackageDownloads() {
  const stat = document.getElementById('download-stat');
  const app = /^Quickleaf-(?:Windows-(?:x64|arm64)\.zip|macOS(?:-Intel)?\.dmg|Linux-(?:x64|arm64)\.(?:AppImage|deb))$/;
  const endpoint = 'https://api.github.com/repos/joelneleber/quickleaf-releases/releases?per_page=100';
  const seen = new Set();
  let total = 0;
  for (let page = 1; ; page++) {
    const response = await fetch(endpoint + '&page=' + page, {
      credentials: 'omit', referrerPolicy: 'no-referrer'
    });
    if (!response.ok) return;
    const releases = await response.json();
    for (const release of releases) {
      if (release.draft) continue;
      for (const asset of release.assets) {
        if (!app.test(asset.name) || seen.has(asset.id)) continue;
        seen.add(asset.id);
        if (!Number.isSafeInteger(asset.download_count) || asset.download_count < 0) return;
        total += asset.download_count;
      }
    }
    if (releases.length < 100) break;
  }
  if (seen.size) {
    document.getElementById('download-total').textContent = total.toLocaleString();
    stat.hidden = false;
  }
})().catch(() => {
  // Leave the optional count hidden if GitHub is unreachable.
});
