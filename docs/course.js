'use strict';
const KEY='robotcourse2';
function scoreQuiz(answers){return answers.filter(Boolean).length;}                 // answers: true for each correct reply
function countDone(progress,ids){return ids.filter(id=>progress[id]).length;}
function checkProject(orders,missed){                                               // pass: 5 orders or more, 3 missed or fewer
  if(![orders,missed].every(v=>Number.isInteger(v)&&v>=0))return 'invalid';
  return orders>=5&&missed<=3?'pass':'retry';
}
if(typeof module!=='undefined')module.exports={scoreQuiz,countDone,checkProject};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch{return{};}};
const save=p=>{try{localStorage.setItem(KEY,JSON.stringify(p));}catch{}};
const $=id=>document.getElementById(id);
function keep(el,key){const p=load();el.value=p[key]??'';el.oninput=()=>{const p=load();p[key]=el.value;save(p);};}
function menu(){
  const p=load(), cards=[...document.querySelectorAll('[data-m]')];
  cards.forEach(e=>{if(p[e.dataset.m])e.querySelector('.done').textContent='✓ Done';});
  $('progress').textContent=`${countDone(p,cards.map(e=>e.dataset.m))} of ${cards.length} parts done`;
  $('reset').onclick=()=>{if(confirm('Delete your progress and notes?')){save({});location.reload();}};
}
function doneButton(id){
  const b=$('done'), paint=()=>{const d=load()[id];b.textContent=d?'✓ Done (tap to undo)':'Mark as done';b.classList.toggle('on',!!d);};
  b.onclick=()=>{const p=load();p[id]=!p[id];save(p);paint();};paint();
}
function lesson(id,quiz){
  const box=$('quiz'), answers=[];
  quiz.forEach(([q,opts,why])=>{const d=document.createElement('div');d.className='q';const h=document.createElement('p');h.textContent=q;d.append(h);
    const note=document.createElement('p');note.className='why';note.hidden=true;
    opts.map((t,i)=>[t,i===0,Math.random()]).sort((a,b)=>a[2]-b[2]).forEach(([t,ok])=>{const b=document.createElement('button');b.textContent=t;b.dataset.ok=ok?1:0;
      b.onclick=()=>{if(d.dataset.a)return;d.dataset.a=1;answers.push(ok);b.classList.add(ok?'right':'wrong');d.querySelector('[data-ok="1"]').classList.add('right');
        note.textContent=(ok?'Correct. ':'Not correct. ')+why;note.hidden=false;
        if(answers.length===quiz.length)$('result').textContent=`Score: ${scoreQuiz(answers)} of ${quiz.length}`;};d.append(b);});
    d.append(note);box.append(d);});
  const frame=$('sim'), full=$('full'), picks=[...document.querySelectorAll('[data-ex]')];
  picks.forEach(b=>b.onclick=()=>{picks.forEach(x=>x.classList.toggle('on',x===b));frame.hidden=full.hidden=false;
    frame.src=`examples/stage_${b.dataset.ex}.html`;full.href=`examples/stage_${b.dataset.ex}.html?from=${id}`;});
  document.querySelectorAll('textarea[data-key]').forEach(t=>keep(t,t.dataset.key));
  doneButton(id);
}
function project(){
  document.querySelectorAll('[data-key]').forEach(t=>keep(t,t.dataset.key));
  $('check').onclick=()=>{const v=id=>$(id).value===''?NaN:Number($(id).value), r=checkProject(v('orders'),v('missed'));
    $('verdict').textContent={pass:'Passed.',retry:'Not yet. You need at least 5 orders and at most 3 needed pieces missed.',invalid:'Enter two whole numbers.'}[r];};
  doneButton('project');
}
