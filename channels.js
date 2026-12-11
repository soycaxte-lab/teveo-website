(() => {
 const dialog=document.getElementById('channel-dialog'); if(!dialog)return;
 const country=document.getElementById('channel-country'),search=document.getElementById('channel-search'),list=document.getElementById('channel-results'),count=document.getElementById('channel-result-count'),more=document.getElementById('channel-more'),error=document.getElementById('channel-error');
 const language = document.getElementById('channel-language');
 const files = {es: '/assets/channels-es.json', en: '/assets/channels-by-country.json'};
 const cache = new Map();
 let data = null, selected = 'México', limit = 100, opener = null, generation = 0;
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function render(){if(!data)return;const group=data.countries.find(g=>g.country===country.value);const channels=(group?.channels||[]).filter(name=>normalize(name).includes(normalize(search.value.trim())));list.replaceChildren();for(const name of channels.slice(0,limit)){const li=document.createElement('li');li.dataset.noTranslate="";li.textContent=name;list.append(li);}count.textContent=`${country.value}: ${channels.length} entradas${search.value.trim()?' encontradas':''} · Mostrando ${Math.min(limit,channels.length)}`;if(!channels.length){const li=document.createElement('li');li.textContent='No hay canales que coincidan con la búsqueda.';list.append(li);}more.hidden=channels.length<=limit;}
 async function load() {
   const request = ++generation;
   const lang = language.value;
   data = null;
   country.replaceChildren();
   list.replaceChildren();
   more.hidden = true;
   error.hidden = true;
   count.textContent = 'Cargando lista…';
   try {
     if (!cache.has(lang)) {
       const response = await fetch(files[lang]);
       if (!response.ok) throw Error();
       const result = await response.json();
       if (!Array.isArray(result.countries) || !result.countries.length ||
           !result.countries.every(g => typeof g.country === 'string' && Array.isArray(g.channels) && g.channels.every(n => typeof n === 'string'))) throw Error();
       cache.set(lang, result);
     }
     if (request !== generation) return;
     data = cache.get(lang);
     for (const group of data.countries) country.add(new Option(group.country, group.country));
     country.value = data.countries.some(g => g.country === selected) ? selected : data.countries[0].country;
     render();
   } catch {
     if (request !== generation) return;
     count.textContent = 'Lista no disponible en este momento.';
     error.hidden = false;
   }
 }
 function open(lang, value, event) {
   language.value = lang;
   selected = value || 'México';
   search.value = '';
   limit = 100;
   opener = event.currentTarget;
   if (!dialog.open) dialog.showModal();
   load();
 }
 document.querySelectorAll('[data-channel-list]').forEach(button =>
   button.addEventListener('click', event => open(button.dataset.channelList, 'México', event)));
 document.querySelectorAll('[data-open-country]').forEach(button =>
   button.addEventListener('click', event => open('es', button.dataset.openCountry, event)));
 language.addEventListener('change', () => {
   selected = country.value;
   limit = 100;
   load();
 });
 document.getElementById('close-channel-list').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>opener?.focus());country.addEventListener('change',()=>{selected=country.value;limit=100;render();});search.addEventListener('input',()=>{limit=100;render();});more.addEventListener('click',()=>{limit+=100;render();});document.getElementById('channel-retry').addEventListener('click',load);
})();
