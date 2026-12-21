"""Generate an importable Postman collection for the practical assignment."""
import json
from pathlib import Path

item = {"name": "Вода", "unit": "бутылка", "perPerson": 1}
def req(name, method, path, body, script):
    request = {
        "method": method,
        "header": [{"key": "Content-Type", "value": "application/json"}] if body is not None else [],
        "url": {"raw": "{{baseUrl}}" + path, "host": ["{{baseUrl}}"], "path": path.strip('/').split('/')},
    }
    if body is not None:
        request["body"] = {"mode": "raw", "raw": json.dumps(body, ensure_ascii=False, indent=2), "options": {"raw": {"language": "json"}}}
    return {"name": name, "request": request, "event": [{"listen": "test", "script": {"type": "text/javascript", "exec": script.splitlines()}}]}

bad = """pm.test('HTTP 400', () => pm.response.to.have.status(400));
pm.test('Ответ содержит ошибки проверки', () => {
  const data = pm.response.json();
  pm.expect(data.errors).to.be.an('object');
  pm.expect(Object.keys(data.errors).length).to.be.above(0);
});"""
products = """pm.test('HTTP 200', () => pm.response.to.have.status(200));
pm.test('Получен каталог продуктов', () => {
  const data = pm.response.json();
  pm.expect(data).to.be.an('array').that.is.not.empty;
  data.forEach(item => {
    pm.expect(item).to.have.all.keys('id', 'name', 'unit', 'perPerson');
  });
});"""
calc = """pm.test('HTTP 200', () => pm.response.to.have.status(200));
pm.test('Количество рассчитано верно', () => {
  const data = pm.response.json();
  pm.expect(data.participants).to.equal(4);
  pm.expect(data.items).to.have.lengthOf(2);
  pm.expect(data.items[0].quantity).to.equal(4);
  pm.expect(data.items[1].quantity).to.equal(8);
});"""
fraction = """pm.test('HTTP 200', () => pm.response.to.have.status(200));
pm.test('Дробная норма: 4 × 1,5 = 6', () => {
  const data = pm.response.json();
  pm.expect(data.items[0].quantity).to.equal(6);
});"""
def body(n, items): return {"participants": n, "items": items}
water = item
collection = {
    "info": {"name": "Пикник-планер — практическая работа № 4", "description": "GET и POST, корректные и ошибочные данные. Задайте baseUrl публичного API.", "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"},
    "variable": [{"key": "baseUrl", "value": "http://localhost:5000", "type": "string"}],
    "item": [
        req('01 GET — каталог', 'GET', '/api/products', None, products),
        req('02 POST — расчёт продуктов', 'POST', '/api/calculations', body(4, [water, {"name": "Бутерброды", "unit": "шт.", "perPerson": 2}]), calc),
        req('03 POST — дробная норма', 'POST', '/api/calculations', body(4, [{**water, "perPerson": 1.5}]), fraction),
        req('04 POST — ноль участников', 'POST', '/api/calculations', body(0, [water]), bad),
        req('05 POST — пустой список', 'POST', '/api/calculations', body(4, []), bad),
        req('06 POST — пустая позиция', 'POST', '/api/calculations', body(4, [None]), bad),
        req('07 POST — отрицательная норма', 'POST', '/api/calculations', body(4, [{**water, "perPerson": -1}]), bad),
        req('08 POST — отсутствующая норма', 'POST', '/api/calculations', body(4, [{"name": "Вода", "unit": "л"}]), bad),
        req('09 POST — пустое название', 'POST', '/api/calculations', body(4, [{**water, "name": "   "}]), bad),
    ],
}
Path(__file__).with_name('PicnicPlanner.postman_collection.json').write_text(json.dumps(collection, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
