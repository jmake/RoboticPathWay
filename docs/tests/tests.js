// Unit tests. The same list runs in Node and in the browser. `read(path)` returns a file of the course as text.
(function(root){
function extract(src,re){                              // cut one function or one-line constant out of an example page
  const m=re.exec(src);if(!m)throw new Error('not found: '+re);
  if(!/^function/.test(m[0]))return src.slice(m.index,src.indexOf('\n',m.index));
  let depth=0;for(let i=src.indexOf('{',m.index+m[0].length-1);i<src.length;i++){if(src[i]==='{')depth++;else if(src[i]==='}'&&!--depth)return src.slice(m.index,i+1);}
  throw new Error('unbalanced: '+re);
}
const ok=(v,msg='condition is false')=>{if(!v)throw new Error(msg);};
const near=(a,b,tol=1e-9)=>ok(Math.abs(a-b)<=tol,`${a} is not ${b} (±${tol})`);
async function suite(read){
  const course=await read('course.js'), s19=await read('examples/stage_19.html'), s20=await read('examples/stage_20.html');
  const lib=new Function('module',course.split('const load=')[0]+';return {LIBS,CDN,scoreQuiz,countDone,nextPart,checkProject,runValid,playerTarget};')(undefined);
  const robot=new Function([/const PI=Math\.PI,/,/const SB=/,/const ARMS=/,/function ik\(/,/const elbow=/].map(r=>extract(s19,r)).join('\n')+';return {PI,clamp,wrap,ik,elbow,ARMS,LL,LU,RP};')();
  const und=new Function(extract(s20,/function undistort\(/)+';return undistort;')();
  const geo=new Function([/const PI=Math\.PI,/,/const PR=/,/function inShape\(/,/function clip\(/,/function hullOf\(/].map(r=>extract(s20,r)).join('\n')+';return {inShape,clip,hullOf};')();
  const grip=new Function([/const PI=Math\.PI,/,/const GX=/,/const cellH=/,/const HALFW=/,/function grasps\(/].map(r=>extract(s20,r)).join('\n')+';return {grasps,GX,GY,CELL,GW,GH};')();
  const view=(...discs)=>{const h=new Float32Array(grip.GW*grip.GH);for(const [x,y,r,top] of discs)for(let j=0;j<grip.GH;j++)for(let i=0;i<grip.GW;i++)if(Math.hypot(grip.GX+(i+.5)*grip.CELL-x,grip.GY+(j+.5)*grip.CELL-y)<r)h[j*grip.GW+i]=Math.max(h[j*grip.GW+i],top);return {h};};
  const quizzes=[];for(let i=1;i<=7;i++){const m=/lesson\(\d,(\[.*\])\)<\/script>/.exec(await read(`module-${i}.html`));quizzes.push(...JSON.parse(m[1]));}
  const piece={shape:'circle',x:-.4,y:0,h:.02,angle:0};
  return [
    ['quiz score counts correct answers',()=>near(lib.scoreQuiz([true,false,true]),2)],
    ['progress counts only finished parts',()=>near(lib.countDone({1:true,2:false,project:true},['1','2','project']),2)],
    ['continue button: goes to the first part not done',()=>{ok(lib.nextPart({intro:true,2:true},['intro','1','2'])==='1');ok(lib.nextPart({1:true},['1'])===null);}],
    ['project: pass at the limit',()=>ok(lib.checkProject(5,3)==='pass')],
    ['project: too few orders or too many misses',()=>ok(lib.checkProject(4,0)==='retry'&&lib.checkProject(9,4)==='retry')],
    ['project: rejects bad input',()=>ok(['invalid','invalid','invalid'].join()===[lib.checkProject(NaN,1),lib.checkProject(-1,0),lib.checkProject(5.5,0)].join())],
    ['project: a run counts only if the belt stayed at 16 cm/s',()=>{ok(lib.runValid(false,8,0));ok(lib.runValid(true,16,9));ok(!lib.runValid(true,8,9));ok(!lib.runValid(false,16,9));}],
    ['player: opens only known examples and lessons',()=>{const a=lib.playerTarget('?ex=19&from=7',['19']), b=lib.playerTarget('?ex=../x&from=99',['19']);ok(a.ex==='19'&&a.back==='module-7.html');ok(b.ex===null&&b.back==='index.html');}],
    ['quizzes: 5 per module, each with an explanation',()=>{near(quizzes.length,35);ok(quizzes.every(([q,o,why])=>q&&o.length===3&&new Set(o).size===3&&why));}],
    ['quizzes: answer length does not give the answer away',()=>{const n=quizzes.filter(([,o])=>o[0].length>Math.max(o[1].length,o[2].length)).length, m=quizzes.filter(([,o])=>o[0].length<Math.min(o[1].length,o[2].length)).length;ok(n<=14&&m<=14,`longest ${n}, shortest ${m}`);}],
    ['background download: the same files and request modes as the examples',()=>{for(const [f,mode] of lib.LIBS){const url=lib.CDN+f;
      ok(s20.includes(mode==='cors'?`import('${url}')`:`<script src="${url}"></script>`),f);}near(lib.LIBS.length,4);}],
    ['clamp keeps a value inside its limits',()=>{near(robot.clamp(5,0,1),1);near(robot.clamp(-5,0,1),0);}],
    ['wrap returns the shortest angle',()=>near(robot.wrap(1.5*Math.PI),-.5*Math.PI)],
    ['delta inverse kinematics: every forearm has the right length',()=>{for(const [x,y,z] of [[0,0,.2],[.08,.05,.15],[-.1,-.03,.12]]){const q=robot.ik(x,y,z);ok(q,'no solution');
      robot.ARMS.forEach((a,i)=>{const E=robot.elbow(i,q[i]);near(Math.hypot(x+robot.RP*a.u[0]-E[0],y+robot.RP*a.u[1]-E[1],z-E[2]),robot.LL,1e-6);});}}],
    ['delta inverse kinematics: symmetric at the center',()=>{const q=robot.ik(0,0,.2);near(q[0],q[1]);near(q[1],q[2]);}],
    ['delta inverse kinematics: unreachable point gives no answer',()=>ok(!robot.ik(2,2,.2))],
    ['undistort reverses the lens model',()=>{const [x,y]=[.3,-.2], k=.11, f=1+k*(x*x+y*y), [a,b]=und(x*f,y*f,k);near(a,x,1e-6);near(b,y,1e-6);}],
    ['shapes: the center is inside, a far point is outside',()=>{for(const s of ['circle','square','triangle']){ok(geo.inShape(s,0,0,0));ok(!geo.inShape(s,0,.05,0));}}],
    ['polygon clipping gives the common area',()=>{const sq=(x)=>[[x,0],[x+2,0],[x+2,2],[x,2]], r=geo.clip(sq(0),sq(1)), xs=r.map(p=>p[0]);near(Math.min(...xs),1);near(Math.max(...xs),2);}],
    ['convex hull drops inner points',()=>near(geo.hullOf([[0,0],[2,0],[2,2],[0,2],[1,1]]).length,4)],
    ['grasp: a lone piece can be grasped from every direction',()=>near(grip.grasps(view([-.4,0,.022,.02]),piece).length,12)],
    ['grasp: a neighbor removes some directions',()=>{const n=grip.grasps(view([-.4,0,.022,.02],[-.352,0,.022,.02]),piece).length;ok(n>0&&n<12,`${n} directions`);}],
    ['grasp: a covered piece is not grasped',()=>near(grip.grasps(view([-.4,0,.022,.02],[-.4,0,.015,.04]),piece).length,0)],
  ].map(([name,run])=>({name,run}));
}
if(typeof module!=='undefined')module.exports=suite;else root.suite=suite;
})(this);
