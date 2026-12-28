'use strict';
const KEY='robotcourse2';
function scoreQuiz(answers){return answers.filter(Boolean).length;}                 // answers: true for each correct reply
function countDone(progress,ids){return ids.filter(id=>progress[id]).length;}
function nextPart(progress,ids){return ids.find(id=>!progress[id])??null;}   // first part not done
function checkProject(orders,missed){                                               // pass: 5 orders or more, 3 missed or fewer
  if(![orders,missed].every(v=>Number.isInteger(v)&&v>=0))return 'invalid';
  return orders>=5&&missed<=3?'pass':'retry';
}
// a run is valid only if every piece was fed with the belt at 16 cm/s
function runValid(wasValid,belt,fed){return fed===0?true:wasValid&&belt===16;}
function playerTarget(search,known){                  // only known examples and lessons can be opened
  const q=new URLSearchParams(search), ex=q.get('ex'), from=q.get('from');
  return {ex:known.includes(ex)?ex:null,back:/^[1-7]$/.test(from||'')?`module-${from}.html`:'index.html'};
}
// libraries of the simulations, fetched in the background so that examples open sooner
const CDN='https://cdn.jsdelivr.net/npm/';
const LIBS=[                                        // [file, request mode the examples use]
  ['mujoco-js@0.0.7/dist/mujoco_wasm.js','cors'],['three@0.160.0/build/three.module.js','cors'],
  ['@techstark/opencv-js@4.10.0-release.1/dist/opencv.js','no-cors'],['@tensorflow/tfjs@4.22.0/dist/tf.min.js','no-cors']];
function prefetch(){
  const run=()=>LIBS.forEach(([f,mode])=>fetch(CDN+f,{mode,priority:'low'}).then(r=>r.blob()).catch(()=>{}));   // a failure is harmless: the example downloads it itself
  if(document.readyState==='complete')run();else addEventListener('load',run,{once:true});
}
if(typeof module!=='undefined')module.exports={LIBS,CDN,scoreQuiz,countDone,nextPart,checkProject,runValid,playerTarget};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch{return{};}};
const save=p=>{try{localStorage.setItem(KEY,JSON.stringify(p));}catch{}};
const $=id=>document.getElementById(id);
function keep(el,key){const p=load();el.value=p[key]??'';el.oninput=()=>{const p=load();p[key]=el.value;save(p);};}
function menu(){
  prefetch();
  const p=load(), cards=[...document.querySelectorAll('[data-m]')], ids=cards.map(e=>e.dataset.m), done=countDone(p,ids), next=nextPart(p,ids);
  cards.forEach(e=>{if(p[e.dataset.m])e.querySelector('.done').textContent='✓ Done';e.classList.toggle('next',e.dataset.m===next&&done>0);});
  $('progress').textContent=`${done} of ${ids.length} parts done`;$('bar').setAttribute('aria-valuenow',done);$('bar').firstChild.style.width=`${100*done/ids.length}%`;
  const start=$('start');
  if(done&&next){start.href=cards[ids.indexOf(next)].getAttribute('href');start.textContent='Continue';}
  else if(!next){start.href='project.html';start.textContent='Course complete: open the project';}
  $('reset').onclick=()=>{if(confirm('Delete your progress and notes?')){save({});location.reload();}};
}
function doneButton(id){
  const b=$('done'), paint=()=>{const d=load()[id];b.textContent=d?'✓ Done (tap to undo)':'Mark as done';b.classList.toggle('on',!!d);};
  b.onclick=()=>{const p=load();p[id]=!p[id];save(p);paint();};paint();
}
function lesson(id,quiz){
  prefetch();
  const box=$('quiz'), answers=[];
  quiz.forEach(([q,opts,why])=>{const d=document.createElement('div');d.className='q';const h=document.createElement('p');h.textContent=q;d.append(h);
    const note=document.createElement('p');note.className='why';note.hidden=true;
    opts.map((t,i)=>[t,i===0,Math.random()]).sort((a,b)=>a[2]-b[2]).forEach(([t,ok])=>{const b=document.createElement('button');b.textContent=t;b.dataset.ok=ok?1:0;
      b.onclick=()=>{if(d.dataset.a)return;d.dataset.a=1;answers.push(ok);b.classList.add(ok?'right':'wrong');d.querySelector('[data-ok="1"]').classList.add('right');
        note.textContent=(ok?'Correct. ':'Not correct. ')+why;note.hidden=false;
        if(answers.length===quiz.length)$('result').textContent=`Score: ${scoreQuiz(answers)} of ${quiz.length}`;};d.append(b);});
    d.append(note);box.append(d);});
  const frame=$('sim'), full=$('full'), picks=[...document.querySelectorAll('[data-ex]')];
  let current=null;
  picks.forEach(b=>b.onclick=()=>{picks.forEach(x=>x.classList.toggle('on',x===b));current=b.dataset.ex;frame.hidden=$('tools').hidden=false;$('helptext').hidden=true;
    frame.src=`examples/stage_${current}.html`;full.href=`play.html?ex=${current}&from=${id}`;});
  if($('help'))buttons(()=>current);
  document.querySelectorAll('textarea[data-key]').forEach(t=>keep(t,t.dataset.key));
  doneButton(id);
}
function buttons(current){                            // Help and Restart sit outside the simulation, so they cover nothing
  $('help').onclick=()=>{const box=$('helptext'), h=HELP[current()];if(!h)return;box.textContent='';
    for(const [title,text] of [['Goal',h[0]],['Controls',h[1]]]){const p=document.createElement('p'), b=document.createElement('b');b.textContent=title+': ';p.append(b,text);box.append(p);}
    box.hidden=!box.hidden;};
  $('restart').onclick=()=>{$('sim').src=$('sim').getAttribute('src');};
}
function player(){
  const t=playerTarget(location.search,Object.keys(HELP));$('back').href=t.back;
  if(!t.ex){$('helptext').hidden=false;$('helptext').textContent='Unknown example. Open one from a lesson.';return;}
  document.title='Example '+t.ex;$('sim').src=`examples/stage_${t.ex}.html`;buttons(()=>t.ex);
}
function project(){
  document.querySelectorAll('[data-key]').forEach(t=>keep(t,t.dataset.key));
  const read=()=>{try{const w=$('sim').contentWindow, c=w.sim.count();return {c,belt:Number(w.document.getElementById('belt').value)};}catch{return null;}};
  let valid=false;
  setInterval(()=>{const r=read();if(r)valid=runValid(valid,r.belt,r.c.made);},500);
  $('restart').onclick=()=>{valid=false;$('sim').src=$('sim').getAttribute('src');$('verdict').textContent='';};
  $('check').onclick=()=>{const r=read(), say=t=>{$('verdict').textContent=t;};
    if(!r)return say('Cannot read the simulation yet. Wait for it to load, and open the course through a web server.');
    if(!runValid(valid,r.belt,r.c.made)||!r.c.made)return say('This run does not count. Tap Start from scratch, calibrate, set 16 cm/s, then tap Start.');
    const passed=checkProject(r.c.orders,r.c.missed)==='pass';
    say(`${passed?'Passed':'Not yet'}: Orders: ${r.c.orders}. Needed pieces missed: ${r.c.missed}. Goal: at least 5 orders, at most 3 missed.`);};
  doneButton('project');
}
