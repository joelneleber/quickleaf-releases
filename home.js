'use strict';
function restoreLink() {
  if (['#browser','#tour','#viewer','#formats','#copy','#mcp-command'].includes(location.hash))
    location.replace('examples.html'+location.hash);
}
restoreLink();
window.addEventListener('hashchange',restoreLink);
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const paths={
 cols:'M3 4h18v16H3zM9 4v16M15 4v16',
 drive:'M3 12L6 4h12l3 8v7H3zM3 12h18M6 15.5h2M11 15.5h1',
 back:'M20 12H4M11 5l-7 7 7 7',list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
 sort:'M4 6h16M4 12h11M4 18h6',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 tree:'M4 3v14a2 2 0 0 0 2 2h6M4 7h8M12 4h8v6h-8zM12 16h8v6h-8z',
 folder:'M2 7V5a1 1 0 0 1 1-1h6l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 9h20',
 pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8z',menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',
 photo:'M3 3h18v18H3zM3 17l5-5 4 4 3-3 6 6M14 8.5a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 video:'M3 5h18v14H3zM10 9l5 3-5 3z',expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
 table:'M3 4h18v16H3zM3 9h18M3 14h18M9 9v11',down:'M6 9l6 6 6-6',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
 split:'M3 4h18v16H3zM12 4v16',box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h6'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
all('i[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const nav=$('#nav'), menuButton=$('#menu');
function menu(show){
  nav.classList.toggle('show',show);
  menuButton.setAttribute('aria-expanded',String(show));
}
menuButton.onclick=()=>menu(!nav.classList.contains('show'));
document.addEventListener('click',e=>{if(!menuButton.contains(e.target))menu(false)});
document.addEventListener('focusin',e=>{
  if(!nav.contains(e.target)&&e.target!==menuButton) menu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('show')){
    menu(false);
    menuButton.focus();
  }
});
const groups={'Briefs':['Field notes.md','Trip report.md'],'Footage':['Expedition.mp4'],'Photos':['Cabin.jpg','Headland.png','Night sky.png','River bend.png'],'Models':['Cabin spin.mp4'],'Trail logs':['Expedition.json','Trail log.csv']};
const folders=Object.keys(groups),sampleFiles=folders.flatMap(dir=>groups[dir].map(file=>({file,dir})));
const capabilities=Object.create(null);
function support(ext,action,limit=''){for(const key of ext.split(' '))capabilities[key]=[action,limit]}
support('pdf','Flip through page thumbnails, search for a phrase, and switch to selectable text.','Scanned pages need a text layer for search. Quickleaf does not run OCR.');
support('docx pptx odt odp epub','Read the text, tables, and embedded images alongside your other files.','Quickleaf can reflow the contents. Page layout may differ from the source app.');
support('xlsx ods','Sort a column without changing the workbook. Jump to a cell and inspect its stored value.','Workbooks open read-only. Quickleaf does not recalculate formulas.');
support('csv tsv','Browse rows, sort a column, or edit the table inline.','Sorting changes the view. Press Ctrl+E to start editing.');
support('zip','Look through folders, search entry paths, and preview supported images and text without unpacking the ZIP.','Large, encrypted, or unsupported entries may only show their details.');
support('mp4 mkv mov webm avi m4v','Scrub through the clip, step frame by frame, or save a still as a new PNG.','Playback depends on the video codec. Some HDR sources cannot be exported as stills.');
support('wav flac mp3 ogg m4a aac opus','Preview the track, seek to a cue, or loop playback.','Playback depends on the audio codec.');
support('jpeg jpg png tif tiff webp bmp ico','Zoom in, check a pixel’s color, or crop an area and save a new image.','Very large images and some variants have preview limits.');
support('svg','Preview the image, zoom in, and inspect the rendered pixels.');
support('gif','View a still image or play an animated GIF in the media player.');
support('md markdown','Read the formatted document, check the Markdown source, or see both side by side.');
support('htm html','Read a page alongside its HTML source.','The reader shows a static view of the document.');
support('json','Fold nested sections and inspect the values in a JSON document.');
support('log','Filter log entries to focus on warnings and errors.');
support('gltf','Orbit a supported embedded mesh, zoom in, and inspect triangle edges.','The preview uses the first supported triangle surface. It skips external assets, scene transforms, and animation.');
support('exe','Check version details when available without running the program.','The information comes from the file and is not independently verified.');
support('msi','Check basic installer information and inspect the raw bytes without starting installation.');
support('txt','Search through the text, select an excerpt, or switch to a byte view.','Text is interpreted as UTF-8.');
support('py rs java js css cpp c go rb sh','Read the source with line numbers. Search for a term without executing the code.');
support('psd psb','Preview a supported Photoshop composite and inspect the image dimensions.','The preview depends on stored image data. Use a layer editor to inspect individual layers.');
support('ttf otf ttc otc woff woff2','Preview sample text and browse individual glyphs without installing a supported font.','Some outlines and compressed variants may show only metadata.');
support('sqlite sqlite3 db db3 s3db sl3 sqlitedb mbtiles','Browse rows from a supported SQLite database in a table.','A .db suffix can describe other formats. Encrypted databases and unsupported structures may show only file details.');
support('arrow feather parquet orc','Inspect tabular data from a supported file in the spreadsheet viewer.','Check the visible row count before drawing conclusions. Large files or complex types can give a partial view.');
support('7z tar ar cab lzh','Browse a supported archive and select an entry to inspect its contents.','Encryption, compression and size limits can restrict the preview to a listing.');
support('rar cbr cb7','Inspect supported archive members, including stored comic pages.','Some compression methods and encrypted entries prevent page previews.');
support('step stp ifc','Inspect the schema and entity records in a STEP exchange file.','This checks readable records in supported variants. It does not reconstruct a complete CAD assembly.');
support('mid midi smf kar','Check MIDI format, track count, and timing information in a standard MIDI file.','The inspector reads the records stored in the file.');
support('gpx tcx kml','Follow a track on a map drawn from the coordinates in the file.','The view uses embedded data and skips external references.');
support('obj glb dae ply stl','Rotate and zoom a supported 3D mesh to inspect the shape.','A preview may omit materials, textures or parts of the scene.');
support('fbx 3mf','Inspect the first supported surface in a 3D model.','Check the original design tool for the complete scene.');
support('heic heif avif','Open a supported still image and zoom in to check the details.','Requires a compatible decoder. Some variants may only show file information.');
support('xml yaml yml toml ipynb','Read the source and search for a value.','A notebook opens as text. Its cells do not run.');
support('doc ppt','Read extracted content from a supported legacy Office file.','Some formatting and embedded objects may be missing.');
support('xls','Check stored spreadsheet values in a grid.','Formatting and formulas can differ from the original workbook.');
support('bin','Look for readable strings or search the raw bytes in hexadecimal.');
support('dotx ott otp potx ppsx','Read supported template or slide contents including text and embedded images.','Page layout can differ from the original application.');
support('ots xltx','Inspect a spreadsheet template and its stored values.','Quickleaf does not recalculate formulas.');
const q=$('#q'),hits=$('#hits'),cap=$('#cap'),guided=$('#guided');
const featured = ['pdf','mp4','xlsx','zip','psd','docx','csv','md','gltf','sqlite','ttf','exe','png','jpg','mp3','json','py','svg'];
const byExtension = new Map(catalog.map(row => [row[0],row]));
const categories = [...new Set(catalog.map(row => row[1]))].sort();

function textEl(tag,text,cl) {
  const el=document.createElement(tag);
  el.textContent=text;
  if (cl) el.className=cl;
  return el;
}
// The illustrations describe file families. They are not decoder results.
const examples={
  Image:['photo','Photographs, illustrations and raster graphics','jpg png svg avif'],
  Video:['video','Films, screen recordings and video clips','mp4 mov webm mkv'],
  Audio:['play','Recordings and compressed audio tracks','wav mp3 flac ogg'],
  Document:['file','Reports, presentations and digital books','pdf docx pptx epub'],
  Spreadsheet:['table','Workbooks and tables of values','xlsx csv ods tsv'],
  Archive:['box','Collections of files packed into one container','zip tar 7z rar'],
  Code:['file','Program source and scripts','py js rs css','def trail(km):\n    return km * 0.621\n\ntrail(12)'],
  '3D':['box','Models, scenes and mesh data','glb 3dm 3d2'],
  Design:['photo','Creative projects, artwork and color palettes','psd ai ase acb'],
  Database:['table','Stored records and columnar data','sqlite db parquet arrow'],
  Mapping:['tree','GPS tracks and geographic features','gpx kml tcx'],
  Text:['file','Plain text, notes and structured records','txt md json log','# Field notes\n\nSunrise at North Ridge.\nThe trail turns east.'],
  Backup:['folder','Saved copies and recovery files','bak sav','North Ridge/\n  notes.bak\n  fieldwork.sav'],
  Binary:['grid','Raw bytes and binary payloads','bin','0000  51 75 69 63 6B\n0005  6C 65 61 66 0A\n000A  00 00 01 10 00'],
  Chemical:['tree','Molecular structures and chemical records','cdx cmdf csml'],
  Data:['table','Structured data and specialized file formats','geojson 3dl arff','{\n  "station": "Ridge",\n  "elevation": 2180\n}'],
  Developer:['split','Build tools, manifests and patches','diff dockerignore appxmanifest','@@ trail.md @@\n- North pass\n+ South pass'],
  'Disk image':['grid','Disk copies and virtual storage volumes','2mg adf ahd','Volume 01\n├─ Boot\n└─ Files'],
  Encoded:['file','Encoded and encrypted file containers','aes aaa','U3VucmlzZSBhdA==\nTm9ydGggUmlkZ2U='],
  Engineering:['box','Technical drawings, circuits and tool paths','brd cnc amf cir'],
  Executable:['play','Application packages and runnable files','appimage','Application\n  Entry point\n  Resources'],
  Font:['file','Typeface resources and font metrics','dfont fon afm'],
  Game:['grid','Saved games and game resources','0adsave 32x','Level 04   North Ridge\n◆ ◆ ◆ ◇ ◇\nCheckpoint saved'],
  Legacy:['folder','Older formats and specialist containers','abw cab cbr eml','FIELD NOTES   1/3\n─────────────────\n12 JUN   North Ridge'],
  Message:['file','Email messages and delivery reports','mime u8msg u8hdr','From   Field team\nTo     Base camp\nRe     Trail survey'],
  Music:['play','Musical events, playlists and notation','midi kar cue','Track 01  ▰▰  ▰  ▰\nTrack 02    ▰▰  ▰▰\nTrack 03  ▰   ▰   ▰'],
  Other:['file','Uncommon extensions with mixed uses','000 323 3dc','File details\nType     Unknown\nSize     12 KB'],
  Plugin:['grid','Add-ons for desktop applications','8bi aaxplugin','Application\n  ├─ Effects\n  └─ Add-ons'],
  Project:['folder','Workspaces and project definitions','code-workspace cmake adoc','Ridge project/\n  ├─ assets/\n  └─ source/'],
  Publishing:['file','Typography, book layout and references','ttf otf bibtex'],
  Science:['table','Scientific datasets and model inputs','cml alc bgf'],
  Settings:['split','Preferences and configuration files','a2theme 3dz','[display]\ntheme = forest\nzoom = 100'],
  System:['grid','Operating system resources and drivers','sys 386','System/\n  ├─ Drivers\n  └─ Resources'],
  Web:['grid','Browser resources and web assets','browser br','<main>\n  <h1>North Ridge</h1>\n</main>'],
  Windows:['grid','Windows applications, shortcuts and installers','exe lnk msi','Quickleaf.lnk\n  → quickleaf.exe']
};
const illustrations={
  '3D':'M80 10 133 37 133 84 80 111 27 84 27 37Z M27 37 80 64 133 37 M80 64V111 M80 10V57L27 84 M80 57 133 84 M27 37 80 111 133 37 27 37',
  Mapping:'M12 15 55 28 106 12 148 25V102L106 89 55 105 12 92Z M55 28V105 M106 12V89 M23 76Q66 40 74 64T131 40 M126 40a5 5 0 1 0 10 0a5 5 0 1 0 -10 0',
  Chemical:'M23 46 49 31 75 46V76L49 91 23 76Z M75 46 101 31 127 46 127 76 101 91 75 76 M30 49 49 38 M30 73 49 84 M68 50V72 M101 39 120 50 M101 84 120 73 M127 46 146 35 M23 76 7 85',
  Engineering:'M16 85H144V35H16Z M30 70H130V50H30Z M16 23H144 M16 15V30 M144 15V30 M48 35V85 M112 35V85 M8 60H152 M80 27V93',
  Science:'M12 15V103H150 M15 85Q32 85 40 50T65 70T95 44T127 51L148 23 M15 95 40 80 65 89 95 65 127 71 148 50'
};
function sample(name){
  const view=textEl('div','','sample-view');
  view.setAttribute('aria-hidden','true');
  const [,,suffixes,snippet]=examples[name];
  if(name==='Image'||name==='Video'){
    const img=new Image();
    img.alt='';img.src=name==='Image'?'images/forest.webp':'images/video.png';
    view.append(img);
  }else if(name==='Audio'){
    const bars=textEl('div','','wave');
    for(let n=0;n<58;n++){
      const bar=document.createElement('i');
      bar.style.height=(8+Math.abs(Math.sin(n*.12)*Math.cos(n*.71))*85)+'%';
      bars.append(bar);
    }
    view.append(bars);
  }else if(name==='Design'){
    for(const color of ['#f4dfaa','#f3a472','#7cceb1','#21917d','#185664']){
      const chip=textEl('span','','swatch');
      chip.style.background=color;view.append(chip);
    }
  }else if(illustrations[name]){
    view.innerHTML='<svg viewBox="0 0 160 120"><path d="'+illustrations[name]+'"/></svg>';
  }else if(name==='Spreadsheet'||name==='Database'){
    const table=document.createElement('table');
    const rows=name==='Spreadsheet'?[['Trail','km','Gain'],['Ridge','8.2','640 m'],['Valley','4.5','120 m']]:[['id','station','region'],['01','Summit','North'],['02','Lake','West']];
    for(const row of rows){
      const tr=table.insertRow();
      for(const value of row)tr.insertCell().textContent=value;
    }
    view.append(table);
  }else if(name==='Font'||name==='Publishing'){
    view.append(textEl('span',name==='Font'?'Aa 01':'Chapter I','specimen'));
  }else if(name==='Document'){
    view.append(textEl('div','North Ridge','paper'));
  }else if(name==='Archive'){
    view.append(textEl('pre','▣  Expedition.zip\n    ├─ Photos/\n    └─ Notes/'));
  }else view.append(textEl('pre',snippet||suffixes));
  return view;
}
const groupsByName=new Map(categories.map(name=>[name,catalog.filter(row=>row[1]===name)]));

// Some catalog groups reflect file history rather than the current viewer.
const sampleFamilies=new Map();
for(const [family,extensions] of Object.entries({
  '3D':'obj stl gltf dae ply fbx 3mf',
  Font:'ttf otf ttc otc woff woff2',
  Mapping:'geojson',
  Archive:'cb7 cbr cab lzh ar',
  Music:'mid',
  Document:'doc ppt dotx ott otp potx ppsx',
  Spreadsheet:'ots xltx',
  'Disk image':'iso',
  Design:'psb',
  Message:'eml'
})){
  for(const ext of extensions.split(' '))sampleFamilies.set(ext,family);
}
const snippets=new Map(Object.entries({
  csv:'trail,km,gain_m\nRidge,8.2,640\nValley,4.5,120',
  tsv:'trail    km     gain_m\nRidge    8.2    640\nValley   4.5    120',
  json:'{\n  "trail": "Ridge",\n  "gain_m": 640\n}',
  yaml:'trail: Ridge\nstops:\n  - Lake\n  - Summit',
  yml:'route:\n  start: Lake\n  end: Summit',
  toml:'[trail]\nname = "Ridge"\nkm = 8.2',
  xml:'<trail>\n  <name>Ridge</name>\n  <km>8.2</km>\n</trail>',
  log:'07:00  INFO  Started\n07:12  WARN  Low signal\n07:15  INFO  Connected',
  txt:'North Ridge • June 7\n\nFollow the creek east.\nTurn at the old bridge.',
  py:'def miles(km):\n    return km * 0.621\n\nprint(miles(8.2))',
  js:'const trail = "Ridge";\nconst km = 8.2;\nconsole.log(trail, km);',
  css:'.trail {\n  color: #006d55;\n  padding: 1rem;\n}',
  html:'<article>\n  <h1>Field notes</h1>\n  <p>June 7</p>\n</article>',
  rs:'fn miles(km: f64) -> f64 {\n    km * 0.621\n}',
  sh:'#!/bin/sh\ntrail="Ridge"\necho "$trail"',
  c:'int main(void) {\n    return 0;\n}',
  cpp:'int main() {\n  std::cout << "Ridge";\n}',
  go:'package main\nfunc main() {\n  println("Ridge")\n}',
  rb:'trails = ["Ridge", "Lake"]\ntrails.each { |t| puts t }',
  java:'class Trail {\n  String name = "Ridge";\n}',
  exe:'File information\nApplication   Quickleaf\nVersion       0.4.0',
  msi:'Package information\nType      Installer\nPlatform  x64',
  obj:'v 0.0 0.0 0.0\nv 1.0 0.0 0.0\nv 0.0 1.0 0.0\nf 1 2 3',
  gpx:'<trk>\n  <name>Ridge</name>\n  <trkseg />\n</trk>',
  kml:'<Placemark>\n  <name>Lake</name>\n</Placemark>'
}));
const fileNames=Object.assign(Object.create(null),{
  pdf:'Field guide',docx:'Trip report',csv:'Trail log',xlsx:'Elevation',png:'Reservoir',
  jpg:'North Ridge',mp4:'Expedition',zip:'Fieldwork',md:'Notes',json:'Route',
  ttf:'Serif',mp3:'Dawn',gltf:'Cabin',sqlite:'Stations',psd:'Palette',py:'Distance',
  exe:'Quickleaf',svg:'Coast'
});
function extensionSample(ext,family){
  const view=textEl('div','','sample-view extension-sample');
  view.setAttribute('aria-hidden','true');
  const seed=Array.from(ext).reduce((n,c)=>(31*n+c.charCodeAt(0))>>>0,0);
  view.style.setProperty('--accent','hsl('+seed%360+' 72% 79%)');
  view.append(textEl('div',(fileNames[ext]||'Sample')+'.'+ext,'file-label'));
  const body=textEl('div','','file-body');
  view.append(body);
  if(snippets.has(ext)){
    body.append(textEl('pre',snippets.get(ext)));
  }else if(['md','markdown','docx','doc','odt','epub'].includes(ext)){
    const article=textEl('div','','extract');
    article.append(textEl('b',ext==='epub'?'Chapter 1':'North Ridge'),
      textEl('span',ext==='md'?'•  Follow the river':'June 7 · Field journal'),
      textEl('span',ext==='md'?'•  Turn at the bridge':'We reached the lake at dawn.'));
    body.append(article);
  }else if(['ppt','pptx','odp','potx','ppsx','otp'].includes(ext)){
    body.append(textEl('div','North Ridge','slide'));
  }else if(family==='Image'&&capabilities[ext]){
    const image=new Image();
    image.alt='';
    image.src=ext==='jpg'?'images/north-ridge.webp':ext==='png'?'examples/approved.png':ext==='svg'?'images/coast.svg':
      ext==='ico'?'images/icon-192.png':'images/forest.webp';
    if(ext==='ico') image.style.objectFit='contain';
    image.style.objectPosition=(seed%100)+'% bottom';
    body.append(image);
  }else if(family==='Archive'&&capabilities[ext]){
    const items=ext==='zip'?['Photos/','Notes/']:ext==='tar'?['src/','README.md']:['Cover.png','Page 01.png'];
    body.append(textEl('pre','▣ '+(fileNames[ext]||'Sample')+'.'+ext+'\n  ├─ '+items[0]+'\n  └─ '+items[1]));
  }else if(capabilities[ext]){
    const illustration=sample(family);
    body.append(...illustration.childNodes);
    if(family==='Audio'){
      body.querySelectorAll('i').forEach((bar,i)=>{
        bar.style.height=(9+80*Math.abs(Math.sin(i*.14+seed%11)*Math.cos(i*.79+seed%13)))+'%';
      });
    }
    if(family==='Font'){
      body.firstChild.textContent=['Aa 01','Ridge','Ag 42','Qq 09'][seed%4];
      body.firstChild.style.fontFamily=seed%2?'Georgia,serif':'DM,sans-serif';
    }
    if(family==='Video'){
      body.append(textEl('span','▶  00:'+String(seed%60).padStart(2,'0'),'timecode'));
    }
  }else{
    const file=textEl('span','','file-symbol');
    file.innerHTML=icon(examples[family][0]);
    const filter=textEl('div','','file-filter');
    filter.append(textEl('small','Search in Quickleaf'),textEl('code','ext:'+ext));
    body.append(file,filter);
  }
  return view;
}

function previewExtension(button){
  const [ext,group,title]=byExtension.get(button.dataset.ext);
  const [action,limit]=capabilities[ext] || [
    'Open Search filters, choose File types and select .'+ext+' to find matching files across subfolders.',
    'This entry confirms a search filter. Preview and editing support depend on the file.'
  ];
  const family=sampleFamilies.get(ext)||group;
  cap.replaceChildren(extensionSample(ext,family),textEl('div',group+' · '+(capabilities[ext]?'Viewing guide':'Search filter'),'cat'), textEl('strong','.'+ext,'ext'));
  if(title) cap.append(textEl('h3',title));
  cap.append(textEl('p',action));
  if(limit) cap.append(textEl('p',limit,'limits'));
}
const browserPanel=$('.type-browser'), backButton=$('#type-back'), sortTypes=$('#type-sort');
const typeDialog=$('#type-dialog'), inspector=$('.type-inspector');
const compactTypes=matchMedia('(max-width:820px)');
let folder='', selectedItem, folderSelection='Image';
let previewedItem;
function hideInspector(){
  inspector.hidden=true;
  previewedItem?.setAttribute('aria-pressed','false');
  previewedItem=null;
  cap.replaceChildren();
}
function closeInspector(){
  hideInspector();
  selectedItem?.focus({preventScroll:true});
  revealTypeSelection();
}
$('#close-inspector').onclick=closeInspector;
function selectItem(button){
  if(selectedItem) selectedItem.tabIndex=-1;
  selectedItem=button;
  button.tabIndex=0;
}
function openItem(button){
  if(button.dataset.group){
    folderSelection=folder=button.dataset.group;
    renderTypes();
    selectedItem?.focus({preventScroll:true});

  }else{
    selectItem(button);
    previewedItem?.setAttribute('aria-pressed','false');
    previewedItem=button;
    button.setAttribute('aria-pressed','true');
    previewExtension(button);
    if(compactTypes.matches){
      typeDialog.append(cap);
      typeDialog.showModal();
    }else{
      inspector.hidden=false;
      inspector.scrollTop=0;
      revealTypeSelection();
    }
  }
}
$('#dismiss-type').onclick=()=>typeDialog.close();
typeDialog.onclose=()=>{inspector.append(cap);hideInspector()};
compactTypes.addEventListener('change',()=>{if(typeDialog.open) typeDialog.close();else hideInspector()});
function goBack(){
  if(q.value) q.value='';
  else folder='';
  renderTypes();
  selectedItem?.focus({preventScroll:true});
  revealTypeSelection();
}
backButton.onclick=goBack;
$('#type-root').onclick=()=>{q.value='';goBack()};
$('#clear-types').onclick=()=>{q.value='';renderTypes();q.focus()};
function revealTypeSelection(){
  if(!selectedItem) return;
  const item=selectedItem.getBoundingClientRect(), pane=hits.getBoundingClientRect();
  if(item.top<pane.top) hits.scrollTop+=item.top-pane.top;
  else if(item.bottom>pane.bottom) hits.scrollTop+=item.bottom-pane.bottom;
}
for(const view of ['icons','list']){
  $('#'+view+'-view').onclick=()=>{
    browserPanel.classList.toggle('as-list',view==='list');
    $('#icons-view').setAttribute('aria-pressed',String(view==='icons'));
    $('#list-view').setAttribute('aria-pressed',String(view==='list'));
    revealTypeSelection();
  };
}
function typeButton({name,group,detail,isFolder}){
  const button=document.createElement('button');
  button.tabIndex=-1;
  if(!isFolder){
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-controls','cap');
  }
  button.dataset[isFolder?'group':'ext']=name;
  const glyph=textEl('span','',isFolder?'folder-shape':'file-shape');
  if(isFolder){
    glyph.innerHTML=icon(examples[group][0]);
  }else{
    const hues={__proto__:null,pdf:4,docx:215,xlsx:148,pptx:23,mp4:264,zip:40};
    const hue=hues[name]??Array.from(name).reduce((n,c)=>(n*31+c.charCodeAt(0))%360,0);
    glyph.style.setProperty('--hue',hue);
    glyph.setAttribute('aria-hidden','true');
    if(name.length<=4) glyph.append(textEl('b',name.toUpperCase()));
    else glyph.innerHTML=icon(examples[sampleFamilies.get(name)||group][0]);
  }
  const label=isFolder?name:'.'+name;
  button.append(glyph,textEl('span',label,'type-name'),textEl('span',detail,'type-detail'));
  button.title=label+' · '+detail;
  return button;
}
function renderTypes(){
  hideInspector();
  let listing;
  const term=q.value.trim().toLowerCase().replace(/^\./,'');
  const root=!folder&&!term;
  const suffix=term.includes('/')?term:term.split('.').pop();
  const filename=term.includes('.')&&!byExtension.has(term)&&byExtension.has(suffix);
  const query=filename?suffix:term;
  const exact=filename||(q.value.trim().startsWith('.')&&byExtension.has(term));
  const words=query.split(/\s+/);
  const filter=([ext])=>!guided.checked||capabilities[ext];
  if(root){
    listing=Object.keys(examples).flatMap(name=>{
      const count=groupsByName.get(name).filter(filter).length;
      return count?[{name,group:name,isFolder:true,detail:count.toLocaleString('en-US')+(count===1?' extension':' extensions')}]:[];
    });
  }else{
    const rows=term?catalog:groupsByName.get(folder);
    const found=rows.filter(row=>filter(row)&&(exact?row[0]===query:!term||
      words.every(w=>row.join(' ').toLowerCase().includes(w))));
    const rank=([ext])=>ext===query?-1:(query&&!ext.startsWith(query)?100:0)+
      (featured.includes(ext)?featured.indexOf(ext):capabilities[ext]?30:40);
    if(sortTypes.value==='featured')found.sort((a,b)=>rank(a)-rank(b));
    listing=found.map(([name,group,title])=>({name,group,detail:title||group}));
  }
  if(sortTypes.value!=='featured'){
    const direction=sortTypes.value==='name'?1:-1;
    listing.sort((a,b)=>direction*a.name.localeCompare(b.name,'en'));
  }
  backButton.disabled=!folder&&!q.value;
  $('#type-path').textContent=term?'Search':folder;
  $('#clear-types').hidden=!q.value;
  const noun=root?'folder':'extension';
  $('#matchcount').textContent=listing.length.toLocaleString('en-US')+' '+noun+(listing.length===1?'':'s');
  hits.setAttribute('aria-label',root?'File type folders':'Extensions');
  hits.scrollTop=0;
  hits.replaceChildren(...listing.map(typeButton));
  selectedItem=null;
  $('#type-status').textContent=root?'Open a folder':'Select a file type';
  if(!listing.length){
    cap.replaceChildren();
    hits.append(textEl('p','No matches. Try another extension or turn off the viewing guide filter.','no-types'));
    return;
  }
  const previousFolder=root&&hits.querySelector('[data-group="'+folderSelection+'"]');
  selectItem(previousFolder||hits.firstElementChild);
}
hits.onfocusin=e=>{if(e.target.matches('button'))selectItem(e.target)};
hits.onclick=e=>{const b=e.target.closest('button');if(b)openItem(b)};
hits.onkeydown=e=>{
  const columns=getComputedStyle(hits).gridTemplateColumns.split(' ').length;
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[e.key];
  if(!step) return;
  e.preventDefault();
  hits.children[Array.from(hits.children).indexOf(e.target)+step]?.focus();
};
browserPanel.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!inspector.hidden){e.preventDefault();closeInspector();return}
  if(e.key==='Escape'&&!backButton.disabled){e.preventDefault();goBack()}
});
q.oninput=guided.onchange=sortTypes.onchange=renderTypes;
renderTypes();

const trials = {
  large: [30.065, 537.055, '3,200 photos · 800 videos'],
  small: [22.945, 475.515, '32 photos · 8 videos'],
  text: [31.375, 205.775, '4,096 empty text files']
};
const tenth = value => value.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1});
for(const button of all('.cases button')){
  button.onclick=()=>{
    for(const choice of all('.cases button')) choice.setAttribute('aria-pressed', String(choice===button));
    const [quickleaf,explorer,note]=trials[button.dataset.test];
    $('#saving').textContent=tenth(100*(1-quickleaf/explorer))+'%';
    $('#case-note').textContent=note;
    $('#ql-ms').textContent=tenth(quickleaf)+' ms';
    $('#win-ms').textContent=tenth(explorer)+' ms';
    $('#ql-bar').style.width=100*quickleaf/explorer+'%';
  };
}

// The chapter positions are ordinary links. Scroll drives only the illustration.
const rail=$('#main'), pin=$('.pin'), heroCopy=$('.opening-copy');
const chapters=all('.narration section'), chapterLinks=all('.steps-nav a');
const demo=$('.hands-on'), scene=$('.scene-app'), tourNav=$('.steps-nav');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
function sceneRow(name,glyph,path='',cl=''){
  const row=textEl('span','',cl);
  const mark=document.createElement('i');
  mark.innerHTML=icon(glyph);
  row.append(mark,name);
  if(path) row.append(textEl('small',path));
  return row;
}
// A single list unpacks in place, keeping Cabin.jpg in sight throughout.
for(const name of folders){
  const list=$('.scene-tree');
  list.append(sceneRow(name,'folder',groups[name].length,'directory'));
  for(const file of groups[name]){
    const photo=name==='Photos';
    const mark=photo?'photo':file.endsWith('.mp4')?'video':file.endsWith('.csv')?'table':'file';
    const chosen=['Cabin.jpg','Field notes.md','Trail log.csv'].includes(file);
    list.append(sceneRow(file,mark,name,(photo?'nested':'packed')+(chosen?' chosen':'')));
  }
}
const shelves=all('[data-shelf]'), picker=$('.shelf-select select'), reader=$('#reader');
const guides={examples:'examples',watch:'media',agents:'agents'};
const shelfCopy={
  types:['Explore','file types','Open a folder or search 10,485 file types. Select an extension to see its preview and viewing tips.'],
  project:['Try','Quickleaf','Click a file to preview it. Use Ctrl or ⌘ to select several, then press Enter to open them together.'],
  examples:['Try the','examples.','Compare the two charts, then reveal the answer to check what changed.'],
  watch:['Watch a','review.','Watch the units and Friday’s marker as the chart goes through two revisions.'],
  agents:['Connect an','AI agent.','Open the invoice check to match two spreadsheet rows with a contract clause.'],
  tools:['What’s','new.','Explore shortcuts, saved searches and folder transfers.'],
  speed:['Compare','folder speed.','Choose a folder size to compare the wait for the first filename.'],
  trace:['Trace a','passage.','Use the paragraph numbers to find the same passage in each draft.'],
  workflows:['Test the','workflow.','Compare how often five models got every part of a task right.'],
  faq:['Before you','install.','Select a question to check file support, privacy or update settings.']
};
function openShelf(key){
  if(!Object.hasOwn(shelfCopy,key))return;
  const [title,accent,description]=shelfCopy[key];
  picker.value=key;
  for(const button of shelves) button.setAttribute('aria-pressed',String(button.dataset.shelf===key));
  browserPanel.hidden=key!=='types';
  const project=key==='project';
  $('.ridge').hidden=!project;
  $('.shelves').hidden=project;
  $('.workspace').hidden=project;
  $('#demo-library').hidden=!project;
  $('#r-label').textContent=project?'Sample project':'Site library';
  if(!project) $('.ridge').querySelectorAll('video').forEach(v=>v.pause());
  const panel=document.getElementById('panel-'+key);
  $('.reading').hidden=!panel;
  for(const part of all('.reading>section'))part.hidden=part!==panel;
  $('.reading').scrollTop=0;
  reader.hidden=!guides[key];
  if(guides[key]){
    const src=guides[key]+'.html?embed';
    // Keep the parent hash as the only history entry for this bookmark.
    if(reader.dataset.page!==src||window.quickleafGuideTarget?.section){
      reader.dataset.page=src;
      reader.contentWindow.location.replace(new URL(src,document.baseURI).href);
    }
    reader.title=title+' '+accent;
  }else if(reader.dataset.page){
    delete reader.dataset.page;
    reader.contentWindow.location.replace('about:blank');
  }
  chapters.at(-1).querySelector('h2').textContent=(title+' '+accent).replace(/\.$/,'');
  chapters.at(-1).querySelector('p').textContent=key==='types'&&matchMedia('(max-width:820px)').matches
    ?'Tap a file type for a preview. Open Browse for guides and videos.':project&&matchMedia('(max-width:820px)').matches
      ?'Tap a file to preview it. Use Select multiple to compare files.':description;
}
function selectShelf(key){
  if(location.hash!=='#'+key)history.pushState(null,'','#'+key);
  openShelf(key);
}
for(const button of shelves)button.onclick=()=>selectShelf(button.dataset.shelf);
picker.onchange=()=>selectShelf(picker.value);
const bound=x=>Math.max(0,Math.min(1,x));
function ramp(x){
  const p=bound(x);
  return reduceMotion.matches?Number(p>=.5):p*p*(3-2*p);
}
let current=-1,queued=false;
const statusText=['5 folders','5 folders','10 files · 3 selected','3 files open','4,000 files','2 exports','3 files shared'];
const locations=['North Ridge','North Ridge','North Ridge','North Ridge','Folder speed · Benchmark','Dashboard','Invoices'];
const detailText=['Cabin.jpg · 1536 × 1024','Cabin.jpg · 1536 × 1024','Original folders preserved','Side by side','6 paired trials','Volume check','Invoice INV3677'];
const stops=chapterLinks.map(a=>document.querySelector(a.hash));
const compact=$('.compact-tour');
const sceneActions=[
  ['project','Try project'],['project','Try project'],['project','Try project'],
  ['project','Try project'],['speed','See all timings'],['watch','Watch review'],['agents','View example']
];
function tourPosition(){
  const y=Math.max(0,-rail.getBoundingClientRect().top);
  let start=0;
  for(const [i,anchor] of stops.entries()){
    const end=anchor.offsetTop;
    if(y<end)return i+(y-start)/Math.max(1,end-start);
    start=end;
  }
  return stops.length;
}
function updateTour(position){
  queued=false;
  const t=position??tourPosition();
  const step=t<.47?0:Math.max(1,Math.floor(t+.5));
  const prop=(name,value)=>pin.style.setProperty('--'+name,value);
  prop('rise',ramp(t/.95));
  prop('cue',ramp((t-1.06)/.28));
  prop('merge',ramp((t-1.27)/.59));
  prop('pair',Number(t>=2.5));
  prop('speed',Number(t>=3.5));
  prop('spot',ramp((t-4.54)/.34));
  prop('answer',Number(t>=5.5));
  prop('progress',bound(t-step+.5));
  if(step===2){
    const label=t<1.86?'Dissolving folders…':t<2.22?'10 files':'10 files · 3 selected';
    if(statusText[2]!==label){
      statusText[2]=label;
      $('.scene-status span').textContent=label;
    }
  }
  prop('focus',ramp((t-2.05)/.34));
  prop('travel',bound(t));
  if(current===step)return;
  if(current===7){
    reader.contentDocument?.querySelectorAll('video,audio').forEach(v=>v.pause());
    $('.ridge').querySelectorAll('video').forEach(v=>v.pause());
  }
  if(current>=0)pin.dataset.direction=step>current?'forward':'back';
  current=step;
  pin.dataset.step=step;
  heroCopy.inert=step!==0;
  heroCopy.setAttribute('aria-hidden',String(step!==0));
  tourNav.inert=step===0;
  demo.inert=step!==7;
  demo.setAttribute('aria-hidden',String(demo.inert));
  scene.inert=step===7;
  scene.setAttribute('aria-hidden',String(scene.inert));
  tourNav.hidden=step===7;
  $('.finish-actions').hidden=step!==7;
  compact.hidden=step===7;
  if(step>0&&step<7){
    $('.previous').href=step===1?'#top':chapterLinks[step-2].hash;
    $('.next').href=chapterLinks[step].hash;
    $('.next').textContent=step===6?'Try it now →':'Next · '+chapterLinks[step].textContent+' →';
    $('.compact-tour a:last-child').hidden=step===6;
  }
  if(step<7){
    const [hash,label]=sceneActions[step];
    $('.scene-link').href='#'+hash;
    $('.scene-link').textContent=label+' ↗';
    $('.mock-flat').href=step===2?'#browse':'#dissolve';
    $('.mock-flat').setAttribute('aria-label',step===2?'Restore folder view':'Dissolve folders');
  }
  // Keep the previous demo underneath the interactive pane as it fades in.
  const visibleScene=Math.min(step,6);
  $('.scene-status span').textContent=statusText[visibleScene];
  $('.scene-status span:last-child').textContent=detailText[visibleScene];
  $('.scene-toolbar>span').textContent=locations[visibleScene];
  all('.scene-places span').forEach((el,i)=>el.classList.toggle('current',i===(step<4?2:step===4?0:visibleScene-2)));
  chapters.forEach((item,i)=>{
    item.setAttribute('aria-hidden',String(step!==i+1));
    if(step===i+1) chapterLinks[i].setAttribute('aria-current','step');
    else chapterLinks[i].removeAttribute('aria-current');
  });
}
function queueTour(){
  if(!queued){queued=true;requestAnimationFrame(()=>updateTour())}
}
window.addEventListener('scroll',queueTour,{passive:true});
window.addEventListener('resize',queueTour);
window.addEventListener('pageshow',queueTour);
reduceMotion.addEventListener('change',queueTour);
function openLinkedSection(){
  const key=location.hash.slice(1);
  if(['browse','dissolve','compare','timing','review','assistant','top',''].includes(key))openShelf('project');
  else openShelf(key);
  queueTour();
}
for(const link of all('[data-guide-section]')){
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const key=link.hash.slice(1);
    const path=new URL(guides[key]+'.html',document.baseURI).pathname;
    window.quickleafGuideTarget={path,section:link.dataset.guideSection};
    if(location.hash===link.hash)openShelf(key);
  });
}
window.addEventListener('hashchange',openLinkedSection);
openShelf('project');
openLinkedSection();
// An incoming bookmark should open directly, without replaying the tour.
const initialAnchor=document.getElementById(location.hash.slice(1));
if(initialAnchor?.classList.contains('scene-anchor')){
  initialAnchor.scrollIntoView({behavior:'instant'});
}
updateTour();
