# Рендеры

Сцены для `assets/img`. Нужны Python 3.13 и `pip install bpy fonttools brotli pillow`.

1. Шрифт для текста на сообщениях: `it.ttf`, это `assets/fonts/inter-tight.woff2` с весом 520 (fontTools, `instantiateVariableFont`).
2. Первый экран: `python wall.py hero one|off 1720 1480 56 hero-one.png 4`
   Слои для анимации «сообщения приходят по одному»: `python wall.py hero none 1720 1480 56 hero-none.png 4` (стена без главного сообщения и координаты всех сообщений), затем `python parts.py`. Получается `hero-parts.webp` и `parts.json`; координаты из него записаны в списке `P` в `assets/js/motion.js`, порядок строк задаёт порядок появления.
3. Сцена 5% → 95%: `python wall.py mom off|one|all 1720 1480 48 mom-off.png 4`. Рядом с картинкой сохраняются координаты сообщений (`.json`): по ним `assets/js/motion.js` зажигает сообщения по одному.
   Сцены «Как меняются коммерческие коммуникации»: `python people.py 1|2|3 1100 600 72 tl-1.png 4`.
4. Продукты (первые экраны страниц и карточки): `python prodw.py scout|vop|zhdun 1640 1480 56 p-scout.png 4`
   Первые экраны остальных страниц: `python sec.py cases|contacts|about|tech|solutions 1640 1480 40 p-cases.png 4`. Цифры и подписи на клавишах взяты с самих страниц.
5. Стеклянные иконки: `python icons.py scout|vop|zhdun|pub|nobase|stop|reach|radar|doc|link|tune|clock|ok 480 480 140 ic.png 1`
6. Сообщения для «Как мы меняем логику продаж» (объёмные пузыри с хвостиком, аватаром, временем и галочками): `python pair.py pile|white|black 1240 640 64 vs.png 3`. Сохраняются с прозрачностью и мягкой тенью (`vs-pile`, `vs-ask`, `vs-ans`), края тени растворяются. Движение задано в `assets/js/motion.js` (`.vs`).

Последние числа: ширина, высота, качество, файл, число потоков. Готовый PNG кладётся на фон #080706 и сохраняется в WebP; иконки и сообщения из `pair.py` сохраняются с прозрачностью. На первом экране всё вокруг главного сообщения дополнительно размыто.
Тексты сообщений задаются прямо в `wall.py` и `prodw.py`.
