"""Validate collection request bodies against a running local API (not a Postman run)."""
import json
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError

collection = json.loads(Path(__file__).with_name('PicnicPlanner.postman_collection.json').read_text(encoding='utf-8'))
base = 'http://localhost:5000'
for index, case in enumerate(collection['item']):
    req = case['request']
    path = req['url']['raw'].replace('{{baseUrl}}', '')
    data = req.get('body', {}).get('raw')
    request = Request(base + path, data=data.encode('utf-8') if data is not None else None,
                      method=req['method'], headers={'Content-Type': 'application/json'})
    try:
        response = urlopen(request, timeout=5)
    except HTTPError as err:
        response = err
    with response:
        status = response.status
        result = json.loads(response.read().decode('utf-8'))
    expected = 200 if index < 3 else 400
    assert status == expected, f'{case["name"]}: {status}, expected {expected}'
    if index == 0: assert isinstance(result, list) and len(result) > 0
    if index == 1: assert [p['quantity'] for p in result['items']] == [4, 8]
    if index == 2: assert result['items'][0]['quantity'] == 6
    if index >= 3: assert result.get('errors')
    print(f'{case["name"]}: HTTP {status} OK')
