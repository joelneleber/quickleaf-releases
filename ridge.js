// A read-only sample filesystem. No user input is used as a path or as markup.
(() => {
  const root=$('.ridge'), el=id=>root.querySelector('#'+id);
  const rows=el('branches'), filter=el('filter'), viewer=el('r-viewer'), peek=el('r-peek');
  const home='North Ridge', drive='Local Disk (C:)', dashboard='Dashboard';
  const sources={
    'Cabin.jpg':'images/north-ridge.webp','Headland.png':'examples/ridge/headland.webp',
    'Night sky.png':'examples/ridge/night.webp','River bend.png':'examples/ridge/river.webp',
    'Expedition.mp4':'examples/ridge/expedition.mp4','Cabin spin.mp4':'examples/ridge/spin.mp4',
    'approved.png':'examples/approved.png','hotfix.png':'examples/hotfix.png','release.png':'examples/release.png'
  };
  const documents={
    'Field notes.md':'<h3>North Ridge</h3><small>June 7 · 8:42 pm</small><p>The last light caught the peaks just as we reached the cabin. The lake was still.</p>',
    'Trip report.md':'<h3>Alpine Journal</h3><small>Day 04 · Upper valley</small><p>The first light hit the ridge at 06:12. From the bend in the river we could see the entire pass.</p><h4>Shot list</h4><ul><li>First light on the north face</li><li>The switchbacks above the river</li><li>Last frame at the cabin</li></ul>',
    'Trail log.csv':$('.scene-sheet table').outerHTML,
    'Expedition.json':'<pre>'+JSON.stringify({trip:'Alpine Journal',region:'Upper valley',day:4,elevation_m:2180,conditions:{temperature_c:8,wind_kmh:11,visibility:'clear'},camp:'River bend',permit:true},null,2)+'</pre>',
    'review.md':'<h3>North reservoir</h3><p>Dashboard review / June 01–07</p><h4>Release</h4><p>Check the volume unit against the approved chart. Confirm the Friday inspection marker is visible.</p><h4>Hotfix</h4><p>Volume unit restored to kL. Friday’s marker is still missing.</p><h4>Decision</h4><p>Hold for a corrected export.</p>'
  };
  const charts=['approved.png','hotfix.png','release.png','review.md'];
  const files=sampleFiles.map(item=>item.file);
  const children={[drive]:[home,dashboard],[home]:folders,[dashboard]:charts,...groups};
  const parent=name=>Object.keys(children).find(dir=>children[dir].includes(name));
  const isFolder=name=>Object.hasOwn(children,name);
  const kind=name=>isFolder(name)?'folder':name.endsWith('.mp4')?'video':sources[name]?'photo':name.endsWith('.csv')?'table':'file';
  const glyph=name=>'<i class="r-'+(kind(name)==='file'?'document':kind(name))+'">'+icon(kind(name))+'</i>';
  const poster=name=>sources[name]?.replace('.mp4','.jpg');
  const sizes={'Cabin.jpg': '1536 × 1024','Expedition.mp4':'00:24','Cabin spin.mp4':'00:08'};
  const meta=name=>isFolder(name)?children[name].length+(children[name].length===1?' item':' items'):sizes[name]||
    (sources[name]?(charts.includes(name)?'660 × 320':'1200 × 675'):name.split('.').pop().toUpperCase());
  const pressed=(node,on)=>node.setAttribute('aria-pressed',String(on));

  let dir=home, flat=true, view='details', selected=['Cabin.jpg'], anchor='Cabin.jpg', multi=false;
  let listing=[], trail=[], ahead=[], sort='name', reverse=false, opened=[], single=null;
  let zoom=1,rotation=0;
  // Range selection and the pinned preview have independent navigation cursors.
  let cursor=anchor, peekName=null;
  function activeFile(){return selected.includes(cursor)?cursor:selected.at(-1)}
  function contents(name,full=false){
    if(isFolder(name))return '<div class="r-folder-card">'+glyph(name)+'<b>'+name+'</b><span>'+meta(name)+'</span></div>';
    if(kind(name)==='video')return '<video controls playsinline muted preload="none" '+(full?'autoplay loop ':'')+'poster="'+poster(name)+'" src="'+sources[name]+'"></video>';
    if(sources[name])return '<img alt="'+name+'" src="'+sources[name]+'">';
    return '<article>'+documents[name]+'</article>';
  }
  function preview(){
    const name=activeFile();
    const count=selected.length;
    const pane=el('r-preview');
    pane.hidden=el('r-toggle').getAttribute('aria-pressed')==='false'||!name;
    el('count').textContent=listing.length+(listing.length===1?' item':' items')+(count?'   ·   '+count+' selected':'');
    el('r-open').textContent=isFolder(name)?'Open folder':count>1?'Open '+count+' files':'Open in viewer';
    el('r-compare').textContent=count>1?'Open '+count+' files':'Compare 3 files';
    el('r-compare').hidden=dir!==home&&count<2;
    el('r-meta').textContent=name?name+' · '+meta(name):'';
    el('r-sample').innerHTML=!pane.hidden?contents(name):'';
    const tools=el('r-controls');
    tools.hidden=!name||kind(name)!=='photo';
    tools.innerHTML='<button aria-label="Zoom out">−</button><button>Fit</button><button aria-label="Zoom in">+</button><button>Rotate</button>';
    zoom=1;rotation=0;
    for(const [i,b] of [...tools.children].entries())b.onclick=()=>{
      if(i===0)zoom=Math.max(.5,zoom-.25);
      if(i===1){zoom=1;rotation=0}
      if(i===2)zoom=Math.min(4,zoom+.25);
      if(i===3)rotation+=90;
      el('r-sample').querySelector('img').style.transform='rotate('+rotation+'deg) scale('+zoom+')';
    };
    for(const b of rows.children){
      pressed(b,selected.includes(b.dataset.name));
      b.tabIndex=b.dataset.name===(name||listing[0])?0:-1;
    }
  }
  function select(name,e={}){
    cursor=name;
    const add=multi||e.ctrlKey||e.metaKey;
    if(e.shiftKey&&listing.includes(anchor)){
      const a=listing.indexOf(anchor),b=listing.indexOf(name);
      selected=listing.slice(Math.min(a,b),Math.max(a,b)+1).filter(f=>isFolder(f)===isFolder(name));
    }else{
      anchor=name;
      selected=add&&!isFolder(name)?selected.includes(name)?selected.filter(f=>f!==name):
        [...selected.filter(f=>!isFolder(f)),name]:[name];
    }
    preview();
  }
  function focusRow(){
    const b=rows.querySelector('[tabindex="0"]');
    if(!b)return;
    b.focus({preventScroll:true});
    const r=b.getBoundingClientRect(),p=rows.getBoundingClientRect();
    rows.scrollTop+=Math.min(0,r.top-p.top)+Math.max(0,r.bottom-p.bottom);
  }
  function go(next,dissolve=false,remember=true){
    if(!next)return;
    if(remember){trail.push([dir,flat]);ahead=[]}
    if(sort==='path'&&!dissolve)sort='name';
    if(sort==='type'&&dissolve)sort='name';
    dir=next; flat=dissolve;
    filter.value='';selected=[];multi=false;cursor=anchor=null;
    if(flat&&view==='columns')view='details';
    render();
    rows.scrollTop=0;
  }
  function render(){
    const query=filter.value.trim().toLowerCase();
    const data=flat?(dir===drive?[...files,...charts]:files):children[dir];
    listing=data.filter(n=>n.toLowerCase().includes(query)).sort((a,b)=>{
      const key=n=>sort==='path'?parent(n):sort==='type'?kind(n):n;
      return (reverse?-1:1)*(key(a).localeCompare(key(b))||a.localeCompare(b));
    });
    selected=selected.filter(n=>listing.includes(n));
    const path=[];
    for(let n=dir;n;n=parent(n))path.unshift(n);
    el('r-path').innerHTML=path.map(n=>'<button>'+n+'</button>').join('');
    for(const b of el('r-path').children)b.onclick=()=>go(b.textContent);
    el('r-tab').querySelector('span').textContent=dir;
    el('r-back').disabled=!trail.length;
    el('r-forward').disabled=!ahead.length;
    el('r-up').disabled=dir===drive;
    el('flat').disabled=dir!==home&&dir!==drive;
    pressed(el('flat'),flat);
    pressed(el('r-select'),multi);
    for(const [id,mode] of [['r-details','details'],['r-gallery','gallery'],['columns','columns']])pressed(el(id),view===mode);
    for(const b of root.querySelectorAll('[data-where]'))pressed(b,b.dataset.where===dir);
    root.dataset.mode=view;
    const col=el('r-parents');
    col.hidden=view!=='columns'||dir===drive;
    col.innerHTML=(children[parent(dir)]||[]).map(n=>'<button aria-pressed="'+(n===dir)+'">'+glyph(n)+n+'</button>').join('');
    for(const b of col.children)b.onclick=()=>go(b.textContent);
    const summary=root.querySelector('.r-summary');
    summary.hidden=!flat;
    summary.querySelector('span').textContent=listing.length+(listing.length===1?' file':' files');
    const head=root.querySelector('.r-head');
    const keys=['name',flat?'path':'type','info'];
    head.innerHTML=keys.map(k=>k==='info'?'<span>Info</span>':'<button>'+k[0].toUpperCase()+k.slice(1)+(sort===k?(reverse?' ↓':' ↑'):'')+'</button>').join('');
    for(const [i,b] of [...head.querySelectorAll('button')].entries())b.onclick=()=>{reverse=sort===keys[i]&&!reverse;sort=keys[i];render()};
    rows.replaceChildren();
    for(const name of listing){
      const b=document.createElement('button');
      b.type='button';b.className='r-file';b.dataset.name=name;
      const thumb=view==='gallery'&&poster(name)?'<img src="'+poster(name)+'" alt="">':glyph(name);
      const type=isFolder(name)?'Folder':name.split('.').pop().toUpperCase();
      b.innerHTML='<span>'+thumb+name+'</span><small>'+(flat?parent(name):type)+'</small><small>'+meta(name)+'</small>';
      b.onclick=e=>{
        if(isFolder(name)&&view==='columns'){go(name);return}
        if(e.detail<=1)select(name,e);
      };
      b.ondblclick=()=>openItems([name]);
      rows.append(b);
    }
    if(!listing.length)rows.textContent='No matching files';
    preview();
  }
  function showPeek(name=activeFile()){
    if(!name||isFolder(name))return;
    root.querySelectorAll('video').forEach(v=>v.pause());
    peekName=name;
    peek.hidden=false;
    peek.innerHTML='<div><button aria-label="Previous file">←</button><b>'+name+'</b><button aria-label="Next file">→</button><button>Open</button><button aria-label="Close preview">×</button></div><div class="r-media">'+contents(name)+'</div>';
    const buttons=peek.querySelectorAll('button');
    buttons[0].onclick=()=>cycle(-1);
    buttons[1].onclick=()=>cycle(1);
    buttons[2].onclick=()=>openItems([name]);
    buttons[3].onclick=closePeek;
    peek.focus({preventScroll:true});
  }
  function closePeek(){
    peek.hidden=true;peek.replaceChildren();focusRow();
  }
  function cycle(delta){
    if(!peek.hidden){
      const names=listing.filter(n=>!isFolder(n));
      const from=names.indexOf(peekName);
      const index=delta===Infinity?names.length-1:delta===-Infinity?0:(from+delta+names.length)%names.length;
      showPeek(names[index]);
    }else{
      const names=opened.length>1?opened:listing.includes(opened[0])?listing.filter(n=>!isFolder(n)):[opened[0]];
      single=names[(names.indexOf(single||opened[0])+delta+names.length)%names.length];
      if(opened.length===1)opened=[single];
      showViewer();
    }
  }
  function openItems(names){
    if(!names.length)return;
    if(isFolder(names[0])){go(names[0]);focusRow();return}
    if(!peek.hidden)closePeek();
    opened=[...names];single=opened.length===1?opened[0]:null;
    showViewer();
  }
  function tabs(){
    const box=el('r-file-tabs');
    box.replaceChildren();
    pressed(el('r-tab'),viewer.hidden);
    if(opened.length>1){
      const group=textEl('button','Files · '+opened.length);
      group.onclick=()=>{single=null;showViewer()};
      pressed(group,!viewer.hidden&&!single);box.append(group);
    }
    for(const n of opened){
      const tab=textEl('button',n);
      pressed(tab,!viewer.hidden&&single===n);
      tab.onclick=()=>{single=n;showViewer()};
      box.append(tab);
    }
  }
  function showViewer(){
    root.querySelectorAll('video').forEach(v=>v.pause());
    el('r-browser').hidden=true;
    viewer.hidden=false;
    tabs();
    const shown=single?[single]:opened;
    viewer.innerHTML='<div class="r-viewbar"><button>← Files</button><button aria-label="Previous file">‹</button><button aria-label="Next file">›</button><button>'+(single?'Grid view':'Single view')+'</button><button>Close</button></div><div class="r-grid"></div>';
    const [back,prev,next,switcher,close]=viewer.querySelectorAll('button');
    back.onclick=browser;
    close.onclick=()=>{opened=[];browser()};
    prev.onclick=()=>cycle(-1);next.onclick=()=>cycle(1);
    switcher.hidden=opened.length<2;
    switcher.onclick=()=>{single=single?null:opened[0];showViewer()};
    const grid=viewer.querySelector('.r-grid');
    grid.dataset.count=shown.length;
    for(const name of shown){
      const tile=textEl('div','','r-tile');
      tile.innerHTML='<button>'+name+(single?'':' ↗')+'</button><div class="r-media">'+contents(name,true)+'</div>';
      tile.firstChild.onclick=()=>{single=single&&opened.length>1?null:name;showViewer()};
      grid.append(tile);
    }
    back.focus({preventScroll:true});
  }
  function browser(){
    viewer.hidden=true;
    viewer.replaceChildren();
    el('r-browser').hidden=false;
    tabs();
    focusRow();
  }
  function mode(next){
    view=next;
    if(next==='columns')flat=false;
    render();
  }
  function travel(from,to){
    if(!from.length)return;
    to.push([dir,flat]);const [next,dissolve]=from.pop();
    go(next,dissolve,false);
  }
  for(const b of root.querySelectorAll('[data-where]'))b.onclick=()=>go(b.dataset.where);
  el('r-tab').onclick=browser;
  el('r-home').onclick=()=>{browser();go(home)};
  el('r-back').onclick=()=>travel(trail,ahead);
  el('r-forward').onclick=()=>travel(ahead,trail);
  el('r-up').onclick=()=>go(parent(dir));
  el('r-details').onclick=()=>mode('details');
  el('r-gallery').onclick=()=>mode('gallery');
  el('columns').onclick=()=>mode('columns');
  el('flat').onclick=el('r-restore').onclick=()=>go(dir,!flat);
  el('r-toggle').onclick=()=>{
    const b=el('r-toggle');
    pressed(b,b.getAttribute('aria-pressed')!=='true');
    if(!selected.length&&listing.length)selected=[listing[0]];
    preview();
  };
  el('r-open').onclick=()=>openItems(selected);
  el('r-sort').onclick=()=>{sort='name';reverse=!reverse;render()};
  el('r-select').onclick=()=>{multi=!multi;pressed(el('r-select'),multi)};
  el('r-compare').onclick=()=>{
    if(selected.length<2){
      go(home,true);
      selected=['Cabin.jpg','Field notes.md','Trail log.csv'];preview();
    }
    openItems(selected);
  };
  el('r-reset').onclick=()=>{
    if(!peek.hidden)closePeek();
    opened=[];browser();view='details';reverse=false;sort='name';trail=[];ahead=[];
    pressed(el('r-toggle'),true);
    go(home,true,false);select('Cabin.jpg');
  };
  const narrow=matchMedia('(max-width:720px)');
  function searchHint(){filter.placeholder=narrow.matches?'Search':'Search files'}
  narrow.addEventListener('change',searchHint);
  searchHint();
  filter.oninput=()=>{render();rows.scrollTop=0};
  root.addEventListener('keydown',e=>{
    const key=e.key;
    if(e.target===filter){
      if(key==='Escape'){filter.value='';render();focusRow()}
      if(key==='ArrowDown'||key==='Enter'){e.preventDefault();focusRow()}
      return;
    }
    if(e.target.tagName==='VIDEO')return;
    if(!peek.hidden){
      if(key==='Escape'||key===' ')closePeek();
      else if(key==='Enter')openItems([peekName]);
      else if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(key))cycle(['ArrowLeft','ArrowUp'].includes(key)?-1:1);
      else if(key==='Home'||key==='End')cycle(key==='Home'?-Infinity:Infinity);
      else if(key==='Tab')closePeek();
      else return;
    }else if(!viewer.hidden){
      if(key==='Escape')browser();
      else if(key==='ArrowLeft'||key==='ArrowRight')cycle(key==='ArrowLeft'?-1:1);
      else return;
    }else if(e.ctrlKey&&['1','2','3'].includes(key)){
      mode(['details','gallery','columns'][Number(key)-1]);
    }else if(e.altKey&&key==='ArrowLeft')travel(trail,ahead);
    else if(e.altKey&&key==='ArrowRight')travel(ahead,trail);
    else if(!e.target.matches('.r-file'))return;
    else if(key===' '){if(!selected.length)select(e.target.dataset.name);showPeek()}
    else if(key==='Enter')openItems(selected.length?selected:[e.target.dataset.name]);
    else if(key==='ArrowLeft'&&view==='columns'){go(parent(dir));focusRow()}
    else if(key==='ArrowRight'&&view==='columns'&&isFolder(e.target.dataset.name)){go(e.target.dataset.name);focusRow()}
    else if(['ArrowUp','ArrowDown','Home','End'].includes(key)){
      const delta=key==='ArrowUp'?-1:1;
      const pos=key==='Home'?0:key==='End'?listing.length-1:listing.indexOf(e.target.dataset.name)+delta;
      if(listing[pos]){select(listing[pos],e);focusRow()}
    }else return;
    e.preventDefault();
  });
  root.addEventListener('click',e=>{
    if(!peek.hidden&&!peek.contains(e.target)&&e.target.isConnected)closePeek();
  });
  render();
})();