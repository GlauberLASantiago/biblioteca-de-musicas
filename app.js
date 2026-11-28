const el = id => document.getElementById(id);
const audio = el('audio');
const selected = new Set();
let current = null;
const url = t => 'https://glauberlasantiago.github.io/biblioteca-de-musicas/' + t.path.split('/').map(encodeURIComponent).join('/');
function node(tag, text, cls) {
  const n = document.createElement(tag);
  n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function makePrompt() {
  const entries = [...selected].map((i,k) => (k+1)+'. '+tracks[i].group+' · '+tracks[i].title+' — '+url(tracks[i]));
  return ['Use os seguintes arquivos de áudio no projeto. Preserve os links diretos e os nomes das faixas.',...entries,el('instruction').value.trim()].filter(Boolean).join('\n\n');
}
function update() {
  el('chosen').textContent = selected.size+' faixa(s) selecionada(s)';
  el('picks').replaceChildren(...[...selected].map(i=>node('li',tracks[i].group+' · '+tracks[i].title)));
  el('generate').disabled = !selected.size;
  if (!selected.size) el('result').hidden=true;
  el('prompt').value = selected.size ? makePrompt() : '';
  el('status').textContent='';
}
function display() {
  const q=el('search').value.trim().toLocaleLowerCase();
  const rows=[];
  tracks.forEach((t,i)=>{
    if ((el('group').value && t.group!==el('group').value) || !(t.title+' '+t.group).toLocaleLowerCase().includes(q)) return;
    const row=node('div','','row'+(i===current?' active':''));
    const play=node('button',current===i && !audio.paused?'Ⅱ':'▶','play');
    play.setAttribute('aria-label',(current===i && !audio.paused?'Pausar ':'Ouvir ')+t.title);
    play.onclick=async()=>{
      if(current===i && !audio.paused){audio.pause();return;}
      if(current!==i){current=i;audio.src=t.path.split('/').map(encodeURIComponent).join('/');el('now').textContent=t.group+' · '+t.title;}
      try { await audio.play(); el('feedback').textContent=''; } catch {el('feedback').textContent='O áudio não abriu. Confira a conexão e tente novamente.';}
    };
    const pick=node('label','','pick'), check=document.createElement('input'), title=node('span',t.title);
    check.type='checkbox';check.checked=selected.has(i);
    check.onchange=()=>{if(check.checked)selected.add(i);else selected.delete(i);update();};
    title.append(node('span',t.group,'sub'));pick.append(check,title);
    row.append(play,pick,node('span',Math.floor(t.duration/60)+':'+String(t.duration%60).padStart(2,'0'),'time'));rows.push(row);
  });
  el('list').replaceChildren(...rows);el('count').textContent=rows.length+' de '+tracks.length+' faixas';
}
el('search').oninput=display;el('group').onchange=display;
audio.onplay=display;audio.onpause=display;audio.onended=display;
el('generate').onclick=()=>{update();el('result').hidden=false;el('prompt').focus();};
el('instruction').oninput=update;
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(makePrompt());el('status').textContent='Prompt copiado.';}catch{el('prompt').select();el('status').textContent='Seleção pronta para copiar.';}};
el('share').hidden=!navigator.share;
el('share').onclick=async()=>{try{await navigator.share({text:makePrompt()});}catch(e){if(e.name!=='AbortError')el('status').textContent='Use Copiar prompt.';}};
display();
