// UI for John's recipe collection. Quantities, plan and recipe data live in app.js.
'use strict';
const shapes = {
  Rezepte:'M3 5.2c3.4-1.6 6.4-1.4 9 .6 2.6-2 5.6-2.2 9-.6v14c-3.4-1.6-6.4-1.4-9 .6-2.6-2-5.6-2.2-9-.6ZM12 6v13.5',
  Einkaufsliste:'M3 9h18l-1.9 10a2 2 0 0 1-2 1.5H6.9a2 2 0 0 1-2-1.5ZM7.4 9 11 3m5.6 6L13 3M9 13l.4 4m5.6-4-.4 4',
  Backplan:'M6 4.5h12a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3ZM3 10h18M8 3v4m8-4v4M8 14h.2m3.7 0h.2m3.7 0h.2M8 17.5h.2m3.7 0h.2',
  Tipps:'M9 17c0-3.1-3.8-4.1-3.8-8A6.8 6.8 0 0 1 18.8 9c0 3.9-3.8 4.9-3.8 8ZM10 20.5h4M9 9a3 3 0 0 1 3-3',
  Merkliste:'M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5L5 21Z',
  Alle:'M5 3h3.5A1.5 1.5 0 0 1 10 4.5v4A1.5 1.5 0 0 1 8.5 10h-4A1.5 1.5 0 0 1 3 8.5v-4A1.5 1.5 0 0 1 4.5 3ZM15.5 3h4Q21 3 21 4.5v4Q21 10 19.5 10h-4Q14 10 14 8.5v-4Q14 3 15.5 3ZM4.5 14h4Q10 14 10 15.5v4Q10 21 8.5 21h-4Q3 21 3 19.5v-4Q3 14 4.5 14ZM15.5 14h4Q21 14 21 15.5v4Q21 21 19.5 21h-4Q14 21 14 19.5v-4Q14 14 15.5 14Z',
  Liste:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
  Pizza:'M2.8 20.1 7.6 4a1.6 1.6 0 0 1 2-1c6.3 1.6 10 5.6 11.6 11.6a1.6 1.6 0 0 1-1 2l-16 4.6q-1.8.5-1.4-1.1ZM7 6.4c5.3.8 9.9 5.3 10.7 10.7M9 15h.2m3.1-3.2h.1M6.7 9.9a2 2 0 0 1-1.3 4',
  Brot:'M2.5 15C2.5 10 8 5 15.2 5 19 5 22 8 21.5 11.8 20.7 18 15 19.4 9.4 19.4 5 19.4 2.5 18.4 2.5 15ZM6.5 8.5q2.2 0 3.4 3.5m.5-6q2.6.1 3.6 3.8m1-4.7q2 1.1 2.5 3.3',
  Brötchen:'M2 14c0-4.2 4.2-9 10-9s10 4.8 10 9c0 3.9-3.3 5-10 5S2 17.9 2 14ZM6 10c6.3 3.2 8.2-4 13-2M9 5.8q5.4 3.4 6 8.2M5.5 14.6h.1m3.5 1h.1m9-3.2h.1',
  Süßes:'M5.1 12.5 7 20a1.3 1.3 0 0 0 1.3 1h7.4a1.3 1.3 0 0 0 1.3-1l1.9-7.5M9.6 12.5l.8 5.4m4-5.4-.8 5.4M5 12.5a3 3 0 0 1 0-5.9c-.2-2.3 3.3-4.4 5.6-2.5 2-2.9 7-1.5 7.1 2 4.7-.5 5.8 6.4 1.3 6.4Z',
  Kuchen:'M3 19.5V10l12-5c3.6.2 6 2 6 5v9.5ZM3 10h18M3 15c3.3-3 5.8 2.7 9 0s5.8 2.7 9 0M14 5V2',
  Küche:'M2 11h20c-.7 5-4 8.5-10 8.5S2.7 16 2 11ZM8 21h8M7 7.6c-2-2 1.7-3 0-5M12 7.6c-2-2 1.7-3 0-5M17 7.6c-2-2 1.7-3 0-5',
  Wissen:'M4 18.7V6a3 3 0 0 1 3-3h12v18H6.4a2.3 2.3 0 0 1 0-4.6H19M8.5 7.5h6M8.5 11h4M17 16.4V21',
  Setup:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  Uhr:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6.7v5.6l3.8 2.2',
  Timer:'M20 13.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM9.7 2h4.6M12 2v3.5m6.3 2.2 1.9-2.1M12 13.5l3-3.2',
  Suche:'M17.5 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5.5 5.5',
  Mond:'M20.9 14.3A9.1 9.1 0 1 1 9.7 3.1a8.3 8.3 0 0 0 11.2 11.2Z',
  Sonne:'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42',
  Weiter:'m9 5 7 7-7 7', Zurück:'m15 5-7 7 7 7', Pfeil:'M4 12h15m-6-6 6 6-6 6',
  Zu:'m6 6 12 12M6 18 18 6', Haken:'m4 12 5 5L20 6',
  Feuer:'M12 22c5 0 8.3-3.4 8.3-8 0-4-2.2-7.7-7.7-12 .5 5.5-3.3 6.7-4.3 10.8A6.3 6.3 0 0 1 6 8c-5.3 7.1-1.1 14 6 14Z',
  Zutaten:'M8 9V7a4 4 0 1 1 8 0v2m-11-2h14l1.2 12A2 2 0 0 1 18 21H6a2 2 0 0 1-2.2-2Z',
  Phasen:'M9.5 5.5H21M9.5 12H21M9.5 18.5H21M2 5l1.4 1.5 2.4-3M2 12l1.4 1.5 2.4-3M2 19l1.4 1.5 2.4-3',
  Zoom:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
};
function ico(name) {
  return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="${shapes[name] || shapes.Brot}"/></svg>`;
}

function readPreference(key) {
  try { return localStorage.getItem('sandbox:' + key); } catch { return null; }
}
function setPreference(key, value) {
  try { localStorage.setItem('sandbox:' + key, value); } catch {}
}
function setTheme(dark) {
  const button = document.querySelector('#theme');
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#111113' : '#f5f5f7';
  button.innerHTML = ico(dark ? 'Sonne' : 'Mond');
  button.title = dark ? 'Helle Ansicht' : 'Dunkle Ansicht';
  button.setAttribute('aria-label', button.title);
  setPreference('theme', document.documentElement.dataset.theme);
}

let toastTimeout;
function notifyUser(text) {
  const toast = document.querySelector('#toast');
  toast.textContent = text;
  toast.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 2600);
}

function newTimer() {
  if (hasTimerRoom()) chooseTimerDuration(10, 10);
  else notifyUser('Alle fünf Timer sind belegt.');
}

function navUI() {
  const markup = ['Rezepte','Einkaufsliste','Backplan','Tipps','Merkliste'].map(m=>
    `<button type="button" ${mode===m?'aria-current="page"':''} onclick="go('${m}')">${ico(m)}<span>${m}</span></button>`).join('');
  document.querySelector('#wide-nav').innerHTML = markup;
  document.querySelector('#bottomnav').innerHTML = markup;
  document.body.dataset.mode = mode;
}
document.querySelector('#timer-new').innerHTML = ico('Timer');
document.querySelector('#find-recipe').innerHTML = ico('Suche');
document.querySelector('#picture button').innerHTML = ico('Zu');
setTheme(document.documentElement.dataset.theme === 'dark');


// Keep the stored recipe names intact and show times only once in the galleries.
function titleParts(recipe) {
  const match = recipe.name.match(/\s*(?:\((\d+(?:-\d+)?h(?:\d+m)?(?: & \d+h)?)\)| - (\d+h\d+m))$/);
  let title = match ? recipe.name.slice(0, match.index) : recipe.name;
  let time = match?.[1] || match?.[2];
  if (recipe.name === 'Paninis (Mini-Brötchen 3h)') {
    title = 'Paninis (Mini-Brötchen)';
    time = '3h';
  }
  if (time) time = time.replace('-', '–').replace(/h(\d+)m/g,' h $1 min').replace(/(\d)h/g,'$1 h');
  return {title, time};
}

function meta(item, details = false) {
  const {time} = titleParts(item);
  const items = [];
  if (time) items.push(['Uhr', time]);
  if (item.ing.length && (!time || details)) items.push(['Zutaten',item.ing.length+' Zutaten']);
  if (item.steps.length && (details || !time)) {
    const n = item.steps.length - (hasRollStockgareChoice(item) ? 1 : 0);
    items.push(['Phasen',n+' Phasen']);
  }
  if (!items.length) items.push(['Wissen','Nachschlagen']);
  return items.map(([id,label])=>`<span>${ico(id)}${esc(label)}</span>`).join('');
}

const spotlightRecipes = [
  'Pizza Neapolitanisch (24-72h)', 'Brioche Burger Buns (3h)',
  'Sauerteigbrot (15h)', 'Bienenstich mit Vanillecreme'
];
let feature = 0;
let listLayout = readPreference('layout') === 'list';

function spotlight() {
  const options = spotlightRecipes.map(name=>data.findIndex(r=>r.name===name)).filter(i=>i>=0);
  if (!options.length) return '';
  const slides = options.map((id,k)=>{
    const d = data[id];
    const {title} = titleParts(d);
    const heading = esc(title).replace(/^(Pizza|Brioche|Bienenstich) /, '$1<br>');
    return `<article class="scene" data-slide="${k}" ${k===feature?'':'inert aria-hidden="true"'}>
      <img class="cover" ${k===feature?'src':'data-src'}="${k===0?'assets/titel.webp':d.pic}" alt="" ${k===feature?'fetchpriority="high"':''}>
      <div class="scene-copy">
        <p class="eyebrow">${ico('Feuer')} Im Fokus</p>
        <h2>${heading}</h2>
        <div class="facts">${meta(d,true)}</div>
        <button class="explore" type="button" onclick="openFeature(${id})"
          aria-label="Zum Rezept – ${esc(d.name)}">Zum Rezept ${ico('Pfeil')}</button>
      </div>
    </article>`;
  }).join('');
  return `<section class="spotlight" aria-label="Ausgewählte Rezepte" aria-roledescription="Karussell">
    <div class="slides" aria-live="polite">${slides}</div>
    <div class="page-dots">${options.map((id,k)=>`<button aria-label="${esc(data[id].name)} anzeigen" aria-pressed="${feature===k}" onclick="showFeature(${k})"></button>`).join('')}</div>
    <div class="arrows">
      <button class="circle" aria-label="Vorheriges Rezept" onclick="showFeature(feature-1)">${ico('Zurück')}</button>
      <button class="circle" aria-label="Nächstes Rezept" onclick="showFeature(feature+1)">${ico('Weiter')}</button>
    </div>
  </section>`;
}
function showFeature(index) {
  const slides = app.querySelectorAll('.scene');
  if (!slides.length) return;
  feature = (index + slides.length) % slides.length;
  slides.forEach((s,k)=>{
    const current = k === feature;
    s.inert = !current;
    s.setAttribute('aria-hidden',String(!current));
    const img = s.querySelector('img');
    if (current && !img.hasAttribute('src')) img.src = img.dataset.src;
  });
  app.querySelectorAll('.page-dots button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===feature)));
  writeRecipeHistory();
}
function openFeature(id) {
  openRecipe(id, undefined, null, true, true);
}

function attachCarousel() {
  const area = app.querySelector('.spotlight');
  if (!area) return;
  let start;
  area.addEventListener('touchstart', event=>{
    start = event.touches.length===1 ? event.touches[0] : null;
  }, {passive:true});
  area.addEventListener('touchend', event=>{
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx)>44 && Math.abs(dx)>1.5*Math.abs(dy)) showFeature(feature + (dx<0 ? 1 : -1));
    start=null;
  }, {passive:true});
  area.addEventListener('keydown', event=>{
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showFeature(feature+(event.key==='ArrowRight' ? 1 : -1));
    area.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  });
}

function updateSearch(input) {
  q = input.value;
  tiles();
  writeRecipeHistory();
}

function focusSearch(){
  if (!app.querySelector('.home-search')) {
    if (idx>=0 && mode==='Rezepte') {
      writeRecipeHistory();
      cat='Alle'; q=''; home(); writeRecipeHistory(true);
    } else go('Rezepte');
  }
  const input = app.querySelector('.home-search');
  input.focus({preventScroll:true});
  input.select();
  app.querySelector('.collection').scrollIntoView({block:'start'});
}
document.addEventListener('keydown',event=>{
  if (event.key!=='/' || event.ctrlKey || event.altKey || event.metaKey ||
      document.querySelector('dialog[open]') || event.target.closest('input,select,textarea,[contenteditable]')) return;
  event.preventDefault();
  focusSearch();
});

function home(){
  stopRecipeTransition();
  recipeReturn = null;
  idx = -1;
  syncScreenWakeLock();
  navUI();
  app.className='frame';
  if(mode!=='Backplan') bakePlanner.refreshReminder();
  if(mode==='Merkliste') return renderSavedRecipes();
  if(mode==='Einkaufsliste') return renderShoppingList();
  if(mode==='Backplan') return bakePlanner.render();
  app.classList.add('gallery');
  app.innerHTML=`${mode==='Rezepte'?spotlight():''}
    <section class="collection" aria-labelledby="gallery-title">
      <div class="collection-top">
        <h1 id="gallery-title">${mode==='Tipps'?'Tipps & Wissen':'Rezepte'}</h1>
        <div class="find">${ico('Suche')}
          <input type="search" class="home-search" aria-label="Rezepte suchen" autocomplete="off"
            placeholder="Rezept suchen" value="${esc(q)}" oninput="updateSearch(this)" enterkeyhint="search">
        </div>
        <div class="switch" role="group" aria-label="Darstellung">
          <button type="button" aria-label="Rasteransicht" aria-pressed="${!listLayout}" onclick="changeLayout(false)">${ico('Alle')}</button>
          <button type="button" aria-label="Listenansicht" aria-pressed="${listLayout}" onclick="changeLayout(true)">${ico('Liste')}</button>
        </div>
      </div>
      <nav class="categories" aria-label="Kategorien">
        ${['Alle',...recipeCategories].map(c=>`<button type="button" aria-pressed="${cat===c}"
          onclick="changeCategory('${c}')">${ico(c)}${c}</button>`).join('')}
      </nav>
      <div id="match-count" class="sr" role="status"></div>
      <div class="grid" id="tiles"></div>
    </section>
    <footer class="signature">Pizza, Brot &amp; mehr <span>by John</span></footer>`;
  attachCarousel();
  tiles();
  revealCategory();
}

function revealCategory() {
  const rail=app.querySelector('.categories');
  const current=rail.querySelector('[aria-pressed="true"]');
  if (current) rail.scrollLeft=current.offsetLeft - (rail.clientWidth-current.clientWidth)/2;
}

function changeCategory(category){
  cat=category;
  const rail=app.querySelector('.categories');
  [...rail.children].forEach(b=>b.setAttribute('aria-pressed', String(b.textContent.trim()===cat)));
  revealCategory();
  tiles();
  const top = app.querySelector('.collection');
  if (cat==='Alle' && !q) window.scrollTo({top:0, behavior:'instant'});
  else top.scrollIntoView({block:'start'});
  writeRecipeHistory();
}
function changeLayout(list) {
  listLayout=list;
  setPreference('layout',list?'list':'grid');
  app.querySelectorAll('.switch button').forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===list)));
  app.querySelector('#tiles').classList.toggle('as-list',list);
}
function clearFilters() {
  q='';
  app.querySelector('.home-search').value='';
  changeCategory('Alle');
}
function tiles(){
  const target=document.querySelector('#tiles');
  const showcase=app.querySelector('.spotlight');
  if (showcase) showcase.hidden=cat!=='Alle'||!!q.trim();
  const entries = recipeTilesInOrder().filter(({d})=>
    (d.cat===cat || (cat==='Alle' && d.cat!=='Setup')) && d.name.toLocaleLowerCase('de-DE').includes(q.trim().toLocaleLowerCase('de-DE')));
  // Show different categories together. A selected category keeps its original order.
  if(cat==='Alle' && !q.trim()) {
    const opening=['Pizza Pan Amerikanisch (4h30m)','Sauerteigbrot (12-20h)','Brioche Burger Buns (3h)','Erdbeerkuchen mit klarem Tortenguss'];
    const order = d => opening.includes(d.name) ? opening.indexOf(d.name) : opening.length;
    entries.sort((a,b)=>order(a.d)-order(b.d));
  }
  target.classList.toggle('as-list',listLayout);
  app.querySelector('#match-count').textContent=entries.length+' Treffer';
  target.innerHTML=entries.map(({d,i},position)=>{
    const {title} = titleParts(d);
    const saved=savedRecipes.some(entry=>d.name===entry.name);
    const bookmark= !['Setup','Wissen'].includes(d.cat) ?
      `<button type="button" class="quick circle" onclick="bookmarkMenu(${i})" aria-label="${esc(d.name)} – Merkliste"
        aria-haspopup="dialog" data-saved="${saved}">${ico('Merkliste')}</button>` : '';
    return `<article class="tile" data-recipe-index="${i}">
      <button type="button" class="tile-open" onclick="openRecipe(${i})" aria-label="${esc(d.name)}">
        <span class="thumb"><img src="${d.pic}" loading="${position<4?'eager':'lazy'}" decoding="async" alt="${esc(d.alt||'')}"></span>
        <span class="label">
          <span class="tile-cat">${esc(d.cat)}</span><strong>${esc(title)}</strong>
          <span class="facts">${meta(d)}</span>
        </span>
      </button>${bookmark}
    </article>`;
  }).join('') || `<div class="empty">${ico('Suche')}<h2>Keine Treffer</h2>
    <button class="primary" onclick="clearFilters()">Alle anzeigen</button></div>`;
}


function bookmarkMenu(i) {
  const d=data[i];
  const modal=document.querySelector('#bookmark-dialog');
  const settings = defaultRecipeSettings(d);
  if(isLoafBread(d)) settings.breadWeightSet=true;
  const variants = savedRecipes.map((entry,j)=>({entry,j})).filter(({entry})=>entry.name===d.name);
  modal.innerHTML=`<div class="dialog-photo">
      <img alt="" src="${d.pic}">
      <button autofocus class="close circle" aria-label="Schließen" onclick="this.closest('dialog').close()">${ico('Zu')}</button>
    </div>
    <div class="dialog-body">
      <p class="eyebrow">${ico('Merkliste')} Merkliste</p>
      <h2 id="bookmark-title">${esc(d.name)}</h2>
      <p class="muted">${esc(savedSummary(d,settings))}</p>
      <div class="save-actions">
        <button type="button" class="primary" data-save-default>Rezept merken</button>
        <button type="button" onclick="this.closest('dialog').close();openRecipe(${i})">Anpassen</button>
      </div>
      ${variants.length ? `<h3>Deine Varianten</h3>${variants.map(({entry,j})=>`<button class="variant" onclick="this.closest('dialog').close();go('Merkliste');openSavedRecipe(${j})">${esc(savedSummary(d,entry.settings))}${ico('Weiter')}</button>`).join('')}` : ''}
    </div>`;
  modal.querySelector('[data-save-default]').onclick=()=>{
    const result = saveVariant(i,settings);
    modal.close();
    app.querySelector(`[data-recipe-index="${i}"] .quick`).dataset.saved='true';
    notifyUser(result);
  };
  modal.showModal();
}

function renderSavedRecipes() {
  app.innerHTML = `<h1>Merkliste</h1><div class="saved-grid">${savedRecipes.map((entry, index) => {
    const recipe = data.find(item => item.name === entry.name);
    return `<article class="panel saved-recipe">
      <button class="saved-open" onclick="openSavedRecipe(${index})">
        <img src="${recipe.pic}" alt="" loading="lazy">
        <span><strong>${esc(entry.name)}</strong>
        <small>${esc(savedSummary(recipe,entry.settings))}</small></span>
      </button>
      <button class="saved-remove circle" onclick="removeSavedRecipe(${index})" aria-label="${esc(entry.name)} aus Merkliste entfernen">${ico('Zu')}</button>
    </article>`;
  }).join('') || `<div class="empty">${ico('Merkliste')}<p>Hier findest du deine gespeicherten Rezeptvarianten.</p>
    <button class="primary" onclick="go('Rezepte')">Zu den Rezepten ${ico('Pfeil')}</button></div>`}</div>
    ${savedRecipes.length ? `<div class="next-links"><button onclick="go('Einkaufsliste')">${ico('Einkaufsliste')} Einkaufsliste</button><button onclick="go('Backplan')">${ico('Backplan')} Backplan</button></div>` : ''}`;
}

function coverMarkup(d,readOnly){
  const sections=[];
  if (d.ing.length) sections.push(['options','Mengen'],['supply','Zutaten']);
  if (d.steps.length) sections.push(['route','Fahrplan']);
  sections.push(['method','Zubereitung']);
  const back=mode==='Merkliste'?'Zur Merkliste':mode==='Tipps'?'Zu den Tipps':'Alle Rezepte';
  return `<div class="hero">
      <button type="button" class="full-photo" onclick="fullPhoto(this.querySelector('img'))" aria-label="Foto vergrößern">
        <img src="${d.pic}" alt="${esc(d.alt||d.name)}" fetchpriority="high"><span class="zoom">${ico('Zoom')}</span>
      </button>
      <button class="back" onclick="closeRecipe()">${ico('Zurück')}${back}</button>
      <div class="intro">
        <span class="eyebrow">${ico(d.cat)}${esc(d.cat)}</span>
        <h1 tabindex="-1">${esc(titleParts(d).title)}</h1>
        <div class="facts">${meta(d,true)}<span class="credit">by John</span></div>
        ${readOnly?'':`<button type="button" class="primary save-recipe" onclick="saveRecipe()" aria-describedby="saveHint">
          ${ico('Merkliste')} Auf die Merkliste setzen</button>
          <div class="feedback"><span class="muted" id="saveHint">Speichert deine aktuellen Mengen und Einstellungen.</span>
          <span id="saveFeedback" role="status"></span></div>`}
      </div>
    </div>
    ${readOnly?'':`<nav class="sections" aria-label="Im Rezept">
      <button class="return circle" aria-label="${back}" onclick="closeRecipe()">${ico('Zurück')}</button>
      ${sections.map(([key,title])=>`<button data-jump="${key}" onclick="jumpToSection('${key}')">${title}</button>`).join('')}
    </nav>`}`;
}

function fullPhoto(img) {
  const modal=document.querySelector('#picture');
  const big=modal.querySelector('img');
  big.src=img.src;
  big.alt=img.alt;
  modal.showModal();
}
document.querySelector('#picture').addEventListener('click',e=>e.currentTarget.close());
document.querySelector('#bookmark-dialog').addEventListener('click',e=>{
  if (e.target===e.currentTarget) e.target.close();
});

function jumpToSection(id) {
  const section=document.getElementById(id);
  if (!section) return;
  section.scrollIntoView({block:'start',behavior:reducedPanelMotion.matches?'instant':'smooth'});
  section.focus({preventScroll:true});
}
let scrollQueued=false;
function indicateSection() {
  scrollQueued=false;
  const links=[...document.querySelectorAll('.sections [data-jump]')].filter(link=>link.offsetWidth);
  if (!links.length) return;
  let active=links[0];
  const bottom=Math.ceil(window.scrollY + window.innerHeight)>=document.documentElement.scrollHeight-2;
  for (const link of links) {
    const section=document.getElementById(link.dataset.jump);
    if (bottom || section.getBoundingClientRect().top<=link.getBoundingClientRect().bottom+48) active=link;
  }
  links.forEach(link=>{
    if (link===active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function onSectionScroll(){
  if (scrollQueued || !document.querySelector('.sections')) return;
  scrollQueued=true;
  requestAnimationFrame(indicateSection);
}
window.addEventListener('scroll',onSectionScroll,{passive:true});
window.addEventListener('resize',onSectionScroll);

function bindDetailView() {
  const settings=app.querySelector('#options');
  if (settings) {
    const refresh=()=>{
      if (!settings.isConnected) return;
      settings.classList.toggle('can-pin',settings.offsetHeight < window.innerHeight-180);
    };
    refresh();
    if (window.ResizeObserver) {
      optionsObserver?.disconnect();
      optionsObserver=new ResizeObserver(refresh);
      optionsObserver.observe(settings);
    }
  }
  onSectionScroll();
}
let optionsObserver;

