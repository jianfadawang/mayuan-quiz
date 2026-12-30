'use strict';
const $=s=>document.querySelector(s),app=$('#app'),modal=$('dialog')
const Q=Object.fromEntries(BANK.map(q=>[q.id,q])), all=Object.keys(Q)
const key='mayuan.run.v1', names={s:'单选题',m:'多选题',j:'判断题',p:'时政题',all:'综合练习',wrong:'错题重练',star:'收藏练习',exam:'模拟测试'}
const nav={home:'学习首页',wrong:'错题本',star:'我的收藏',history:'学习记录'}
const pool=k=>all.filter(id=>id[0]===k||k==='all')
const fresh=()=>({version:1,goal:20,logs:[],stars:[],tests:[],runs:{},sound:true,motion:true})
let db=fresh(), filter='all',search='',backup,toastTimer,blocked=false,ctx
const label=id=>names[id[0]]+' '+id.slice(1)
const today=(t=Date.now())=>new Date(t).toLocaleDateString('sv-SE')
const date=t=>new Date(t).toLocaleString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
const fmt=(q,a)=>!a?'未作答':q.type==='j'?q.o[a==='A'?0:1]:a.split('').join('、')
const percent=(a,b)=>b?Math.round(a*100/b)+'%':'—'
const normalize=a=>[...new Set(a)].sort().join('')
function validate(d){
 const legal=(id,a)=>all.includes(id)&&typeof a==='string'&&normalize(a)===a&&(Q[id].type==='m'||a.length<=1)&&(Q[id].type==='j'?/^[AB]*$/:/^[A-D]*$/).test(a)
 const validTime=t=>Number.isSafeInteger(t)&&t>0&&t<9e15
 if(!Array.isArray(d.tests)||!d.runs||Object.getPrototypeOf(d.runs)!==Object.prototype||d.version!==1||![10,20,30,50,100].includes(d.goal)||!Array.isArray(d.stars)||!d.stars.every(id=>all.includes(id))||!Array.isArray(d.logs)||!d.logs.every(([id,a,t,m])=>legal(id,a)&&validTime(t)&&Object.hasOwn(names,m)))throw Error()
 function check(r,k,done=false){
  if(typeof k!=='string'||!Object.hasOwn(names,k)||!Array.isArray(r.ids)||r.ids.length===0||new Set(r.ids).size!==r.ids.length||!r.ids.every(id=>all.includes(id))||!Number.isInteger(r.i)||!r.ids[r.i]||!validTime(r.start)||!Array.isArray(r.lock)||!r.ans||Object.getPrototypeOf(r.ans)!==Object.prototype||!Object.entries(r.ans).every(([id,a])=>r.ids.includes(id)&&legal(id,a))||!r.lock.every(id=>r.ids.includes(id)&&r.ans[id]))throw Error()
  if(k==='exam'&&(r.ids.length!==50||!['j','s','m'].every((t,i)=>r.ids.filter(id=>Q[id].type===t).length===[10,20,20][i])))throw Error()
  if(done&&(!validTime(r.end)||r.score!==score(r)))throw Error()
 }
 Object.entries(d.runs).forEach(([k,r])=>check(r,k))
 d.tests.forEach(r=>check(r,'exam',true))
 return d
}
function warning(msg){$('#warning').textContent=msg}
try{const raw=localStorage.getItem(key);if(raw) db=validate(JSON.parse(raw))}
catch{blocked=true;warning('无法读取原进度，已暂停写入。请检查浏览器存储权限，或从备份恢复。')}
function save(){
 if(blocked)return
 try{localStorage.setItem(key,JSON.stringify(db));warning('')}
 catch{warning('未能保存，请在设置里导出备份，并检查浏览器存储空间。')}
}
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){try{db=validate(JSON.parse(e.newValue));modal.close();render()}catch{}}})
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1900)}
function beep(right){
 if(!db.sound)return
 try{ctx??=new AudioContext();ctx.resume()
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 o.frequency.setValueAtTime(right?540:250,t);o.frequency.exponentialRampToValueAtTime(right?890:165,t+.12)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.065,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.22)
 o.connect(g).connect(ctx.destination);o.start();o.stop(t+.23)}catch{}
}
function stats(){
 let last={},days={},right=0
 for(const [id,a,t] of db.logs){last[id]=a;right+=Number(Q[id].a===a);if(!a)continue;const d=today(t);days[d]=(days[d]||0)+1}
 const d=new Date();let streak=0
 if(!days[today()])d.setDate(d.getDate()-1)
 while(days[today(d)]){streak++;d.setDate(d.getDate()-1)}
 return {last,days,right,streak,wrong:Object.keys(last).filter(id=>last[id]!==Q[id].a).reverse(),count:days[today()]||0}
}
const button=(action,text,cl='btn',extra='')=>`<button class="${cl}" data-act="${action}" ${extra}>${text}</button>`
const ib=(act,n,title,cl='ic',w=22)=>button(act,icon(n,w),cl,`title="${title}" aria-label="${title}"`)
const bar=(a,b)=>`<div class="bar"><i style="--p:${Math.min(100,a*100/b)}%"></i></div>`
const pair=(left,right,cl='')=>`<div class="pair ${cl}">${left}${right}</div>`
const heading=(a,b='')=>pair('<h2>'+a+'</h2>',b,'heading')
const back=(url='home')=>ib('go:'+url,'back','返回')
function popup(title,body){
 modal.innerHTML=pair(`<h2 id="modal-title">${title}</h2>`,ib('close','x','关闭'))+body
 modal.showModal();modal.scrollTop=0
}
function go(path){modal.close();if(location.hash==='#'+path)render();else location.hash=path}
const route=()=>location.hash.slice(1).split('/')
const groups=['s','m','j','p']
function header(tab,st){
 $('header').innerHTML=`<div class="wrap head">
 <a class="brand" href="#home"><img src="pony.svg" alt="">马原快跑</a>
 <nav>${Object.keys(nav).map(n=>`<a href="#${n}" ${tab===n?'aria-current="page"':''}>${icon(n)}${nav[n]}</a>`).join('')}</nav>
 <div class="tools">${button('streak',flame+'<b>'+st.streak+' 天</b>','streak','aria-label="连续学习 '+st.streak+' 天"')}<i></i>${ib('settings','gear','学习设置','ic',24)}</div></div>`
}
function home(st){
 const done=Object.values(st.last).filter(Boolean).length
 const ongoing=Object.keys(db.runs).filter(k=>groups.includes(k)||k==='all').sort((a,b)=>(db.runs[b].updated||db.runs[b].start)-(db.runs[a].updated||db.runs[a].start))[0]
 return `<section class="hero">
 ${runner}
 <div class="heroText">
 <h1>今天也要<span>马力全开</span>！</h1>
 ${button('goal',pair('<b>'+icon('target',20)+'今日目标</b>','<strong>'+st.count+' <small>/ '+db.goal+' 题</small>'+icon('edit',15)+'</strong>')+bar(st.count,db.goal),'goal','aria-label="调整今日目标"')}
 <div class="actions">${button(ongoing?'resume:'+ongoing:'setup:all',icon('play',19,'currentColor')+(ongoing?'继续刷题':'开始刷题'),'btn primary')}${button('exam',icon('exam',21)+(db.runs.exam?'继续测试':'模拟测试'))}</div>
 </div></section>
 ${heading(icon('bolt',26,'#ffbe25')+'专项练习',button('go:bank','全部题库 '+icon('next',16),'quiet'))}
 <div class="categories">${groups.map(k=>{
 const list=pool(k),n=list.filter(id=>st.last[id]).length
 return button('setup:'+k,`<div class="tileTop">${art(k)}<div><h3>${names[k]}</h3><small>共 ${list.length} 题</small></div></div>${bar(n,list.length)}${pair('<span>已练 '+n+' 题</span>','<b>'+percent(n,list.length)+'</b>')}`,'tile '+k)
 }).join('')}</div>
 ${heading(icon('chart',25)+'学习概览',button('go:history','查看记录 '+icon('next',16),'quiet'))}
 <div class="overview panel">${[['book','已练题目',done,' / '+all.length,'bank'],['target','答题正确率',percent(st.right,db.logs.length),'','history'],['wrong','待巩固',st.wrong.length,' 题','wrong'],['exam','最高分',db.tests.length?Math.max(...db.tests.map(r=>r.score)):'—',' / 100','history']].map(([n,title,val,unit,path])=>button('go:'+path,icon(n,27)+'<div><small>'+title+'</small><strong>'+val+'<small>'+unit+'</small></strong></div>','metric')).join('')}</div>
 <footer>马克思主义基本原理 · 期末练习题库</footer>`
}
function settings(){
 popup('学习设置',`<div class="rows">${pair('每日目标',button('goal',db.goal+' 题 '+icon('next',16),'quiet'))}${['sound','motion'].map((k,i)=>pair(i?'界面动画':'答题音效',button('toggle:'+k,'','switch','role="switch" aria-label="'+(i?'界面动画':'答题音效')+'" aria-checked="'+!!db[k]+'"'))).join('')}</div>
 <h3>学习记录备份</h3><p>进度保存在当前浏览器。换设备或清除网站数据前，请先导出备份。</p><div class="actions">${button('export',icon('save')+'导出记录')}${button('import',icon('upload')+'导入记录')}</div>`)
}
function goal(){
 popup('每日刷题目标','<p>练习、错题重练和已交卷的测试都计入当天进度。</p><div class="chips">'+[10,20,30,50,100].map(n=>button('setgoal:'+n,n+' 题','chip '+(db.goal===n?'active':''))).join('')+'</div>')
}
function shuffle(arr){
 const a=[...arr]
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function setup(k){
 const r=db.runs[k], list=pool(k),st=stats(),left=list.filter(id=>!(st.last[id]))
 popup(k==='all'?'刷题模式':names[k]+'练习',`<p>共 ${list.length} 题 · 提交后看解析，随时退出可续练。</p>
 ${r?button('resume:'+k,'继续上次练习 · '+(r.i+1)+' / '+r.ids.length,'btn primary wide'):''}
 ${r?'<p>选择新的顺序会替换本组进度，历史记录保留。</p>':''}
 <div class="modeList">${[['order','book','顺序刷题',list.length],['random','shuffle','随机刷题',list.length],['new','bolt','只刷未练',left.length]].map(([v,n,t,l])=>button('start:'+k+':'+v,icon(n)+t+'<small>'+l+' 题</small>'+icon('next',18),'mode',l?'':'disabled')).join('')}</div>
 ${k==='all'?'':button('setup:all','切换到综合练习','quiet wide')}`)
}
function exam(){
 const r=db.runs.exam
 popup('模拟测试',`<p>随机抽取 50 题，每题 2 分，共 100 分。多选题须全部选对，少选、错选、未答均不得分。</p>
 <div class="split">${['j','s','m'].map((k,i)=>'<div>'+art(k)+'<b>'+names[k]+'</b><small>'+(i?20:10)+' 题</small></div>').join('')}</div>
 <p>不限时，自动保存。交卷前可以修改答案，交卷后查看分数和逐题解析。</p>
 ${r?button('resume:exam','继续测试 · 已答 '+answered(r)+' / 50','btn primary wide')+button('replace','重新组卷','quiet wide'):button('start:exam','开始测试 '+icon('arrow'),'btn primary wide')}`)
}
function start(k,mode){
 const st=stats()
 let ids=k==='exam'?['j','s','m'].flatMap((t,i)=>shuffle(all.filter(id=>Q[id].type===t)).slice(0,i?20:10)):k==='wrong'?st.wrong:k==='star'?[...db.stars]:pool(k)
 if(mode==='new')ids=ids.filter(id=>!(st.last[id]))
 if(mode==='random')ids=shuffle(ids)
 if(!ids.length)return toast('当前没有可练习的题目')
 db.runs[k]={ids,i:0,ans:{},lock:[],start:Date.now()}
 save();go('run/'+k)
}
function score(r){return r.ids.filter(id=>r.ans[id]===Q[id].a).length*2}
const answered=r=>r.ids.filter(id=>r.ans[id]).length
const current=()=>db.runs[route()[1]]
function saveStar(id){
 db.stars=db.stars.includes(id)?db.stars.filter(x=>x!==id):[id,...db.stars]
 save();toast(db.stars.includes(id)?'已加入收藏':'已取消收藏')
 const el=$('.fav');if(el)el.outerHTML=star(id)
}
const star=id=>ib('star:'+id,'star',db.stars.includes(id)?'取消收藏':'收藏题目','ic fav '+(db.stars.includes(id)?'on':''))
function options(q,a,locked){
 return q.o.map((op,i)=>{
 const c='ABCD'[i],sel=a.includes(c),right=q.a.includes(c)
 const status=locked?(right?'good':sel?'bad':''):sel?'selected':''
 return button('pick:'+c,'<b>'+(q.type==='j'?icon(i?'x':'check',18):c)+'</b><span>'+op+'</span>'+(status==='good'||status==='selected'?icon('check'):status==='bad'?icon('x'):''),'option '+status,'aria-pressed="'+sel+'" '+(locked?'disabled':''))
 }).join('')
}
function feedback(q,a){
 let good=a===q.a,miss=[...q.a].filter(c=>!a?.includes(c)),extra=[...(a||'')].filter(c=>!q.a.includes(c))
 const detail=q.type==='m'&&a?[miss.length?'漏选 '+miss.join('、'):'',extra.length?'错选 '+extra.join('、'):''].filter(Boolean).join('，'):''
 return `<div class="feedback ${good||a===null?'right':'oops'}" role="status"><h3>${icon(a===null?'book':good?'check':'x')}${good?'回答正确！':a===null?'速记要点':!a?'本题未答':detail||'再记一下'}<span>正确答案　${fmt(q,q.a)}</span></h3><p><b>速记解析</b>　${q.e}</p></div>`
}
function question(id,a,locked){
 const q=Q[id]
 return `${pair('<div class="meta"><b class="'+q.type+'">'+names[q.type]+'</b>'+(id.startsWith('p')?'时政题 ':'第 ')+id.slice(1)+(id.startsWith('p')?'':' 题')+(q.type==='m'?' · 可多选':'')+'</div>',star(id))}
 <h2 class="stem">${q.q}</h2><div class="options">${options(q,a||"",locked)}</div>${locked?feedback(q,a):''}`
}
function run(k){
 const r=db.runs[k],id=r.ids[r.i],a=r.ans[id]||'',test=k==='exam',locked=r.lock.includes(id),n=r.ids.length,final=r.i===n-1
 const count=test?answered(r):r.lock.length
 return `<div class="study">${pair('<div class="line">'+back(k==='wrong'||k==='star'?k:'home')+'<b>'+names[k]+'</b></div>',button('sheet',icon('grid',18)+'答题卡','quiet'))}
 ${pair(bar(count,n),'<b>'+(r.i+1)+' / '+n+'</b>','position')}
 <article class="panel sheet">${question(id,a,locked)}</article>
 <div class="controls">${button('step:-1',icon('back',18)+'上一题','btn',r.i?'':'disabled')}${test&&!final?button('finish','交卷','quiet'):''}
 ${test||locked?button(final?'finish':'step:1',(final?(test?'提交试卷':'结束练习'):'下一题')+icon('arrow',18),'btn primary'):button('submit','确认答案','btn primary',a?'':'disabled')}</div>
 <div class="hint">${test?'已答 '+count+' 题 · 交卷前可随时修改':'按数字键选择，按回车键确认或继续'}</div></div>`
}
function pick(c){
 const r=current(),id=r.ids[r.i],q=Q[id]
 if(r.lock.includes(id)||!q.o['ABCD'.indexOf(c)])return
 let a=r.ans[id]||''
 a=q.type==='m'?a.includes(c)?a.replace(c,''):normalize(a+c):c
 r.ans[id]=a;r.updated=Date.now();save()
 document.querySelectorAll('.option').forEach((el,i)=>{
 const on=a.includes('ABCD'[i]);el.classList.toggle('selected',on);el.setAttribute('aria-pressed',on)
 if(on&&!el.querySelector(':scope>svg'))el.insertAdjacentHTML('beforeend',icon('check'))
 if(!on)el.querySelector(':scope>svg')?.remove()
 })
 const b=$('[data-act=submit]');if(b)b.disabled=!a
 if(route()[1]==='exam')$('.hint').textContent='已答 '+answered(r)+' 题 · 交卷前可随时修改'
 $('.position i').style.setProperty('--p',(route()[1]==='exam'?answered(r):r.lock.length)*100/r.ids.length+'%')
}
function submit(){
 const r=current(),id=r.ids[r.i],a=r.ans[id]
 if(!a||r.lock.includes(id)||route()[1]==='exam')return
 r.lock.push(id);db.logs.push([id,a,Date.now(),route()[1]]);save()
 beep(a===Q[id].a);render(false)
 $('.feedback').scrollIntoView({block:'nearest',behavior:motion()?'smooth':'instant'})
 if(stats().count===db.goal){celebrate();toast('今日目标达成！')}
}
function sheet(){
 const r=current(),test=route()[1]==='exam'
 popup('答题卡',`<p>${test?'已答 '+answered(r)+' 题':'已提交 '+r.lock.length+' 题'} · 点题号跳转</p><div class="grid">${r.ids.map((id,i)=>button('jump:'+i,i+1,'cell '+(r.i===i?'now ':'')+(r.lock.includes(id)?r.ans[id]===Q[id].a?'ok':'no':r.ans[id]?'marked':''))).join('')}</div>`+button('finish',test?'交卷':'结束本轮练习','btn wide'))
 $('.now')?.scrollIntoView({block:'center'})
}
function finish(){
 const r=current(),test=route()[1]==='exam',n=test?answered(r):r.lock.length,missing=r.ids.length-n
 popup(test?'确认交卷？':'结束本轮练习？',`<p>${test?(missing?'还有 '+missing+' 题未作答，未答题将计 0 分。':'已完成全部 50 题。')+'交卷后无法修改答案。':'已提交 '+n+' 题。结束后保留答题记录，清除本轮进度。'}</p>`+
 (missing?button('missing','跳到第一道未答题','btn wide'):'')+button('confirm',test?'确认交卷':'结束练习','btn primary wide')+button('go:home','保存进度，回到首页','quiet wide'))
}
function confirmFinish(){
 const k=route()[1],r=current();if(!r)return
 if(k==='exam'){
 r.end=Date.now();r.score=score(r);db.tests.unshift(r)
 for(const id of r.ids)db.logs.push([id,r.ans[id]||'',r.end,k])
 delete db.runs[k];save();go('result/0');if(r.score>=60)celebrate()
 }else{
 const correct=r.lock.filter(id=>Q[id].a===r.ans[id]).length
 delete db.runs[k];save();history.replaceState(null,'','#home');render()
 popup('本轮完成',`<p>共提交 ${r.lock.length} 题，答对 ${correct} 题。错题已自动加入错题本。</p>`+button('go:wrong','查看错题本','btn wide')+button('close','回到首页','btn primary wide'))
 if(correct)celebrate()
 }
}
function item(id,act,meta='',a=null){
 const q=Q[id]
 return button(act,'<div><small>'+label(id)+meta+'</small><span>'+q.q+'</span></div>'+(a===null?'':'<em class="'+(q.a===a?'green':'red')+'">'+(a?(q.type==='j'?'所选「'+(a==='A'?'对':'错')+'」':fmt(q,a)):'未答')+'</em>')+icon('next',18),'item')
}
function library(k,st){
 const ids=k==='wrong'?st.wrong:k==='star'?db.stars:all
 const title=k==='bank'?'全部题库':nav[k]
 return `<div class="study">${pair('<div class="line">'+back()+'<h2>'+title+' <small>'+ids.length+'</small></h2></div>',ids.length?button(k==='bank'?'setup:all':db.runs[k]?'resume:'+k:'start:'+k,icon('play',15,'currentColor')+(k==='bank'?'开始刷题':db.runs[k]?'继续练习':names[k]),'btn primary compact'):'','heading')}
 ${k==='wrong'?'<p>最近一次答错或测试未答的题目会留在这里，再次答对后自动移出。</p>':''}
 ${ids.length?`<input id="search" placeholder="搜索题干、选项或题号" aria-label="搜索题库" type="search"><div class="chips">${['all',...groups].map(t=>button('filter:'+t,t==='all'?'全部':names[t],'chip '+(t===filter?'active':''))).join('')}</div><div class="panel list" id="items"></div>`:empty(k==='star'?'暂时没有收藏':'目前没有待巩固的错题',k==='star'?'点击题目右上角的星星，就能在这里找到它。':'去练几道题，看看哪些知识点还需要巩固。')}</div>`
}
function list(){
 const st=stats(),k=route()[0],ids=k==='wrong'?st.wrong:k==='star'?db.stars:all
 const result=ids.filter(id=>(filter==='all'||filter===id[0])&&(label(id)+Q[id].q+Q[id].o.join('')).includes(search.trim()))
 $('#items').innerHTML=result.map(id=>item(id,'read:'+id,'',st.last[id]??null)).join('')||'<p class="center">没有匹配的题目</p>'
}
function empty(t,p){
 return '<div class="empty panel"><img src="pony.svg" alt=""><h2>'+t+'</h2><p>'+p+'</p>'+button('setup:all','去刷题','btn primary')+'</div>'
}
function logPage(st){
 const logs=db.logs
 return `<div class="study">${heading('学习记录',button('settings',icon('save',18)+'记录备份','quiet'))}
 ${logs.length?`<div class="panel week">${week(st)}</div>${db.tests.length?heading('测试成绩')+'<div class="list panel">'+db.tests.map((r,i)=>button('go:result/'+i,'<div><small>'+date(r.end)+'</small><b>模拟测试</b></div><strong>'+r.score+' 分</strong>'+icon('next',18),'item')).join('')+'</div>':''}
 ${heading('答题明细','<small>共 '+logs.length+' 次</small>')}<div class="panel list" id="logs"></div>`:empty('还没有答题记录','提交答案后，这里会显示每天的练习与测试成绩。')}</div>`
}
function more(start){
 const logs=db.logs,rows=logs.slice(Math.max(0,logs.length-start-40),logs.length-start).reverse()
 $('#more')?.remove()
 $('#logs').insertAdjacentHTML('beforeend',rows.map(([id,a,t,k],i)=>item(id,'log:'+(logs.length-start-i-1),' · '+date(t)+' · '+names[k],a)).join('')+(start+40<logs.length?button('more:'+(start+40),'加载更多','quiet wide','id="more"'):''))
}
function week(st){
 const arr=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return [i===6?'今天':d.getMonth()+1+'/'+d.getDate(),st.days[today(d)]||0]})
 return '<h3>连续学习 '+st.streak+' 天</h3><div class="days">'+arr.map(([d,n])=>'<div><b>'+n+'</b><i style="height:'+Math.max(5,70*n/Math.max(...arr.map(x=>x[1]),1))+'px"></i><small>'+d+'</small></div>').join('')+'</div>'
}
function result(i){
 const r=db.tests[i],wrong=r.ids.filter(id=>Q[id].a!==r.ans[id])
 return `<div class="study">${pair('<div class="line">'+back('history')+'<h2>测试报告</h2></div>',button('exam','再测一次','quiet'),'heading')}
 <section class="panel report"><small>${date(r.end)}</small><h1>${r.score} <small>/ 100 分</small></h1>
 <p>答对 ${r.score/2} 题 · 答错 ${answered(r)-r.score/2} 题 · 未答 ${50-answered(r)} 题</p>
 <div class="split">${['j','s','m'].map(k=>{const ids=r.ids.filter(id=>Q[id].type===k);return '<div>'+names[k]+'<b>'+ids.filter(id=>Q[id].a===r.ans[id]).length+' / '+ids.length+'</b></div>'}).join('')}</div></section>
 ${heading('逐题解析',button('only',filter==='miss'?'查看全部':'只看错题 '+wrong.length,'quiet'))}
 <div class="panel list">${(filter==='miss'?wrong:r.ids).map(id=>item(id,'review:'+i+':'+id,' · 第 '+(r.ids.indexOf(id)+1)+' 题',r.ans[id]||'')).join('')||'<p class="center">满分！这次没有错题。</p>'}</div></div>`
}
function review(id,a){
 popup('题目解析',question(id,a??null,true)+(a==null?'<p>尚未练习 · 查看解析不会计入答题记录。</p>':'<p>你的答案　'+fmt(Q[id],a)+'</p>')+button('close','知道了','btn primary wide'))
}
function motion(){return db.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
function celebrate(){
 if(!motion())return
 const root=modal.open?modal:document.body
 for(let i=0;i<35;i++){
 const el=document.createElement('i');el.className='confetti';root.append(el)
 el.style.left=Math.random()*100+'%';el.style.background=['#ff703c','#ffc544','#79d6b7','#67bbfe','#a78bfa'][i%5]
 el.animate([{transform:'translateY(-15vh)'},{transform:'translateY(105vh) rotate('+Math.random()*960+'deg)'}],{duration:900+Math.random()*900,delay:Math.random()*250}).onfinish=()=>el.remove()
 }
}
function download(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='马原快跑-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('#upload').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
 backup=validate(JSON.parse(await f.text()))
 popup('恢复备份？','<p>备份含 '+backup.logs.length+' 条答题记录、'+backup.tests.length+' 份测试。恢复将覆盖当前浏览器的进度和设置。</p>'+button('export','先导出当前记录','btn wide')+button('restore','确认恢复','btn primary wide'))
 }catch{popup('无法导入','<p>请选择本站导出的完整 JSON 备份文件。现有进度没有改变。</p>')}
 e.target.value=''
}
function render(reset=true){
 let [tab,k]=route()
 if(tab==='run'&&!Object.hasOwn(db.runs,k)||tab==='result'&&(!/^\d+$/.test(k)||!db.tests[k])||!['wrong','star','bank','history','run','result','home'].includes(tab)){
 history.replaceState(null,'','#home');tab='home'
 }
 document.body.classList.toggle('still',!db.motion)
 const st=stats()
 header(tab==='result'?'history':tab==='bank'?'home':tab,st)
 app.innerHTML=tab==='home'?home(st):tab==='run'?run(k):tab==='result'?result(k):tab==='history'?logPage(st):library(tab,st)
 if($('#items')){$('#search').value=search;list()}
 if($('#logs'))more(0)
 if(reset){scrollTo(0,0);app.focus({preventScroll:true});if(motion())app.animate([{transform:'translateY(6px)',opacity:.65},{transform:'none',opacity:1}],{duration:220,easing:'ease-out'})}
}
document.addEventListener('input',e=>{if(e.target.id==='search'){search=e.target.value;list()}})
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return
 const [act,k,v]=b.dataset.act.split(':'),r=current()
 switch(act){
 case 'close':modal.close();break
 case 'go':go(k);break
 case 'setup':setup(k);break
 case 'resume':db.runs[k].updated=Date.now();save();go('run/'+k);break
 case 'start':start(k,v);break
 case 'exam':exam();break
 case 'replace':popup('重新组卷？','<p>当前未交卷的答案会被替换，已完成的测试成绩会保留。</p>'+button('start:exam','确认重新组卷','btn primary wide'));break
 case 'pick':pick(k);break
 case 'submit':submit();break
 case 'sheet':sheet();break
 case 'step':case 'jump':case 'missing':{
 const index=act==='step'?r.i+Number(k):act==='jump'?Number(k):r.ids.findIndex(id=>route()[1]==='exam'?!r.ans[id]:!r.lock.includes(id))
 if(r.ids[index]){r.i=index;r.updated=Date.now();save();modal.close();render()}break}
 case 'finish':finish();break
 case 'confirm':confirmFinish();break
 case 'goal':goal();break
 case 'setgoal':db.goal=Number(k);save();modal.close();render(false);toast('每日目标已更新');break
 case 'settings':settings();break
 case 'toggle':db[k]=!db[k];save();document.body.classList.toggle('still',!db.motion);b.setAttribute('aria-checked',db[k]);if(k==='sound')beep(true);break
 case 'export':download();break
 case 'import':$('#upload').click();break
 case 'restore':db=backup;blocked=false;save();go('home');break
 case 'streak':popup('最近七天',week(stats())+'<p>每天完成至少一道题即可累计连续学习天数。</p>');break
 case 'filter':filter=k;document.querySelectorAll('.chip').forEach(el=>el.classList.toggle('active',el===b));list();break
 case 'only':filter=filter==='miss'?'all':'miss';render(false);break
 case 'star':saveStar(k);break
 case 'more':more(+k);break
 case 'read':review(k,stats().last[k]);break
 case 'log':review(...db.logs[k]);break
 case 'review':review(v,db.tests[k].ans[v]||'');break
 }
})
modal.addEventListener('close',()=>{if(['star','wrong','bank'].includes(route()[0])&&$('#items'))render(false)})
modal.addEventListener('click',e=>{if(e.target===modal){const a=modal.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)modal.close()}})
document.addEventListener('keydown',e=>{
 if(modal.open||route()[0]!=='run'||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
 if(/^[1-4]$/.test(e.key))pick('ABCD'[e.key-1])
 if(e.key==='Enter'&&(!e.target.closest('button,a')||e.target.closest('.option'))){e.preventDefault();$('.controls .primary')?.click()}
})
window.addEventListener('hashchange',()=>{filter='all';search='';modal.close();render()})
window.addEventListener('pageshow',()=>{if(route()[0]==='home')render(false)})
render()
