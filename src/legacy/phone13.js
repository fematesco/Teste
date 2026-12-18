// ===================== v13: celular em duas colunas — menu fixo à esquerda, detalhes à direita, quase sem rolagem =====================
const PH_ICON={hoje:'📅',ir:'🧭',trab:'💼',bicos:'🛠️',estudo:'🎓',banco:'🏦',saude:'❤️',cont:'👥',carros:'🚗',imov:'🏠',casa:'🛋️',news:'📰'}
const vSub={}
function vidaTabs(){
 vidaTabs11()
 // menu: ícone + nome, todos visíveis ao mesmo tempo
 $('vTabs').querySelectorAll('button').forEach(b=>{let k=b.dataset.t;if(!b.querySelector('i'))b.innerHTML='<i>'+(PH_ICON[k]||'•')+'</i><span>'+b.textContent+'</span>'})
 phLayout()
}
function phLayout(){
 let B=$('vBody');B.scrollTop=0
 // cartões seguidos viram uma grade (lado a lado, em vez de uma lista comprida)
 let grp=null
 for(let el of [...B.children]){
  if(el.classList&&el.classList.contains('card')){if(!grp){grp=document.createElement('div');grp.className='cards';el.before(grp)}grp.appendChild(el)}
  else grp=null
 }
 // cada seção (título amarelo) vira uma sub-aba no topo: abre só a que você tocar
 let secs=[],cur=null,intro=[]
 for(let el of [...B.children]){
  if(el.tagName==='H4'){cur={t:el.textContent,h:el,els:[el]};secs.push(cur)}
  else if(cur)cur.els.push(el)
  else if(el.tagName!=='H3')intro.push(el)
 }
 // o que vem antes da primeira seção (resumo, seu emprego, saldo…) vira a primeira sub-aba
 if(secs.length&&intro.length&&(intro.reduce((q,el)=>q+el.offsetHeight,0)>B.clientHeight*.25||intro.some(el=>el.classList.contains('cards')))){
  let h=document.createElement('h4');h.textContent=vTab==='trab'?'Meu trabalho':vTab==='ir'?'Destinos':vTab==='imov'?'Onde moro':vTab==='carros'?'Meu carro':'Resumo';intro[0].before(h)
  secs.unshift({t:h.textContent,h,els:[h,...intro]})
 }
 if(secs.length<2){phPage();return}
 let sel=cl(vSub[vTab]??0,0,secs.length-1)
 let bar=document.createElement('div');bar.className='sub'
 secs.forEach((s,i)=>{
  let full=s.t.trim(),lab=full.split(/ \(| · |: /)[0].slice(0,30)
  let b=document.createElement('button');b.textContent=lab;b.title=full;if(i===sel)b.className='on'
  b.onclick=e=>{e.stopPropagation();vSub[vTab]=i;secs.forEach((q,j)=>q.els.forEach(el=>el.style.display=j===i?'':'none'));bar.querySelectorAll('button').forEach((x,j)=>x.className=j===i?'on':'');B.scrollTop=0;phPage()}
  bar.appendChild(b)
  if(lab===full)s.h.classList.add('same')
 })
 secs[0].h.before(bar)
 secs.forEach((q,j)=>q.els.forEach(el=>el.style.display=j===sel?'':'none'))
 phPage()
}
// listas compridas viram páginas do tamanho da tela (◀ ▶), em vez de rolar
const PHPG={}
function phPage(){
 let B=$('vBody')
 B.querySelectorAll('.pager').forEach(e=>e.remove())
 let grids=[...B.querySelectorAll('.cards')].filter(g=>g.style.display!=='none'&&g.offsetParent)
 for(let g of grids)for(let c of g.children)c.style.display=''
 if(B.scrollHeight<=B.clientHeight+2||!grids.length)return
 // a maior lista visível é paginada
 let g=grids.reduce((a,b)=>b.children.length>a.children.length?b:a),cards=[...g.children]
 if(cards.length<3)return
 let key=vTab+'|'+(vSub[vTab]||0)+'|'+cards.length,st=PHPG[key]||(PHPG[key]={starts:[0],i:0})
 let pg=document.createElement('div');pg.className='pager';g.after(pg)
 const render=()=>{
  let s0=st.starts[st.i]||0;cards.forEach((c,j)=>c.style.display=j>=s0?'':'none')
  pg.innerHTML='<button data-p=-1>◀</button><span></span><button data-p=1>▶</button>'
  let lim=B.clientHeight-parseFloat(getComputedStyle(B).paddingBottom)-pg.offsetHeight-6
  // o que vem depois da lista também precisa caber
  let after=0;for(let e=pg.nextElementSibling;e;e=e.nextElementSibling)if(e.style.display!=='none')after+=e.offsetHeight+6
  lim-=after
  let end=cards.length
  for(let j=s0+1;j<cards.length;j++){let c=cards[j];if(c.offsetTop+c.offsetHeight>lim){end=j;break}}
  cards.forEach((c,j)=>{if(j>=end)c.style.display='none'})
  if(end<cards.length)st.starts[st.i+1]=end
  pg.querySelector('span').textContent=(s0+1)+'–'+end+' de '+cards.length
  let [pv,nx]=pg.querySelectorAll('button');pv.disabled=st.i===0;nx.disabled=end>=cards.length
  pv.onclick=e=>{e.stopPropagation();if(st.i>0){st.i--;render()}}
  nx.onclick=e=>{e.stopPropagation();if(end<cards.length){st.i++;render()}}
 }
 render()
}
{
 let st=document.createElement('style');st.textContent=`
#vPhone .ph{width:min(1120px,97vw);height:94vh;height:94dvh;max-height:none;display:grid;grid-template-columns:168px 1fr;grid-template-rows:auto 1fr;border-radius:18px}
#vPhone .phh{grid-column:1;grid-row:1;padding:8px 10px;background:#071420}
#vPhone .phh b{font-size:13px}
#vTabs{grid-column:1;grid-row:2;display:grid!important;grid-auto-rows:1fr;grid-template-columns:1fr;gap:4px;padding:6px;overflow:hidden!important;background:#071420;min-height:0}
#vTabs button{display:flex;align-items:center;gap:8px;width:100%;min-height:0;padding:0 10px;border-radius:10px;border:1px solid #ffffff1c;background:#0f2232;color:#cfe;font-size:13px;text-align:left;white-space:nowrap;overflow:hidden}
#vTabs button i{font-style:normal;font-size:17px;flex:none;width:22px;text-align:center}
#vTabs button span{overflow:hidden;text-overflow:ellipsis}
#vTabs button.on{background:#ffbf44;color:#081621;border-color:#ffbf44;font-weight:700}
#vBody{grid-column:2;grid-row:1/3;overflow-y:auto;position:relative;padding:10px 16px 16px;min-height:0;border-left:1px solid #ffffff18}
#vBody h3{margin:2px 0 6px;font-size:16px}
#vBody h4.same{display:none}
#vBody .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;margin:6px 0}
#vBody .cards>.card{margin:0}
.pager{display:flex;align-items:center;justify-content:center;gap:12px;margin:6px 0 0}
#vBody .pager button{margin:0;padding:6px 18px;font-size:15px;border-color:#ffbf44;color:#ffbf44;background:#1a2a36}#vBody .pager button:disabled{opacity:.3}
#vBody .pager span{color:#cfe;font-size:12px;min-width:90px;text-align:center}
#vBody .cards>.card{padding:7px 9px;font-size:13px}#vBody .cards>.card button{margin:5px 5px 0 0;padding:5px 9px}
#vBody .sub{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}
#vBody .sub button{margin:0;padding:6px 11px;border-radius:14px;border:1px solid #ffbf4480;background:#1a2a36;color:#ffd98a;font-size:12px}
#vBody .sub button.on{background:#ffbf44;color:#081621;border-color:#ffbf44;font-weight:700}
#vBody .kv{grid-template-columns:repeat(auto-fill,minmax(110px,170px) minmax(90px,1fr))}
@media (max-height:520px){
 #vPhone .ph{width:98vw;height:96vh;height:96dvh;grid-template-columns:150px 1fr;border-radius:12px}
 #vPhone .phh{padding:4px 8px}
 #vTabs{grid-template-columns:1fr 1fr;gap:3px;padding:4px}
 #vTabs button{flex-direction:column;justify-content:center;gap:1px;padding:0 2px;font-size:10px;text-align:center}
 #vTabs button i{font-size:15px;width:auto}
 #vBody{padding:6px 10px 10px}
 #vBody p{font-size:12px;margin:3px 0;line-height:1.3}
 #vBody h3{font-size:14px;margin:0 0 4px}
 #vBody .cards{grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}
}
@media (max-width:600px) and (min-height:521px){
 #vPhone .ph{width:98vw;grid-template-columns:72px 1fr}
 #vPhone .phh b{display:none}
 #vTabs button{flex-direction:column;justify-content:center;gap:2px;padding:0 2px;font-size:10px;text-align:center}
 #vTabs button i{font-size:18px;width:auto}
 #vBody{padding:8px 10px 12px}
}
#vAsk .box{width:min(900px,96vw);max-height:94vh;max-height:94dvh}
#vAskO{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
@media (max-height:520px){#vAsk .box{padding:8px 12px}#vAsk p{margin:3px 0 6px}#vAskO button{padding:7px 10px}}`
 document.head.appendChild(st)
}
