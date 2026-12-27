const invoices = [
  ['INV3677',1106,1339,6835,1764,127,'Q3798'],
  ['INV7655',2336,1425,6127,1585,105,'Q7776'],
  ['INV453',262,921,3604,1006,103,'Q574']
];
const desk = document.querySelector('#panes');
const options = document.querySelector('#choices');
const promptText = document.querySelector('#ask');
function pane(title, tag, content) {
  return `<div class="pane"><div class="tabline"><strong>${title}</strong><span>${tag}</span></div>${content}</div>`;
}
function result(value, text) {
  return pane('Review notes','Finding',`<div class="finding"><b>${value}</b>${text}</div>`);
}
function ledger(newer, selected) {
  const rows = invoices.map(([id,a,b,c,d],i) =>
    `<tr class="${i===selected?'current':''}"><td>${newer?c:a}</td><td>${id}</td><td>$${(newer?d:b).toLocaleString('en-US')}</td></tr>`).join('');
  return pane(newer?'new.csv':'old.csv',newer?'8,001 records':'8,000 records',
    `<table><caption>Matched increases</caption><thead><tr><th>Row</th><th>Invoice</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table>`);
}
function chart(name, label, issue) {
  return pane(name+'.png',label,`<div class="plot"><img width="660" height="320" src="examples/${name}.png" alt="North reservoir, ${name==='release'?'84.6 L':'84.6 kL'}, ${name==='approved'?'with':'without'} Friday marker">${issue?'<i class="'+issue+'"></i>':''}</div>`);
}
const tones = [[9,24,500],[40,61,750],[90,102,1000]];
function recording(name, selected) {
  const trial = name==='trial';
  const regions = tones.map(([start,end,hz],i)=>{
    if(trial && i===1){start=47;end=68;hz=1250;}
    return `<span class="${i===selected?'current':''}" style="left:${start/1.2}%;width:${(end-start)/1.2}%"><b>${hz} Hz</b></span>`;
  }).join('');
  return pane(name+'.wav','15.36 s',`<div class="track">${regions}</div><audio controls preload="none" aria-label="Play ${name}" src="examples/${name}.wav"></audio>`);
}
const cases = [
  {
    choices:invoices.map(row=>row[0]),
    ask:'Match the exports by invoice ID. Which amount increased the most? Find its clause in the terms and calculate how far it went over the cap.',
    render(i) {
      const [id,,,row,amount,cap,clause]=invoices[i];
      const delta=amount-invoices[i][2];
      return ledger(false,i)+ledger(true,i)+
        pane('terms.docx','8,000 clauses',`<blockquote>${id} adjustment cap <mark>${cap} USD</mark> under clause ${clause}.</blockquote>`)+
        result(`$${Math.abs(delta-cap)} ${delta>cap?'over':'under'} the cap`,`Row ${row} in the new export increased by $${delta}. Clause ${clause} allows $${cap}.`);
    }
  },
  {
    choices:['Friday marker','Volume unit'],
    ask:'What did the dashboard fix restore? Show me where the hotfix still differs from the approved chart.',
    render(i) {
      const issue=i?'unit':'marker';
      return chart('approved','Reference',issue)+chart('release','Before fix',issue)+chart('hotfix','After fix',issue)+
        (i?result('884 pixels restored','The release changed kL to L. The hotfix brought back the correct unit, but the Friday marker is still missing.'):
          result('385 pixels still differ','The orange Friday marker disappeared in the release. Compare the hotfix with the approved chart to see where it belongs.'));
    }
  },
  {
    choices:['Middle tone','First tone','Last tone'],
    ask:'Which cue moved, and by how much? Show the timestamps in both recordings.',
    render(i) {
      const n=[1,0,2][i], [start,end,hz]=tones[n];
      const before=(start*.128).toFixed(3),after=n===1?'6.016':before;
      return recording('control',n)+recording('trial',n)+
        pane('Cue comparison','8 kHz · mono',`<blockquote>${before} s &nbsp; → &nbsp; <mark>${after} s</mark><br>${hz} Hz &nbsp; → &nbsp; ${n===1?1250:hz} Hz</blockquote>`)+
        result(n===1?'896 ms late':'On time',`The ${['first','middle','last'][n]} tone ${n===1?'rose by 500 Hz':'kept the same pitch'}. It lasts ${((end-start)*.128).toFixed(3)} seconds in both recordings.`);
    }
  }
];
function choose(group,index) {
  [...group.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
}
const tabs = document.querySelector('#jobs');
function showCase(index) {
  choose(tabs,index);
  const job=cases[index];
  promptText.textContent=job.ask;
  const methods=[
    '',
    'In Dashboard, compare approved.png, release.png and hotfix.png. Check the unit and Friday marker. We ran objects.visualdiff on all three pairs at threshold 12.',
    'In Audio, play control.wav and trial.wav separately at low volume. Listen for the middle tone. We compared objects.analyze tone regions using mono 8 kHz recordings and 1,024-sample windows.'
  ];
  options.replaceChildren();
  job.choices.forEach((choice,i)=>{
    const button=document.createElement('button');
    button.textContent=choice;
    button.onclick=()=>{
      choose(options,i);
      desk.innerHTML=job.render(i);
      const [id,oldRow,,newRow]=invoices[i];
      document.querySelector('#method').textContent=index===0
        ? `In Invoices, find ${id} in old.csv at row ${oldRow} and new.csv at row ${newRow}, counting the header. Check its cap in terms.docx. We matched the invoice column with objects.reconcile and used objects.search for the clause.`
        : methods[index];
    };
    options.append(button);
  });
  options.firstElementChild.click();
}
[...tabs.children].forEach((button,i)=>button.onclick=()=>showCase(i));
const initialCase = new URLSearchParams(location.search).get('example');
showCase(initialCase==='audio'?2:initialCase==='chart'?1:0);

document.querySelector('#check-dashboard').addEventListener('click',()=>showCase(1));
