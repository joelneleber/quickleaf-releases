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


let packagesList=[],base='';
const setup={
 Windows:'Choose x64 for Intel or AMD, or ARM64 for Windows on Arm. This beta is unsigned and Windows may block it. Verify the ZIP, extract the entire folder and open quickleaf.exe. Keep security protections enabled.',
 macOS:'Requires macOS 13 or later. Check About This Mac for your chip. The beta is ad hoc signed and unnotarized. macOS may block it. Keep security protections enabled.',
 Linux:'Requires a desktop with glibc 2.36 or newer and ALSA. Make the AppImage executable or install the DEB on Debian or Ubuntu.'
};
function choose(os){
 all('[data-os]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.os===os)));
 $('#how').replaceChildren(textEl('p',setup[os],''));
 const packages=$('#packages');packages.replaceChildren();
 const downloads=packagesList.filter(name=>name.startsWith('Quickleaf-'+os));
 for(const name of downloads){
  const arch=os==='macOS'?name.includes('Intel')?'Intel Mac':'Apple Silicon':name.includes('arm64')?'ARM64':'Intel / AMD x64';
  const format=name.split('.').pop();
  const link=textEl('a',arch,'pkg');link.href=base+name;
  link.setAttribute('aria-label','Download Quickleaf for '+os+' '+arch+' ('+format+')');
  link.append(textEl('span','Download '+(format==='AppImage'?format:format.toUpperCase()),''));
  packages.append(link);
 }
 $('#official').hidden=!!downloads.length;
}

all('[data-os]').forEach(b=>b.onclick=()=>choose(b.dataset.os));
const platform=navigator.userAgentData?.platform||navigator.platform||'';
const isMobile=/iPhone|iPad|Android|Mobile/i.test(navigator.userAgent)||(/Mac/.test(platform)&&navigator.maxTouchPoints>1);
choose(isMobile?'Windows':/Mac/i.test(platform)?'macOS':/linux/i.test(platform)?'Linux':'Windows');

async function showDownloads(){
  if (location.protocol === 'http:' && !['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return;
  const repo = 'joelneleber/quickleaf-releases';
  const response = await fetch('./beta.json', {credentials:'omit', cache:'no-store'});
  if (!response.ok) throw new Error('Beta check failed');
  const {version, files} = await response.json();
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Invalid version');
  base='https://github.com/'+repo+'/releases/download/v'+version+'-beta/';
  const names=[
    "Quickleaf-Linux-x64.AppImage",
    "Quickleaf-Linux-x64.deb",
    "Quickleaf-macOS.dmg",
    "Quickleaf-Windows-x64.zip",
    "Quickleaf-Linux-arm64.AppImage",
    "Quickleaf-Linux-arm64.deb",
    "Quickleaf-macOS-Intel.dmg",
    "Quickleaf-Windows-arm64.zip"
];
  const valid=name=>/^[a-f0-9]{64}$/.test(files[name]);
  if(!names.every(valid)) throw new Error('Missing package');
  packagesList=names;
  $('#version').textContent=' '+version;
  $('#sums').href=base+'SHA256SUMS';
  $('#sums').hidden=false;
  if(valid('Quickleaf-media-sources.zip')) $('#media-source').href=base+'Quickleaf-media-sources.zip';
  if(valid('Quickleaf-Linux-libraries.zip')){
    $('#linux-source').href=base+'Quickleaf-Linux-libraries.zip';
    $('.linux').hidden=false;
  }
  enablePackageCheck(version,files,names);
  choose($('[data-os][aria-pressed=true]').dataset.os);
}
showDownloads().catch(()=>{$('#official').textContent='Check GitHub Releases for available packages'});
