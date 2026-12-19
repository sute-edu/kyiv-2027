# Київ 2027: Інфраструктурна трансформація
Статичний портал (Leaflet + GeoJSON) за «Проєктом Міської цільової програми на 2027 рік».

## Запуск
1. `pip install -r requirements.txt`
2. `python scripts/build_geodata.py --online` — реальна геометрія з Overpass (дзеркала, ретраї, граф networkx, `shortest_path`).
   Без `--online` або при збої маршрут береться з орієнтирів (waypoints). Файли `data/*.geojson` вже згенеровані у фолбек-режимі.
3. Локально: `python -m http.server`, відкрийте http://localhost:8000
4. GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.

## Структура
`index.html`, `css/style.css`, `js/app.js`, `data/routes.geojson`, `data/points.geojson`, `scripts/build_geodata.py`

## Дані
Координати станцій наближені (перевірте/уточніть через OSM). Кошторис станції = площа × 8 400 грн/м².
