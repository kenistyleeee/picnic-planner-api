'use strict';
const $ = id => document.getElementById(id);
let point = null, marker = null, products = [], forecastRequest = 0;
if (typeof L === 'undefined') {
  $('location').textContent = 'Не удалось загрузить карту. Проверьте подключение к интернету и обновите страницу.';
} else {
  const map = L.map('map').setView([55.7512, 37.6184], 10);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
  map.on('click', e => {
    point = e.latlng;
    if (marker) marker.setLatLng(point); else marker = L.marker(point).addTo(map);
    $('location').textContent = `Выбрана точка: ${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`;
    forecastRequest++; $('weather').replaceChildren(); $('weatherBtn').disabled = false;
  });
}
function message(el, text, isError=false) { el.replaceChildren(); const p=document.createElement('p'); p.textContent=text; if(isError)p.className='error'; el.append(p); }
$('weatherBtn').addEventListener('click', async () => {
  if (!point) return;
  const lat=point.lat, lng=point.lng, requestId=++forecastRequest; $('weatherBtn').disabled=true; message($('weather'),'Загружаем прогноз…');
  try {
    const url=new URL('https://api.open-meteo.com/v1/forecast');
    url.search=new URLSearchParams({latitude:lat,longitude:lng,daily:'temperature_2m_max,temperature_2m_min',hourly:'temperature_2m,precipitation_probability,precipitation,wind_speed_10m',timezone:'auto',forecast_days:'8'});
    const response=await fetch(url); if(!response.ok)throw new Error('Ошибка сервиса погоды');
    const data=await response.json(); if (requestId!==forecastRequest) return;
    const d=data.daily, hourly=data.hourly;
    if (!Array.isArray(d?.time) || !Array.isArray(hourly?.time) || !Array.isArray(hourly.temperature_2m) || !Array.isArray(hourly.precipitation_probability) || !Array.isArray(hourly.precipitation) || !Array.isArray(hourly.wind_speed_10m)) throw new Error('Некорректный ответ');
    const grid=document.createElement('div'); grid.className='forecast';
    const intro=document.createElement('p'); intro.className='forecast-hint'; intro.textContent='Выберите дату, чтобы посмотреть прогноз по часам.'; grid.append(intro);
    const display = (value, unit) => value == null ? '—' : `${value} ${unit}`;
    d.time.slice(0,7).forEach((date,i)=>{
      const card=document.createElement('details'); card.className='day';
      const summary=document.createElement('summary');
      const dateBox=document.createElement('span'); dateBox.className='day-date';
      const title=document.createElement('strong'); title.textContent=new Intl.DateTimeFormat('ru-RU',{weekday:'long',day:'numeric',month:'long'}).format(new Date(`${date}T12:00:00`));
      const subtitle=document.createElement('span'); subtitle.textContent='Прогноз с интервалом 3 часа'; dateBox.append(title,subtitle);
      const temp=document.createElement('span'); temp.className='day-temp'; temp.textContent=`${display(d.temperature_2m_min?.[i],'°C')} / ${display(d.temperature_2m_max?.[i],'°C')}`;
      const chevron=document.createElement('span'); chevron.className='day-chevron'; chevron.setAttribute('aria-hidden','true'); chevron.textContent='⌄';
      summary.append(dateBox,temp,chevron); card.append(summary);
      const hours=document.createElement('div'); hours.className='hour-list';
      for (let hour=3;hour<=24;hour+=3) {
        const key=hour===24 ? `${d.time[i+1]}T00:00` : `${date}T${String(hour).padStart(2,'0')}:00`;
        const index=hourly.time.indexOf(key), row=document.createElement('div'); row.className='hour-row';
        const time=document.createElement('strong');time.className='hour-time';time.textContent=hour===24?'24:00':`${String(hour).padStart(2,'0')}:00`;row.append(time);
        const stats=[['Температура',display(hourly.temperature_2m[index],'°C')],['Осадки',`${display(hourly.precipitation_probability[index],'%')} · ${display(hourly.precipitation[index],'мм')}`],['Ветер',display(hourly.wind_speed_10m[index],'км/ч')]];
        stats.forEach(([label,value])=>{const stat=document.createElement('span');stat.className='hour-stat';const caption=document.createElement('span');caption.textContent=label;const number=document.createElement('strong');number.textContent=value;stat.append(caption,number);row.append(stat)});hours.append(row);
      }
      const note=document.createElement('p');note.className='hour-note';note.textContent='24:00 — полночь следующего дня. Время местное для выбранной точки.';card.append(hours,note);grid.append(card);
    });
    $('weather').replaceChildren(grid);
  } catch(e) { if(requestId===forecastRequest) message($('weather'),'Не удалось получить прогноз. Попробуйте ещё раз.',true); }
  finally { if(requestId===forecastRequest) $('weatherBtn').disabled = !point; }
});
async function loadProducts(){
  try {const response=await fetch('/api/products');if(!response.ok)throw new Error();products=await response.json();const box=$('products');box.replaceChildren();products.forEach((p,i)=>{const label=document.createElement('label');label.className='product';const check=document.createElement('input');check.type='checkbox';check.checked=true;check.value=i;const name=document.createElement('span');name.textContent=p.name;const norm=document.createElement('small');norm.textContent=`${p.perPerson} ${p.unit} на человека`;label.append(check,name,norm);box.append(label)});$('calculate').disabled=false;}
  catch(e){message($('products'),'Не удалось загрузить продукты. Обновите страницу.',true)}
}
$('calculate').addEventListener('click',async()=>{
  const participants=Number($('participants').value); const selected=[...$('products').querySelectorAll('input:checked')].map(c=>products[Number(c.value)]);
  if(!Number.isInteger(participants)||participants<1||participants>1000){message($('result'),'Укажите целое число участников от 1 до 1000.',true);return}
  if(!selected.length){message($('result'),'Выберите хотя бы один продукт.',true);return}
  $('calculate').disabled=true;message($('result'),'Выполняем расчёт…');
  try{const response=await fetch('/api/calculations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({participants,items:selected.map(({name,unit,perPerson})=>({name,unit,perPerson}))})});if(!response.ok)throw new Error();const data=await response.json();const h=document.createElement('h3');h.textContent=`Для ${data.participants} участников`;const ul=document.createElement('ul');ul.className='result-list';data.items.forEach(item=>{const li=document.createElement('li');li.textContent=`${item.name}: ${item.quantity} ${item.unit}`;ul.append(li)});$('result').replaceChildren(h,ul)}catch(e){message($('result'),'Не удалось выполнить расчёт. Попробуйте ещё раз.',true)}finally{$('calculate').disabled=false}
});
loadProducts();
