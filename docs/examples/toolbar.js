// added to the course copy of every example: back to the lesson, help, restart
(function(){
  const me=document.currentScript.dataset, from=new URLSearchParams(location.search).get('from'), top_=window.self===window.top;
  const bar=document.createElement('div');bar.id='coursebar';
  bar.style.cssText='position:fixed;left:6px;top:6px;z-index:1000;display:flex;gap:6px;font:14px system-ui,sans-serif';
  const button=(text,f)=>{const b=document.createElement('button');b.type='button';b.textContent=text;
    b.style.cssText='flex:none;width:auto;min-width:0;margin:0;padding:6px 10px;border:1px solid #667;border-radius:14px;background:rgba(20,24,30,.82);color:#fff;font:inherit';b.onclick=f;bar.append(b);return b;};
  if(top_)button('← Lesson',()=>{location.href=from&&/^[1-7]$/.test(from)?`../module-${from}.html`:'../index.html';});
  const panel=document.createElement('div');panel.id='coursehelp';panel.hidden=true;
  panel.style.cssText='position:fixed;inset:0;z-index:999;overflow:auto;padding:56px 18px 18px;background:rgba(16,19,24,.97);color:#eef0f3;font:16px/1.5 system-ui,sans-serif';
  for(const [h,t] of [['Goal',me.goal],['Controls',me.controls],['Course buttons','Help shows or hides this text. Restart reloads the example. Lesson returns to the lesson (full screen only).']]){
    const a=document.createElement('h2');a.textContent=h;a.style.fontSize='17px';const p=document.createElement('p');p.textContent=t;panel.append(a,p);}
  button('Help',()=>{panel.hidden=!panel.hidden;});
  button('Restart',()=>location.reload());
  document.body.append(panel,bar);
})();
