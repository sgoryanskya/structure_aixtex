# Рендеры

Сцены для `assets/img`. Нужны Python 3.13 и `pip install bpy fonttools brotli pillow`.

1. Шрифт для текста на сообщениях: `it.ttf`, это `assets/fonts/inter-tight.woff2` с весом 520 (fontTools, `instantiateVariableFont`).
2. Первый экран: `python wall.py hero one|off 1720 1480 56 hero-one.png 4`
3. Сцена 5% → 95%: `python wall.py mom one|half|all 1720 1480 32 mom-one.png 4`
4. Продукты: `python prod.py scout|vop|zhdun 1100 1240 56 scout.png 4`

Последние числа: ширина, высота, качество, файл, число потоков. Готовый PNG кладётся на фон #0B0B0B и сохраняется в WebP.
Тексты сообщений задаются прямо в `wall.py` и `prod.py`.
