const buttons = document.querySelectorAll('.switch button');
for (const button of buttons) {
  button.addEventListener('click', () => {
    for (const choice of buttons) {
      choice.setAttribute('aria-pressed', String(choice === button));
      document.getElementById(choice.getAttribute('aria-controls')).hidden = choice !== button;
    }
  });
}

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

// Keep the footage tab still until the visitor explicitly starts the preview.
const motion = document.querySelector('#preview-motion');
const movie = document.querySelector('#together img');
const frame = document.createElement('canvas');
frame.setAttribute('role','img');
frame.setAttribute('aria-label',movie.alt);
movie.after(frame);
function setPaused(paused) {
  if (paused) {
    frame.width=movie.naturalWidth;
    frame.height=movie.naturalHeight;
    frame.getContext('2d').drawImage(movie,0,0);
  }
  movie.hidden=paused;
  frame.hidden=!paused;
  motion.textContent=paused?'Play preview':'Pause preview';
  motion.hidden=false;
}
function preparePreview() {
  if(movie.naturalWidth) setPaused(true);
}
if(movie.complete) preparePreview();
else movie.addEventListener('load',preparePreview,{once:true});
motion.addEventListener('click',()=>setPaused(frame.hidden));
