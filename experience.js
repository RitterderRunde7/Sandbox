// Recipe browsing and cooking views. All calculations and saved settings stay in app.js.
'use strict';
Object.assign(shapes, {
  Oben:'M5 11l7-7 7 7M12 4v16',
  Karten:'M7 3.5h10a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1ZM2 6.5v11m20-11v11',
  Plus:'M5 12h14M12 5v14', Minus:'M5 12h14', Stift:'M14 5l5 5M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20Z',
  Foto:'M3 9a2 2 0 0 1 2-2h2l2-3h6l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  Rezept:'M5 3.5h14V21l-3.5-2-3.5 2-3.5-2L5 21ZM9 8h6m-6 4h6',
  Tropfen:'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12Zm-3.5 12a3.5 3.5 0 0 0 3.5 3.5',
  Maß:'M3 8h18v8H3ZM7 8v3m5-3v4m5-4v3',
  Auswahl:'m8 9 4-4 4 4m-8 6 4 4 4-4'
});
const familyNames={Pizza:'Pizzen',Brot:'Brote',Brötchen:'Brötchen',Süßes:'Süßes',Kuchen:'Kuchen',Küche:'Küche',Wissen:'Wissen',Setup:'Setup'};
const familyLink=c=>({Süßes:'Alles Süße',Küche:'Zur Küche',Wissen:'Zum Wissen',Setup:'Zum Setup'})[c]||'Alle '+familyNames[c];
const spotlight=d=>editions.find(([, , ,name])=>name===d.name);
const motion=()=>reducedPanelMotion.matches?'instant':'smooth';
let pageCleanups=[], shelfIndex=0, activePanel='options';
function disposeExperience(){
  pageCleanups.splice(0).forEach(stop=>stop());
  document.querySelector('#choices')?.close?.();
}
function observeInView(node,cb,threshold=.2,cleanups=pageCleanups){
  if (!window.IntersectionObserver) { cb(true);return; }
  const obs = new IntersectionObserver(([entry])=>cb(entry.isIntersecting&&entry.intersectionRatio>=threshold),{threshold});
  obs.observe(node);
  cleanups.push(()=>obs.disconnect());
}
function artwork(art,priority=false,film=true){
  return `<span class="product"><img src="assets/${art}.webp" width="1706" height="922" alt="" fetchpriority="${priority?'high':'low'}">${art==='kruste'&&film?
    '<video muted loop playsinline preload="none" poster="assets/kruste.webp" aria-hidden="true" data-movie="assets/kruste.mp4"></video>':''}</span>`;
}
const movieToggle=art=>art==='kruste'?`<button class="film-toggle circle play" aria-label="Brotfilm abspielen">${ico('Play')}</button>`:'';
function connectMovies(){
  app.querySelectorAll('video[data-movie]').forEach(video=>{
    const button=video.closest('.campaign,.hero').querySelector('.film-toggle');
    let hold=reducedPanelMotion.matches || navigator.connection?.saveData, visible=false;
    const label=()=>{
      button.innerHTML=ico(video.paused?'Play':'Pause');
      button.setAttribute('aria-label',video.paused?'Brotfilm abspielen':'Brotfilm anhalten');
    };
    const sync=()=>{
      if (!visible || hold || document.hidden) { video.pause();return; }
      if (!video.src) {video.muted=true;video.src=video.dataset.movie;}
      video.play().catch(label);
    };
    video.onplaying=()=>{video.classList.add('rolling');label()};
    video.onpause=label;
    video.onerror=()=>{button.hidden=true;video.hidden=true};
    button.onclick=()=>{hold=!video.paused;visible=true;sync()};
    observeInView(video,v=>{visible=v;sync()});
    document.addEventListener('visibilitychange',sync);
    pageCleanups.push(()=>{video.pause();document.removeEventListener('visibilitychange',sync)});
  });
}

// Native scroll snapping works with a finger, keyboard, trackpad or the controls.
function deckMarkup(items,name,kind){
  return `<div class="deck ${kind}" role="region" aria-label="${esc(name)}" aria-roledescription="Karussell">
    <div class="rail" tabindex="0">${items.join('')}</div>
    ${items.length>1?`<div class="reel-controls">
      <button type="button" class="circle prev" aria-label="Zurückblättern">${ico('Zurück')}</button>
      <div class="dots">${items.map((_,n)=>`<button type="button" aria-pressed="${n===0}" aria-label="Karte ${n+1} von ${items.length}"></button>`).join('')}</div>
      <button class="circle next" aria-label="Weiterblättern">${ico('Weiter')}</button>
      <button class="circle play" aria-label="Diashow starten">${ico('Play')}</button>
    </div>`:''}</div>`;
}
function bindDeck(deck,index=0,changed=()=>{},cleanups=pageCleanups){
  if (!deck) return;
  const rail=deck.querySelector('.rail'), slides=[...rail.children],dots=[...deck.querySelectorAll('.dots button')];
  let current=Math.min(index,slides.length-1),auto=0,visible=false,playing=false;
  const pos=i=>slides[i].offsetLeft-slides[0].offsetLeft;
  const mark=i=>{
    current=i;
    dots.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    slides.forEach((s,j)=>s.classList.toggle('here',j===i));
    if(dots.length>9){
      const bar=dots[i].parentElement;
      bar.scrollLeft=dots[i].offsetLeft-bar.offsetLeft-(bar.clientWidth-dots[i].offsetWidth)/2;
    }
    changed(i);
  };
  if(slides.length<2){if(slides.length)mark(0);return}
  const move=(i,instant=false)=>{
    const dest=(i+slides.length)%slides.length;
    rail.scrollTo({left:pos(dest),behavior:instant?'instant':motion()});
    if (instant)mark(dest);
  };
  const button=deck.querySelector('.play');
  const play=on=>{
    playing=on;
    clearInterval(auto);
    if(playing&&visible&&!document.hidden)auto=setInterval(()=>move(current+1),5400);
    button.innerHTML=ico(playing?'Pause':'Play');
    button.setAttribute('aria-label',playing?'Diashow anhalten':'Diashow starten');
  };
  const sync=()=>play(playing);
  observeInView(rail,v=>{visible=v;sync()},.2,cleanups);
  button.onclick=()=>play(!playing);
  const choose=i=>{play(false);move(i)};
  deck.querySelector('.prev').onclick=()=>choose(current-1);
  deck.querySelector('.next').onclick=()=>choose(current+1);
  dots.forEach((b,j)=>b.onclick=()=>choose(j));
  rail.addEventListener('pointerdown',()=>play(false),{passive:true});
  rail.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();choose(current+(e.key==='ArrowRight'?1:-1));
    rail.focus({preventScroll:true});
  });
  rail.addEventListener('scroll',()=>{
    const i=Math.round(rail.scrollLeft/pos(1));
    if(i!==current&&slides[i]) mark(i);
  },{passive:true});
  const align=()=>move(current,true);
  align();
  let w=rail.clientWidth;
  const resize=()=>{if(w!==rail.clientWidth){w=rail.clientWidth;align()}};
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',resize);
  cleanups.push(()=>{clearInterval(auto);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',sync)});
}
function galleryCards(entries,family){
  const items=family?recipeCategories.map((c,n)=> {
    const feature=editions[n], d=data.find(r=>feature?r.name===feature[3]:r.cat===c);
    return {d,i:data.indexOf(d)};
  }):entries;
  const cards=items.map(({d,i})=>{
    const c=d.cat, title=family?familyNames[c]:titleParts(d).title;
    const edition=spotlight(d),art=edition?.[0];
    const goRecipe=`openFeature(${i})`,quantity=matchingRecipes('',c).length;
    const caption=family?(edition?.[2]|| (c==='Wissen'?'Rund ums Backen.':'Einkauf und Timer.')):shortFacts(d);
    return `<article class="feature-card ${art||'editorial'}">
      <div class="feature-copy"><h2>${esc(title)}</h2><p>${esc(caption)}</p>
      <div class="campaign-actions">${family?
        `<button type="button" class="pill outline" onclick="${goRecipe}">${d.ing.length?'Zum Rezept':'Lesen'}</button>
         <button type="button" class="pill" onclick="selectFamily('${c}')">${d.ing.length?'Alle '+quantity+' Rezepte':familyLink(c)}</button>`:
        `${d.ing.length?`<button type="button" class="pill outline" onclick="bookmarkMenu(${i})">Merken</button>`:''}
          <button type="button" class="pill" onclick="${goRecipe}">${d.ing.length?'Zum Rezept':'Lesen'}</button>`}
      </div></div>
      <button type="button" class="feature-image" tabindex="-1" aria-label="${esc(title)} öffnen" onclick="${family?`selectFamily('${c}')`:goRecipe}">
        ${art?artwork(art,false,false):`<img src="${d.pic}" loading="lazy" alt="">`}
      </button></article>`;
  });
  return deckMarkup(cards,family?'Kategorien':cat==='Alle'?'Rezepte':cat,'showroom');
}
function showCollection(){
  const thumbnails=[...editions.map(e=>e[0]),'wissen','setup'];
  app.className='gallery';
  app.innerHTML=`<section class="collection discovery" aria-labelledby="gallery-title">
      <div class="frame discovery-title"><h1 id="gallery-title">Rezepte</h1>
        <button class="text-btn" onclick="allEntries()">Alle ${matchingRecipes('').length} ${ico('Weiter')}</button>
      </div>
      <div class="family-nav frame">
        <button class="rail-back" aria-label="Vorherige Kategorien">${ico('Zurück')}</button>
        <nav class="categories" aria-label="Kategorien">
          ${recipeCategories.map((c,n)=>`<button type="button" aria-pressed="${c===cat}" onclick="selectFamily('${c}')">
            <img class="mini-art" src="assets/kategorie-${thumbnails[n]}.webp" alt="">
            ${c}</button>`).join('')}
        </nav>
        <button class="rail-next" aria-label="Weitere Kategorien">${ico('Weiter')}</button>
      </div>
      <div class="frame collection-top">
        <div class="find">${ico('Suche')}
          <input type="search" class="home-search" aria-label="Auswahl durchsuchen" autocomplete="off" placeholder="Suchen" value="${esc(q)}" oninput="updateSearch(this)" enterkeyhint="search">
        </div>
        <div class="switch" role="group" aria-label="Darstellung">
          ${[['cards','Karten','Kartenansicht'],['grid','Alle','Rasteransicht'],['list','Liste','Listenansicht']].map(([value,icon,label])=>
            `<button type="button" aria-label="${label}" title="${label}" data-view="${value}" onclick="changeLayout('${value}')">${ico(icon)}</button>`).join('')}
        </div>
      </div>
      <div id="match-count" class="sr" role="status"></div>
      <div id="results"></div>
  </section>${credits()}`;
  renderCollection();
  bindGlider(app.querySelector('.switch'));
  pageCleanups.push(clearResults);
  const rail=app.querySelector('.categories'), previous=app.querySelector('.rail-back'), next=app.querySelector('.rail-next');
  const update=()=>{
    previous.disabled=rail.scrollLeft<=1;
    next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1;
  };
  const shift=by=>rail.scrollBy({left:by*rail.clientWidth*.8,behavior:motion()});
  previous.onclick=()=>shift(-1);
  next.onclick=()=>shift(1);
  rail.addEventListener('scroll',update,{passive:true});
  const active=rail.querySelector('[aria-pressed=true]');
  if (active)rail.scrollLeft=active.offsetLeft-(rail.clientWidth-active.offsetWidth)/2;
  update();
  window.addEventListener('resize',update);
  pageCleanups.push(()=>window.removeEventListener('resize',update));
}
// Mount only one representation. Leave the search field and view switch in place.
const resultCleanups=[];
function clearResults(){
  resultCleanups.splice(0).forEach(stop=>stop());
}
function renderCollection(){
  clearResults();
  const target=app.querySelector('#results');
  const entries=matchingRecipes(q,cat);
  const all=cat==='Alle'&&!q.trim(), overview=all&&galleryView==='cards';
  app.querySelector('#gallery-title').textContent=all&&!overview?'Alle Rezepte':'Rezepte';
  app.querySelector('.discovery-title button').hidden=all&&!overview;
  app.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===galleryView)));
  app.querySelector('#match-count').textContent=overview?recipeCategories.length+' Kategorien':entries.length+' Treffer';
  if(galleryView==='cards'&&entries.length){
    target.innerHTML=galleryCards(entries,overview);
    bindDeck(target.querySelector('.showroom'),shelfIndex,i=>{shelfIndex=i},resultCleanups);
    return;
  }
  target.innerHTML='<div class="frame grid" id="tiles"></div>';
  tiles(entries);
  if(window.IntersectionObserver && !reducedPanelMotion.matches && !q.trim()){
    const show=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting){
        entry.target.classList.add('arrived');
        show.unobserve(entry.target);
      }
    });
    target.querySelectorAll('.tile').forEach(tile=>show.observe(tile));
    resultCleanups.push(()=>show.disconnect());
  }
}
function allEntries(){
  if(cat==='Alle'&&!q.trim())changeLayout(preferredLayout());
  else go('Rezepte','Alle','',preferredLayout());
}
function selectFamily(category){
  if(cat===category&&!q.trim())app.querySelector('.collection-top').scrollIntoView({behavior:motion()});
  else go(category==='Wissen'?'Tipps':'Rezepte',category,'',galleryView);
}
function ingredientCount(d){return scaledIngredients(d,defaultRecipeSettings(d)).length}
function shortFacts(d){
  return [titleParts(d).time, d.ing.length?ingredientCount(d)+' Zutaten':'Nachschlagen',
    d.steps.length?(d.steps.length-(hasRollStockgareChoice(d)?1:0))+' Phasen':''].filter(Boolean).join(' · ');
}


// The title and recipe name stay separate, as in the catalog.
const headlines={
  'pizza-neapolitanisch':'Ein Stück Neapel.', 'pizza-schnell':'Heute noch Pizza.', 'pizza-biga':'Mit Vorteig.', 'pan-pizza':'Aus der Pfanne.',
  'sauerteigbrot-12-20':'Zeit für Kruste.', 'sauerteigbrot-15':'Kräftige Kruste. Luftige Krume.', 'brot':'Frisch aus dem Ofen.', 'vollkornbrot':'Halbe Sache. Volles Korn.',
  grillbrote:'Direkt vom Rost.', paninis:'Ganz klein. Ganz frisch.', 'broetchen-2':'Heute noch warm.', 'broetchen-9-16':'Zwei Wege zum Frühstück.',
  'broetchen-12':'Über Nacht.', rosinenbroetchen:'Mit deiner Lieblingsfüllung.',ganache:'Schokolade pur.',muffins:'Kleine Kuchen.',
  'berliner-ofen':'Ofenfrisch.', 'berliner-pfannkuchen':'Einmal gezuckert.',pfannkuchen:'Wie bei Mama.',crepe:'Hauchdünn.',
  'waffeln-buttermilch':'Ein Herz für Buttermilch.', 'waffeln-banane':'Banane trifft Waffel.', antipasti:'Zum Auftakt.', udon:'Frisch gebraten.',
  tzatziki:'Schön kühl.', 'paprika-hackpfanne':'Alles in einer Pfanne.', gurkensalat:'Wie bei Mama.', 'russischer-zupfkuchen':'Dunkel trifft hell.',
  erdbeerkuchen:'Stück für Stück Sommer.', 'mandarinen-kaesekuchen':'Frucht trifft Creme.', marmorkuchen:'Hell. Dunkel. Beides.',
  schokokuchen:'Schokolade auf Schokolade.', bienenstich:'Knusprig trifft cremig.',zitronenkuchen:'Zitrone bis zum Guss.',
  calzone:'Alles drin.',pesto:'Ein bisschen Genua.',kaesekuchen:'Wie bei Mama.', 'brioche-buns':'Goldbraun. Butterweich.'
};
const recipePanels=d=>[
  ...(d.ing.length?[['options','Anpassen','Setup'],['supply','Zutaten','Zutaten']]:[]),
  ...(d.steps.length?[['route','Fahrplan','Uhr']]:[]),
  ['method',d.ing.length?'Anleitung':d.cat==='Wissen'?'Notizen':'Anleitung','Rezepte']
];
function coverMarkup(d,readOnly){
  const title=esc(titleParts(d).title), art=spotlight(d)?.[0];
  const line=headlines[d.pic.split('/').pop().split('.')[0]];
  const sections=recipePanels(d), [first]=sections[0];
  const direct=key=>`jumpToSection('${key}')`;
  return `<nav class="crumbs" aria-label="Zurück zur Auswahl">
      <button onclick="closeRecipe()">${ico('Zurück')} Zurück</button>
      <button onclick="go('Rezepte','${d.cat}')">${esc(familyLink(d.cat))} ${ico('Weiter')}</button>
    </nav>
    <div class="hero ${art||'editorial'}">
      <div class="hero-title">
        <h1 tabindex="-1">${title}</h1>${line?`<p>${esc(line)}</p>`:''}
      </div>
      <button class="hero-art" aria-label="Originalfoto vergrößern" onclick="showOriginal()">
        ${art?artwork(art,true):`<img src="${d.pic}" fetchpriority="high" alt="${esc(d.alt||d.name)}">`}
      </button>${movieToggle(art)}
    </div>
    <div class="dock-origin"></div>
    <nav class="sections" aria-label="Im Rezept">
      <div class="section-bar">
        <button class="return" aria-label="Zurück zur Auswahl" onclick="closeRecipe()">${ico('Zurück')}</button>
        <button class="disclose" aria-label="Rezeptmenü" aria-expanded="false" aria-controls="chapter-links" onclick="toggleChapters()">
          <span class="live-facts">${readOnly?esc(d.cat):'<b data-live="time"></b><span data-live="qty"></span>'}</span>
          <span class="mini-title">${title}</span>${ico('Unten')}
        </button>
        <div id="chapter-links">
          <button onclick="backToOverview()">Überblick</button>
          ${sections.map(([key,label])=>`<button data-jump="${key}" onclick="${direct(key)}">${label}</button>`).join('')}
          <button class="aux" onclick="go('Merkliste')">Merkliste</button>
          <button class="aux" onclick="go('Backplan')">Backplan</button>
          <button class="aux" onclick="closeChapters();newTimer()">Timer einstellen</button>
        </div>
        ${readOnly?'':`<button class="pill outline save-recipe" onclick="saveRecipe()" aria-label="Merken" aria-describedby="saveHint">${ico('Merkliste')}<span>Merken</span></button>
          <span class="sr" id="saveHint">Speichert das Rezept mit deinen aktuellen Mengen und Einstellungen in der Merkliste.</span>
          <span class="sr" id="saveFeedback" role="status"></span>`}
        <button class="pill advance" data-to="${first}" onclick="jumpToSection(this.dataset.to)">${readOnly?'Lesen':'Anpassen'}</button>
      </div>
    </nav>
    ${readOnly?'':recipeHighlights(d)}`;
}
function backToOverview(){
  closeChapters();
  window.scrollTo({top:0,behavior:motion()});

}
function toggleChapters(){
  const button=app.querySelector('.disclose');
  button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded')!=='true'));
}
function closeChapters(){app.querySelector('.disclose')?.setAttribute('aria-expanded','false')}
document.addEventListener('click',e=>{if(!e.target.closest('.sections'))closeChapters()});
function showOriginal(){
  const item=data[idx];
  fullPhoto({src:item.pic,alt:item.alt||item.name});
}
function recipeHighlights(d){
  const size=d.bakeTimes || isCrepe(d) || (d.cat==='Pizza'&&!d.calzone);
  const items=[
    `<button type="button" class="story original" onclick="showOriginal()" aria-label="Rezeptfoto vergrößern">
      <img src="${d.pic}" alt="${esc(d.alt||d.name)}">
      <span class="story-text"><strong data-live="time"></strong><span data-live="description"></span></span>
      <span class="zoom">${ico('Zoom')}</span></button>`,
    `<div class="story measure">
      <h3>${size?'Die Größe.':'Die Menge.'}</h3>
      <div class="dimension"><div class="scale-face"><strong data-live="size"></strong><span data-live="unit"></span></div></div>
      <div class="quick-choices"></div>
    </div>`,
    `<div class="story shopping-story">
      <h3>Deine Zutaten.</h3>
      <div class="sample-list"></div>
      <button class="pill" onclick="jumpToSection('supply')">Alle Zutaten</button>
    </div>`
  ];
  if(d.steps.length)items.push(`<div class="story phases-story"><h3>Dein Fahrplan.</h3>
    <div class="clock-face">${Array.from({length:60},(_,i)=>`<i style="--angle:${6*i}deg"></i>`).join('')}
    <strong data-live="count"></strong><span>Phasen</span></div>
    <button class="pill" onclick="jumpToSection('route')">Zum Fahrplan</button></div>`);
  return `<section class="recipe-highlights">
    <div class="frame"><h2>Auf einen Blick.</h2>
      <button class="text-btn" onclick="jumpToSection('supply')">Zu den Zutaten ${ico('Weiter')}</button></div>
    ${deckMarkup(items,'Rezept-Highlights','story-deck')}
  </section>`;
}
function workStart(d,readOnly){
  const art=spotlight(d)?.[0];
  if(readOnly)return '<div id="work" class="frame reading-inner" tabindex="-1">';
  return `<div id="work" class="frame" tabindex="-1">
    <div class="work-art">
      <button class="side-photo ${art||'editorial'}" onclick="showOriginal()" aria-label="Originalfoto ansehen">
        ${art?artwork(art,false,false):`<img src="${d.pic}" loading="lazy" alt="${esc(d.alt||d.name)}">`}<span class="zoom">${ico('Zoom')}</span>
      </button>
      <h2>${esc(titleParts(d).title)}</h2><p data-live="summary"></p>
    </div>
    <div class="work-body">
      <div class="task-switch" role="group" aria-label="Rezeptbereiche">
        ${recipePanels(d).map(([id,label,icon])=>`<button data-panel="${id}" aria-controls="${id}" onclick="jumpToSection('${id}')">${ico(icon)}${label}</button>`).join('')}
      </div>`;
}
function workEnd(d,readOnly){
  if(readOnly)return '</div>';
  const list=matchingRecipes('',d.cat).filter(rec=>rec.i!==idx);
  return `<div id="next-panel"></div></div></div>
    ${list.length?`<section class="others"><div class="frame">
      <h2>${esc(d.cat==='Küche'?'Mehr aus der Küche.':d.cat==='Süßes'?'Mehr Süßes.':'Weitere '+familyNames[d.cat]+'.')}</h2>
      <div class="other-controls"><button class="circle" aria-label="Vorherige Rezepte" onclick="moveOthers(-1)">${ico('Zurück')}</button>
      <button class="circle" aria-label="Weitere Rezepte" onclick="moveOthers(1)">${ico('Weiter')}</button></div></div>
      <div class="other-rail">${list.map(({d,i})=>`<button class="other" onclick="openFeature(${i})">
        <img src="${d.pic}" loading="lazy" alt=""><strong>${esc(titleParts(d).title)}</strong><small>${esc(shortFacts(d))}</small></button>`).join('')}</div>
    </section>`:''}`;
}
function moveOthers(by){
  const rail=app.querySelector('.other-rail');
  rail.scrollBy({left:by*(rail.firstElementChild.offsetWidth+20),behavior:motion()});
}
function choosePanel(key,animate=true){
  const panels=recipePanels(data[idx]);
  if(!panels.some(([id])=>id===key)) key=panels[0][0];
  const changed=activePanel!==key;
  activePanel=key;
  for(const [id] of panels) {
    const section=document.getElementById(id);
    section.hidden=key!==id;
    app.querySelector(`[data-panel="${id}"]`)?.setAttribute('aria-pressed',String(key===id));
    const jump=app.querySelector(`[data-jump="${id}"]`);
    if(key===id)jump.setAttribute('aria-current','location');
    else jump.removeAttribute('aria-current');
  }
  if(changed&&animate&&canAnimateRecipe())document.getElementById(key).animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.22,.75,.19,1)'});
  const next=app.querySelector('#next-panel');
  if(!next)return;
  const actions={options:['supply','Zutaten ansehen'],supply:data[idx].steps.length?['route','Zum Fahrplan']:['method','Zur Anleitung'],route:['method','Zur Anleitung'],method:['options','Mengen anpassen']};
  const [id,label]=actions[key];
  next.innerHTML=`<button class="pill" onclick="jumpToSection('${id}')">${label} ${ico('Weiter')}</button>`;
  if(key==='route')syncSteps();
  updateBar();
}
function jumpToSection(id,animate=true){
  closeChapters();
  const work=app.querySelector('#work');
  work.dataset.started='yes';
  choosePanel(id,animate);
  work.scrollIntoView({block:'start',behavior:animate?motion():'instant'});
  if(!work.querySelector('.task-switch')?.contains(document.activeElement))document.getElementById(activePanel).focus({preventScroll:true});
  writeRecipeHistory();
}
function updateBar(){
  const bar=app.querySelector('.sections');
  if(!bar)return;
  const pinned=app.querySelector('.dock-origin').getBoundingClientRect().top<=12;
  bar.classList.toggle('pinned',pinned);
  if(!data[idx].ing.length) return;
  const work=app.querySelector('#work');
  // Keep the intended next step stable while the viewport scrolls or a control receives focus.
  if(work.getBoundingClientRect().top<180)work.dataset.started='yes';
  const within=work.dataset.started==='yes';
  const next=within?({options:'supply',supply:data[idx].steps.length?'route':'method',route:'method',method:'options'})[activePanel]:'options';
  const b=bar.querySelector('.advance');
  if(b.dataset.to===next)return;
  b.dataset.to=next;
  b.textContent=recipePanels(data[idx]).find(([id])=>id===next)[1];

}
function connectScroll(){
  let queued=false;
  const schedule=()=>{
    if(window.scrollY<=1)app.querySelector('#work')?.removeAttribute('data-started');
    if(queued)return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;if(idx>=0)updateBar()});
  };
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  pageCleanups.push(()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)});
  updateBar();schedule();
  if (!reducedPanelMotion.matches && window.IntersectionObserver) {
    const observer=new IntersectionObserver(entries=>{
      for (const e of entries) if(e.isIntersecting){
        e.target.classList.add('arrived');
        observer.unobserve(e.target);
      }
    },{rootMargin:'0px 0px -3% 0px'});
    app.querySelectorAll('.recipe-highlights>.frame,.story-deck,#work,.others,.other').forEach(el=>observer.observe(el));
    pageCleanups.push(()=>observer.disconnect());
  }
}


// The original input elements remain the source of truth. Every selection goes through
// their existing change handlers, including the special cases for glass pans and glazes.
function dispatchChoice(control,value){
  control.value=String(value);
  control.dispatchEvent(new Event('change',{bubbles:true}));
}
const choiceSheet=document.querySelector('#choices');
choiceSheet.addEventListener('click',e=>{if(e.target===choiceSheet)choiceSheet.close()});
function displaySheet(title,content){
  choiceSheet.innerHTML=`<div class="choice-sheet">
    <button class="circle close" aria-label="Schließen" onclick="this.closest('dialog').close()">${ico('Zu')}</button>
    <h2 id="choices-title">${esc(title)}</h2>${content}</div>`;
  choiceSheet.showModal();
  choiceSheet.scrollTop=0;
}
function chooseFrom(select,title){
  displaySheet(title,`<div class="choice-grid">${Array.from(select.options,(o,i)=>`<button type="button" aria-pressed="${o.selected}" data-index="${i}">${esc(o.text)}</button>`).join('')}</div>`);
  choiceSheet.querySelectorAll('[data-index]').forEach(button=>button.onclick=()=>{
    choiceSheet.close();
    dispatchChoice(select,select.options[+button.dataset.index].value);
  });
  const selected=choiceSheet.querySelector('[aria-pressed=true]');
  selected?.focus({preventScroll:true});
  if(selected&&selected.offsetTop+selected.offsetHeight>choiceSheet.clientHeight)choiceSheet.scrollTop=selected.offsetTop-choiceSheet.clientHeight/2;
}
function editWeight(field,title,unit){
  const round=field.getAttribute('step')==='1';
  displaySheet(title,`<form id="weight-form">
    <label class="mass-edit"><input type="text" inputmode="${round?'numeric':'decimal'}" aria-label="${esc(title)}" required autocomplete="off" enterkeyhint="done" value="${esc(field.value.replace('.',','))}"><span>${unit}</span></label>
    <p class="muted" role="alert"></p>
    <button class="pill" type="submit">Übernehmen</button></form>`);
  const control=choiceSheet.querySelector('input');
  control.focus();control.select();
  choiceSheet.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const value=Number(control.value.trim().replace(',','.'));
    if(!Number.isFinite(value)||value<1){
      choiceSheet.querySelector('[role=alert]').textContent='Gib mindestens 1 '+unit+' ein.';
      return;
    }
    choiceSheet.close();
    dispatchChoice(field,value);
  };
}
// One moving highlight per control. A drag only previews a choice. On release the
// existing button remains the single entry point for calculations and navigation.
function bindGlider(group){
  const buttons=[...group.querySelectorAll(':scope > button[aria-pressed]')];
  if(buttons.length<2)return;
  const vertical=group.classList.contains('stacked');
  const axis=vertical?'clientY':'clientX', cross=vertical?'clientX':'clientY';
  const start=vertical?'top':'left', size=vertical?'height':'width';
  let touch=null, suppressClick=false;
  group.classList.add('glider');
  function position(rect,origin){
    const s=group.style;
    s.setProperty('--thumb-x',(rect.left-origin.left)+'px');
    s.setProperty('--thumb-y',(rect.top-origin.top)+'px');
    s.setProperty('--thumb-w',rect.width+'px');
    s.setProperty('--thumb-h',rect.height+'px');
  }
  function sync(){
    if(touch?.moving)return;
    const active=buttons.find(b=>b.getAttribute('aria-pressed')==='true');
    const origin=group.getBoundingClientRect();
    if(!origin.width)return;
    if(active)position(active.getBoundingClientRect(),origin);
    group.classList.toggle('has-choice',!!active);
  }
  sync();
  const selection=new MutationObserver(sync);
  selection.observe(group,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  const resize=new ResizeObserver(sync);
  buttons.forEach(b=>resize.observe(b));
  pageCleanups.push(()=>{selection.disconnect();resize.disconnect()});

  group.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const i=buttons.indexOf(e.target);
    if(i===-1)return;
    const prev=vertical?'ArrowUp':'ArrowLeft', next=vertical?'ArrowDown':'ArrowRight';
    const target=({[prev]:i-1,[next]:i+1,Home:0,End:buttons.length-1})[e.key];
    if(!Number.isInteger(target))return;
    e.preventDefault();
    const button=buttons[(target+buttons.length)%buttons.length];
    button.focus({preventScroll:true});
    button.click();
  });

  group.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||touch)return;
    suppressClick=false;
    const button=e.target.closest('button');
    if(!buttons.includes(button)||button.disabled)return;
    const rects=buttons.map(b=>b.getBoundingClientRect());
    const from=rects[buttons.indexOf(button)];
    // Keep the grab point under the finger even when the labels differ in width.
    const grip=Math.max(.12,Math.min(.88,(e[axis]-from[start])/from[size]));
    touch={id:e.pointerId,x:e[axis],y:e[cross],moving:false,origin:group.getBoundingClientRect(),
      rects,anchors:rects.map(r=>r[start]+grip*r[size])};
    if(button.hasPointerCapture?.(e.pointerId)===false && e.isTrusted)button.setPointerCapture(e.pointerId);
  });
  function track(e){
    if(!touch||touch.id!==e.pointerId)return;
    const x=e[axis], d=Math.abs(x-touch.x), across=Math.abs(e[cross]-touch.y);
    if(!touch.moving){
      if(Math.max(d,across)<5)return;
      if(across>d){touch=null;suppressClick=true;return}
      touch.moving=true;
      group.classList.add('dragging','has-choice');
    }
    const {anchors,rects,origin}=touch;
    let i=0;
    while(i<anchors.length-2&&x>anchors[i+1])i++;
    const t=Math.max(0,Math.min(1,(x-anchors[i])/(anchors[i+1]-anchors[i])));
    const rect={};
    for(const k of ['left','top','width','height'])rect[k]=rects[i][k]+t*(rects[i+1][k]-rects[i][k]);
    position(rect,origin);
    const target=buttons[t<.5?i:i+1];
    if(touch.target!==target){
      touch.target?.classList.remove('preview');
      touch.target=target;
      target.classList.add('preview');
    }
  }
  function finish(e){
    if(!touch||touch.id!==e.pointerId)return;
    const drag=touch;
    touch=null;
    if(!drag.moving)return;
    suppressClick=true;
    group.classList.remove('dragging');
    drag.target?.classList.remove('preview');
    if(e.type==='pointerup'&&drag.target?.getAttribute('aria-pressed')!=='true'){
      drag.target.focus({preventScroll:true});
      drag.target.click();
    }
    sync();
  }
  group.addEventListener('pointermove',track);
  group.addEventListener('pointerup',e=>{track(e);finish(e)});
  group.addEventListener('pointercancel',finish);
  group.addEventListener('lostpointercapture',finish);
  // Safari can send a follow-up click to the button that captured the pointer.
  group.addEventListener('click',e=>{
    if(!suppressClick||e.detail===0)return;
    suppressClick=false;
    e.preventDefault();
    e.stopImmediatePropagation();
  },true);
}


function enhanceSelect(select){
  const label=select.closest('label');
  const title=label.firstChild.textContent.trim().replace(' (in %)','').replace(' (g)','');
  const group=document.createElement('div');
  group.className='preference';
  const labels=Array.from(select.options,o=>o.text);
  const compact=labels.length<=3;
  const long=labels.some(text=>text.length>17);
  if(compact){
    group.innerHTML=`<h3>${esc(title)}</h3><div role="group" aria-label="${esc(title)}" class="segments ${long?'stacked':''}">
      ${labels.map((n,i)=>`<button type="button" data-option="${i}">${esc(n)}${long?ico('Haken'):''}</button>`).join('')}</div>`;
    group.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{
      const option=select.options[+b.dataset.option];
      if(!option.selected)dispatchChoice(select,option.value);
    });
  }else{
    group.innerHTML=`<button type="button" class="open-choices" aria-haspopup="dialog">
      ${title.includes('Hydration')?ico('Tropfen'):''}<span>${esc(title)}</span><strong></strong>${ico('Auswahl')}</button>`;
    group.querySelector('button').onclick=()=>chooseFrom(select,title);
  }
  label.hidden=true;
  label.after(group);
  group.syncValue=()=>{
    if(compact)group.querySelectorAll('[data-option]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===select.selectedIndex)));
    else group.querySelector('strong').textContent=select.selectedOptions[0]?.text||'';
  };
}
function enhanceMass(field){
  const label=field.closest('label'), title=label.firstChild.textContent.trim().replace(/\s*\((g|ml)\)/,'');
  const unit=label.textContent.includes('(ml)')?'ml':'g';
  const button=document.createElement('button');
  button.className='mass-button';
  button.type='button';
  button.setAttribute('aria-haspopup','dialog');
  button.innerHTML=`<span>${esc(title.replace('Wunschgewicht pro','Gewicht pro'))}</span><strong></strong>${ico('Stift')}`;
  button.onclick=()=>editWeight(field,title,unit);
  button.syncValue=()=>{button.querySelector('strong').textContent=fmt(Number(field.value))+' '+unit};
  label.hidden=true;
  label.after(button);
}
function adjustQuantity(by){
  const d=data[idx];
  const next=by>0?(qty<1?1:qty+1):(qty===1&&hasPortionPresets(d) ? 0.5 : qty-1);
  if(next>0&&next<=Number.MAX_SAFE_INTEGER)setQuantity(next,app.querySelector('.quantity-picker'));
}
function qtyButton(by){
  return `<button type="button" class="circle amount-step" aria-label="${by<0?'Menge verringern':'Menge erhöhen'}" data-by="${by}" onclick="adjustQuantity(${by})">${ico(by<0?'Minus':'Plus')}</button>`;
}
function presetTitle(group){
  const title=group.getAttribute('aria-label')||'';
  return title.replace(' auswählen','').replace('Pesto zubereiten','Zubereitung').replace('Calzone zubereiten','Zubereitung');
}
function enhanceOptions(){
  const controls=app.querySelector('#options');
  const field=controls.querySelector('.quantity-field');
  if(field){
    const picker=field.querySelector('details');
    const stepper=document.createElement('div');
    stepper.className='stepper';
    picker.before(stepper);
    stepper.innerHTML=qtyButton(-1)+qtyButton(1);
    stepper.lastElementChild.before(picker);
    picker.querySelector('summary').insertAdjacentHTML('beforeend',ico('Auswahl'));
  }
  controls.querySelectorAll('input[type=number]').forEach(enhanceMass);
  controls.querySelectorAll('select').forEach(enhanceSelect);
  controls.querySelectorAll('.cake-presets').forEach(group=>{
    const title=presetTitle(group);
    if(title&&!group.closest('fieldset'))group.insertAdjacentHTML('beforebegin',`<h3 class="preset-label">${esc(title)}</h3>`);
    if(!group.querySelector('small')){
      group.classList.add('segments');
      return;
    }
    group.classList.add('sizes');
    const d=data[idx];
    group.querySelectorAll('button').forEach((b,i)=>{
      const symbol=d.bakeTimes?'Kuchen':isLoafBread(d)?'Brot':d.cat==='Pizza'?'Pizza':d.cat==='Küche'?'Küche':'Maß';
      b.insertAdjacentHTML('afterbegin',ico(symbol));
      b.style.setProperty('--icon-size',(22+i*4)+'px');
      // Keep original labels and units intact, even on a narrow phone.
      const label=b.querySelector('strong');
      label.innerHTML=label.innerHTML.replace(' · ','<br>');
    });
  });
}
function quickControls(d){
  const source=app.querySelector('.sizes');
  const target=app.querySelector('.quick-choices');
  if(source && !isLoafBread(d) && !hasPortionPresets(d)){
    const buttons=[...source.querySelectorAll('button')];
    buttons.forEach(b=>{
      const twin=document.createElement('button');
      const label=b.querySelector('strong').textContent;
      twin.textContent=b.dataset.crepeDiameter?b.dataset.crepeDiameter+' cm':label.includes('Ø')?label.slice(label.indexOf('Ø')):label.slice(0,1);
      twin.onclick=()=>b.click();
      twin.syncValue=()=>twin.setAttribute('aria-pressed',b.getAttribute('aria-pressed'));
      target.append(twin);
    });
  }else if(app.querySelector('.quantity-picker')){
    target.innerHTML=qtyButton(-1)+qtyButton(1);
  }else{
    target.innerHTML='<button class="pill">Menge ändern</button>';
    target.firstElementChild.onclick=()=>app.querySelector('#options .mass-button,#options .open-choices')?.click();
  }
}
function refreshBiga(){
  const d=data[idx];
  const before=app.querySelector('.biga');
  const dateFocus=before.contains(document.activeElement);
  before.outerHTML=bigaPanel();
  enhanceSelect(app.querySelector('.biga select'));
  app.querySelector('#steps').innerHTML=recipeStepMarkup(d);
  if(dateFocus)app.querySelector('.biga input').focus({preventScroll:true});
}
function liveText(key,value){
  app.querySelectorAll(`[data-live="${key}"]`).forEach(el=>{
    const next=String(value);
    if(el.textContent!==next)el.textContent=next;
  });
}
function updateLive(){
  const d=data[idx];
  if(!d?.ing.length)return;
  app.querySelectorAll('.preference,.mass-button,.quick-choices button').forEach(el=>el.syncValue?.());
  app.querySelectorAll('.amount-step').forEach(b=>{
    b.disabled=b.dataset.by==='-1'?qty<=(hasPortionPresets(d) ? 0.5 : 1):qty>=Number.MAX_SAFE_INTEGER;
  });
  const count=app.querySelectorAll('#steps .step').length;
  const lines=app.querySelectorAll('#ingredients .row');
  const ingredients=lines.length+' Zutaten';
  const howLong=hasRollStockgareChoice(d)?(rollStockgareCold?'16 h':'9 h'):titleParts(d).time;
  const unit=hasPortionPresets(d)||d.salad||d.udon||d.pesto?(qty===1?'Portion':'Portionen'):d.cat==='Pizza'&&!d.calzone?(qty===1?'Pizza':'Pizzen'):isLoafBread(d)?(qty===1?'Brot':'Brote'):d.bakeTimes?'Kuchen':d.briocheVariants?(qty===1?'Bun':'Buns'):'Stück';
  const onlyWeight=d.ganache||(d.baseMass&&!d.tzatziki);
  const single=isPanini(d)?fmt(qty)+(qty>1?' Bleche':' Blech'):onlyWeight?fmt(weight)+(d.ganache?' ml':' g'):fmt(qty)+' '+unit;
  const mass=app.querySelector('.mass-button strong')?.textContent;
  const total=single+(mass&&!onlyWeight?' à '+mass:'');
  liveText('time',howLong||ingredients);
  liveText('qty',total);
  liveText('description',[howLong?ingredients:'',count?count+' Phasen':total].filter(Boolean).join(' · '));
  liveText('count',count);
  liveText('summary',savedSummary(d,currentRecipeSettings()));
  const diameter=d.bakeTimes?(d.loaf?cakePreset(d,weight)?.label:cakePreset(d,weight)?.diameter):isCrepe(d)?crepeDiameter:d.cat==='Pizza'&&!d.calzone?pizzaSizes(d).find(s=>s.grams===weight)?.diameter:null;
  const grams=onlyWeight||(!diameter&&app.querySelector('.sizes [data-preset-weight]'));
  liveText('size',diameter||fmt(grams?weight:qty));
  const sizeLabel=app.querySelector('.scale-face strong');
  sizeLabel.style.setProperty('--digits',Math.max(3,sizeLabel.textContent.length));
  liveText('unit',diameter?(d.loaf?'Kastenform':'cm Durchmesser'):grams?(d.ganache?'ml':'g'):unit);
  const sample=app.querySelector('.sample-list');
  sample.innerHTML=[...lines].slice(0,3).map(row=>`<div><span>${esc(row.querySelector('label').firstChild.textContent)}</span><strong>${esc(row.querySelector('strong').textContent)}</strong></div>`).join('');
  updateGathered();
}
function updateGathered(){
  const checked=app.querySelectorAll('#ingredients input:checked').length,total=app.querySelectorAll('#ingredients input').length;
  const out=app.querySelector('#gathered');
  if(!out)return;
  out.style.setProperty('--ratio',100*checked/total+'%');
  out.textContent=checked+' von '+total;
  out.setAttribute('aria-label',checked+' von '+total+' Zutaten abgehakt');
}


let overview=false, phaseIndex=0;
function phaseMarkup(name,duration,note,i){
  const done=checks.has(i);
  return `<article class="step" data-step="${i}">
    <div class="phase-top"><span class="phase-number"></span>
      <label class="phase-done"><input type="checkbox" ${done?'checked':''} onchange="toggle(${i},this.checked)" aria-label="${esc(bakingStepLabel(name))}"><span>Erledigt</span></label>
    </div>
    <div class="recipe-step-copy"><h3>${bakingHelpMarkup(bakingStepLabel(name))}</h3>
      ${duration?`<strong class="phase-duration">${esc(duration.replace(/(\d)(min|h|std)/gi,'$1 $2'))}</strong>`:''}
      ${note?`<p>${bakingHelpMarkup(note,name)}</p>`:''}</div>
    ${duration?`<button class="step-timer pill" onclick="startFrom('${esc(duration)}')">${ico('Timer')} Timer</button>`:''}
  </article>`;
}
function switchStepView(){
  overview=!overview;
  syncSteps();
}
function movePhase(i,instant=false){
  const box=app.querySelector('#steps');
  if(!box?.children.length)return;
  phaseIndex=Math.min(Math.max(0,i),box.children.length-1);
  box.scrollTo({left:box.children[phaseIndex].offsetLeft-box.children[0].offsetLeft,behavior:instant?'instant':motion()});
  markPhase(phaseIndex);
}
function markPhase(i){
  phaseIndex=i;
  const nav=app.querySelector('#step-nav');
  if(!nav?.firstElementChild)return;
  nav.querySelector('.prev').disabled=i===0;
  nav.querySelector('.next').disabled=i===app.querySelector('#steps').children.length-1;
  nav.querySelector('output').textContent=(i+1)+' / '+app.querySelector('#steps').children.length;
}
function syncSteps(){
  const box=app.querySelector('#steps');
  if(!box)return;
  box.classList.toggle('overview',overview);
  const items=[...box.children];
  items.forEach((card,i)=>{card.querySelector('.phase-number').textContent='Schritt '+(i+1)+' von '+items.length});
  const toggle=app.querySelector('#step-view');
  toggle.innerHTML=overview?'Einzeln '+ico('Alle'):'Alle Schritte '+ico('Liste');
  const nav=app.querySelector('#step-nav');
  nav.hidden=overview;
  nav.innerHTML=`<button class="circle prev" aria-label="Vorheriger Schritt" onclick="movePhase(phaseIndex-1)">${ico('Zurück')}</button>
      <output></output><button class="circle next" aria-label="Nächster Schritt" onclick="movePhase(phaseIndex+1)">${ico('Weiter')}</button>`;
  if(!overview)movePhase(phaseIndex,true);
}
function bindSteps(){
  const box=app.querySelector('#steps');
  if(!box)return;
  overview=false;
  phaseIndex=Math.max(0,[...box.children].findIndex(x=>!x.querySelector('input').checked));
  box.addEventListener('scroll',()=>{
    if(overview||!box.children[1]||box.clientWidth===0)return;
    const i=Math.round(box.scrollLeft/(box.children[1].offsetLeft-box.children[0].offsetLeft));
    if(i!==phaseIndex&&box.children[i])markPhase(i);
  },{passive:true});
  box.addEventListener('change',e=>{
    if(!overview&&e.target.checked&&phaseIndex<box.children.length-1){
      const initial=phaseIndex;
      const after=setTimeout(()=>{
        if(box.isConnected&&initial===phaseIndex&&!overview&&e.target.checked&&activePanel==='route')movePhase(initial+1);
      },510);
      pageCleanups.push(()=>clearTimeout(after));
    }
  });
  box.addEventListener('keydown',e=>{
    if(overview||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    movePhase(phaseIndex+(e.key==='ArrowRight'?1:-1));
    box.children[phaseIndex].querySelector('input').focus({preventScroll:true});
  });
  syncSteps();
}
function bindDetailView(){
  const d=data[idx];
  document.title=titleParts(d).title+' · Pizza, Brot & mehr';
  if(d.ing.length){
    enhanceOptions();
    const temp=app.querySelector('.biga select');
    if(temp)enhanceSelect(temp);
    quickControls(d);
    bindSteps();
    updateLive();
    bindDeck(app.querySelector('.story-deck'));
    const changed=new MutationObserver(records=>{
      if(!app.querySelector('#work'))return;
      if(records.some(r=>r.target.id==='steps')){phaseIndex=0;syncSteps()}
      updateLive();
      // Never replace the collection's history entry during initial recipe rendering.
      if(history.state?.manufaktur?.index===idx)writeRecipeHistory();
    });
    app.querySelectorAll('#ingredients,#steps,#quantity-value').forEach(el=>changed.observe(el,{childList:true}));
    app.querySelectorAll('#options .cake-presets').forEach(el=>changed.observe(el,{subtree:true,attributes:true,attributeFilter:['aria-pressed']}));
    pageCleanups.push(()=>changed.disconnect());
    app.querySelector('#ingredients').addEventListener('change',updateGathered);
    app.querySelector('#ingredients').addEventListener('click',e=>{
      if(e.target.closest('label,input'))return;
      e.target.closest('.row')?.querySelector('input').click();
    });
  }
  choosePanel(activePanel,false);
  app.querySelectorAll('.task-switch,.segments,.sizes,.quick-choices').forEach(bindGlider);
  connectMovies();
  connectScroll();
  if(d.ing.length) designNotes();
  app.querySelector('#method').addEventListener('click',e=>{
    if(e.target.matches('img')&&!e.target.closest('a,button'))fullPhoto(e.target);
  });
}

// Make long technical notes easy to scan while retaining every original paragraph.
function designNotes(){
  const method=app.querySelector('#method');
  const notes=[...method.querySelectorAll('p.note')];
  for(const p of notes){
    const text=p.textContent.trim();
    if(/^(?:->|>)\s/.test(text))p.classList.add('note-point');
    if((text.length<96&&text.endsWith(':'))||/^Caputo |^Vorteig$/.test(text))p.classList.add('note-topic');
  }
  const divider=notes.find(p=>p.textContent.trim()==='Caputo Pizzamehlsorten');
  if(!divider)return;
  const guide=document.createElement('details');
  guide.className='flour-tips';
  const heading=document.createElement('summary');
  heading.textContent=divider.textContent;
  guide.append(heading);
  const rest=notes.slice(notes.indexOf(divider)+1);
  guide.append(...rest);
  divider.replaceWith(guide);
}
