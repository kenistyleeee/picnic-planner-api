"""Проверка работающего API стандартной библиотекой Python.
Запуск: python smoke_test.py [адрес], по умолчанию http://127.0.0.1:5000.
"""
import json
import sys
from urllib.error import HTTPError
from urllib.request import Request, urlopen

base = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://127.0.0.1:5000'

def request(method, path, body=None):
    data = None if body is None else json.dumps(body, ensure_ascii=False).encode('utf-8')
    req = Request(base + path, data=data, method=method, headers={'Content-Type': 'application/json'})
    try:
        response = urlopen(req, timeout=5)
    except HTTPError as error:
        response = error
    with response:
        return response.status, json.loads(response.read().decode('utf-8'))

status, products = request('GET', '/api/products')
assert status == 200 and len(products) >= 1 and products[0]['name'] == 'Вода'
print('GET /api/products: OK')

catalog = {product['id']: product for product in products}
assert (catalog['juice']['name'], catalog['juice']['unit'], catalog['juice']['perPerson']) == ('Сок', 'упаковка', 1)
assert (catalog['cookies']['name'], catalog['cookies']['unit'], catalog['cookies']['perPerson']) == ('Печенье', 'шт.', 2)
items = [{key: catalog[id][key] for key in ('name', 'unit', 'perPerson')} for id in ('juice', 'cookies')]
status, calculation = request('POST', '/api/calculations', {'participants': 4, 'items': items})
assert status == 200 and [item['quantity'] for item in calculation['items']] == [4, 8]
print('Сок и печенье: каталог и расчёт на 4 участников OK')

item = {'name': 'Вода', 'unit': 'бутылка', 'perPerson': 1.5}
status, result = request('POST', '/api/calculations', {'participants': 4, 'items': [item]})
assert status == 200 and result['participants'] == 4 and result['items'][0]['quantity'] == 6
print('POST /api/calculations, корректный расчёт: OK')

invalid = [
    {'participants': 0, 'items': [item]},
    {'participants': 4, 'items': []},
    {'participants': 4, 'items': [None]},
    {'participants': 4, 'items': [{'name': 'Вода', 'unit': 'л', 'perPerson': -1}]},
    {'participants': 4, 'items': [{'name': 'Вода', 'unit': 'л'}]},
    {'participants': 4, 'items': [{'name': '   ', 'unit': 'л', 'perPerson': 1}]},
]
for index, body in enumerate(invalid, 1):
    status, result = request('POST', '/api/calculations', body)
    assert status == 400 and result.get('errors'), f'Случай {index}: {status}, {result}'
print(f'POST /api/calculations, некорректные данные ({len(invalid)} случаев): OK')
