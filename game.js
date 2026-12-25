const colors=['#ff7043','#58a7af','#d4b8ff','#d9ff43'];
const names=['CZERWONY','CYJAN','FIOLET','ŻÓŁTY'];
const cardDefs=[
 {type:'ZARAŻENIE',sym:'✣',name:'Zarażenie',effect:'+2 kultury',value:2,kind:'attack'},
 {type:'MUTACJA',sym:'⌁',name:'Mutacja',effect:'+1 kultura • trwała',value:1,kind:'mutate'},
 {type:'LEKARSTWO',sym:'✚',name:'Lekarstwo',effect:'-2 przeciwnikowi',value:-2,kind:'attack'},
 {type:'BLOKADA',sym:'▣',name:'Blokada',effect:'-1 aktywnemu wirusowi',value:-1,kind:'shield'},
 {type:'EKSPLOZJA',sym:'☢',name:'Mutacja masowa',effect:'+3 wszystkim',value:3,kind:'all'},
 {type:'NEUTRALIZACJA',sym:'⌬',name:'Neutralizacja',effect:'2 pkt przeciwnika',value:-2,kind:'target'}
];
let state={count:4,players:[],turn:0,round:1,deck:[],hand:[],selected:null,over:false};

function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function setupDeck(){state.deck=[];for(let i=0;i<30;i++)state.deck.push({...cardDefs[i%cardDefs.length],uid:i+'-'+Math.random()});shuffle(state.deck)}
function start(){
 state.count=Number(document.querySelector('.player-count .selected').dataset.count);
 state.players=Array.from({length:state.count},(_,i)=>({name:names[i],culture:3,shield:0,color:colors[i]}));
 state.turn=0;state.round=1;state.over=false;state.selected=null;setupDeck();
 state.hand=[];for(let i=0;i<5;i++)state.hand.push(state.deck.pop());
 document.querySelector('#setup').classList.remove('active');document.querySelector('#game').classList.add('active');render();
}
function render(){
 document.querySelector('#roundNum').textContent=state.round;
 document.querySelector('#deckCount').textContent=state.deck.length;
 const p=state.players[state.turn];document.querySelector('#turnName').textContent='GRACZ '+(state.turn+1)+' · '+p.name;document.querySelector('#turnDot').style.background=p.color;
 const board=document.querySelector('#board');board.innerHTML='';board.style.gridTemplateColumns=`repeat(${state.count>2?2:2},1fr)`;
 state.players.forEach((pl,i)=>{board.insertAdjacentHTML('beforeend',`<div class="player-zone"><div class="player-head"><span><i style="background:${pl.color}"></i>P${i+1} ${pl.name}</span><small>${pl.shield?'▣ '+pl.shield:''}</small></div><div class="organism" style="--culture:${pl.color}"><div class="score">${pl.culture}</div><div class="heal">KULTURA</div></div></div>`)});
 const hand=document.querySelector('#hand');hand.innerHTML='';state.hand.forEach((c,i)=>{hand.insertAdjacentHTML('beforeend',`<button class="card ${state.selected===i?'selected':''}" data-card="${i}" style="--card:${cardColor(c.kind)}"><div class="card-type">${c.type}</div><div class="card-symbol">${c.sym}</div><div class="card-name">${c.name}</div><div class="card-effect">${c.effect}</div></button>`)});
 document.querySelector('#handCount').textContent=state.hand.length+' kart';
}
function cardColor(kind){return kind==='shield'?'#58a7af':kind==='attack'||kind==='target'?'#ff7043':kind==='all'?'#d4b8ff':'#9caa31'}
function playCard(index){
 if(state.over)return;const c=state.hand[index];const me=state.players[state.turn];
 if(c.kind==='shield')me.shield+=1;
 if(c.kind==='mutate')me.culture+=1;
 if(c.kind==='attack'){
  state.players.forEach((pl,i)=>{if(i!==state.turn)pl.culture=Math.max(0,pl.culture-1)});me.culture+=1;
 }
 if(c.kind==='all')state.players.forEach(pl=>pl.culture+=1);
 if(c.kind==='target'){
  let rivals=state.players.map((p,i)=>i!==state.turn?p:null).filter(Boolean);
  const weakest=rivals.sort((a,b)=>a.culture-b.culture)[0];if(weakest)weakest.culture=Math.max(0,weakest.culture-2);
 }
 state.hand.splice(index,1);state.selected=null;
 const winner=state.players.find(p=>p.culture>=12);if(winner){endGame(winner);return}render();
}
function draw(){if(state.over)return;if(state.deck.length===0){setupDeck();}
 if(state.hand.length<5){state.hand.push(state.deck.pop());render()}
}
function passTurn(){
 if(state.over)return;
 state.turn=(state.turn+1)%state.count;if(state.turn===0)state.round++;
 if(state.round>12){const winner=state.players.reduce((a,b)=>b.culture>a.culture?a:b);endGame(winner);return}
 state.selected=null;render();
}
function endGame(winner){state.over=true;const modal=document.querySelector('#modal');modal.classList.add('open');document.querySelector('#modalEyebrow').textContent='EKSPERYMENT ZAKOŃCZONY';document.querySelector('#modalTitle').textContent='Wygrywa '+winner.name;document.querySelector('#modalText').innerHTML=`<p>Kultura wirusa osiągnęła <strong>${winner.culture}</strong> punktów.</p><button class="end" onclick="location.reload()">ZAGRAJ OD NOWA</button>`}
function showHelp(){const modal=document.querySelector('#modal');modal.classList.add('open');document.querySelector('#modalEyebrow').textContent='INSTRUKCJA';document.querySelector('#modalTitle').textContent='Zasady eksperymentu';document.querySelector('#modalText').innerHTML=`<div class="rules"><p><strong>CEL</strong><br>Rozwiń kulturę do 12 punktów. Alternatywnie wygrywa gracz z najwyższym wynikiem po 12 rundach.</p><p><strong>Ruch</strong><br>W swojej turze zagraj dowolną kartę z ręki, a potem zakończ turę. Dobierz do pięciu kart przed zakończeniem ruchu.</p><p><strong>Karty</strong><br>Zarażenie osłabia przeciwników i rozwija twój wirus. Mutacja trwale zwiększa kulturę. Lekarstwo i Neutralizacja uderzają w rywali, a Blokada daje zabezpieczenie. Mutacja masowa wspiera wszystkich.</p></div>`}

document.querySelectorAll('.player-count button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.player-count button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected')});
document.querySelector('#startBtn').onclick=start;document.querySelector('#drawBtn').onclick=draw;document.querySelector('#passBtn').onclick=passTurn;document.querySelector('#helpBtn').onclick=showHelp;document.querySelector('#soundBtn').onclick=e=>{e.target.classList.toggle('muted');e.target.textContent=e.target.classList.contains('muted')?'×':'♪'};document.querySelector('#modalClose').onclick=()=>document.querySelector('#modal').classList.remove('open');
document.querySelector('#hand').addEventListener('click',e=>{const c=e.target.closest('[data-card]');if(!c)return;playCard(Number(c.dataset.card))});
