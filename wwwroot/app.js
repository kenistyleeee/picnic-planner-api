'use strict';
const $ = id => document.getElementById(id);
let point = null, marker = null, products = [];
if (typeof L === 'undefined') {
  $('location').textContent = 'Не удалось загрузить карту. Проверьте подключение к интернету и обновите страницу.';
} else {
  const map = L.map('map').setView([55.7512, 37.6184], 10);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
  map.on('click', e => {
    point = e.latlng;
    if (marker) marker.setLatLng(point); else marker = L.marker(point).addTo(map);
    $('location').textContent = `Выбрана точка: ${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`;
    $('weather').replaceChildren(); $('weatherBtn').disabled = false;
  });
}
function message(el, text, isError=false) { el.replaceChildren(); const p=document.createElement('p'); p.textContent=text; if(isError)p.className='error'; el.append(p); }
$('weatherBtn').addEventListener('click', async () => {
  if (!point) return;
  const lat=point.lat, lng=point.lng; $('weatherBtn').disabled=true; message($('weather'),'Загружаем прогноз…');
  try {
    const url=new URL('https://api.open-meteo.com/v1/forecast');
    url.search=new URLSearchParams({latitude:lat,longitude:lng,daily:'temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max',timezone:'auto',forecast_days:'7'});
    const response=await fetch(url); if(!response.ok)throw new Error('Ошибка сервиса погоды');
    const data=await response.json(); if (!point || point.lat!==lat || point.lng!==lng) return;
    const d=data.daily; if (!d || !Array.isArray(d.time)) throw new Error('Некорректный ответ');
    const grid=document.createElement('div'); grid.className='forecast';
    d.time.forEach((date,i)=>{const card=document.createElement('div');card.className='day';const title=document.createElement('strong');title.textContent=date.split('-').reverse().join('.');card.append(title);const detail=document.createElement('span');detail.textContent=`${d.temperature_2m_min[i]}…${d.temperature_2m_max[i]} °C · осадки ${d.precipitation_probability_max[i] ?? '—'}% · ветер ${d.wind_speed_10m_max[i]} км/ч`;card.append(detail);grid.append(card)});
    $('weather').replaceChildren(grid);
  } catch(e) { if(point && point.lat===lat && point.lng===lng) message($('weather'),'Не удалось получить прогноз. Попробуйте ещё раз.',true); }
  finally { $('weatherBtn').disabled = !point; }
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
