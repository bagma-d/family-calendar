# Семейный календарь — бриф для сессий с Алисой

> Прикладывать этот файл первым сообщением в начале каждой сессии.
> В конце сессии просить: «обнови calendar.md по итогам сессии» — готовый блок вставлять сюда.

## Проект
Семейный календарь событий. Ванильный JS (ES-модули), Supabase (auth, таблицы, realtime).
Десктоп и мобильная версия — одна страница, мобильная рисуется отдельно (блок #mobileView).

## Структура
- index.html — вся разметка: шапка, поповер фильтров (#filterPop), мобильная шапка и поповер (#mFilterPop), модалки, справка
- css/style.css — все стили; мобильная секция — в блоке @media внизу файла
- js/main.js — точка входа, импортирует mobile.js
- js/config.js — Supabase-клиент, MONTHS
- js/state.js — общее состояние (state.CATS, state.filters, state.monthCache, state.view, state.afterRender)
- js/utils.js — key, todayKey, fmtTime, lockSVG, sortByTime, showMsg, closeModal, isDuplicateCatError
- js/data.js — загрузка из Supabase: visibleEvents, catColor, loadCalendars, loadAll, loadCategories, loadMonth, loadRange
- js/calendar.js — десктопная сетка: render() (в конце вызывает state.afterRender())
- js/categories.js — чипы категорий (ОБЩИЕ для обеих версий), воронка, добавление/редактирование/удаление категорий
- js/mobile.js — мобильная сетка: мозаика cols×rows, свайпы, afterRender-хук
- js/events.js — окно дня, форма события (openDay, openForm)
- js/realtime.js — подписка на изменения событий
- js/auth.js — вход/регистрация

## Конвенции
- Кэширование: ?v=N в ссылках index.html и во ВСЕХ импортах всех js-модулей.
  Правило: один файл = один адрес во всех импортах (иначе двойные копии модулей).
  Динамические import() в data.js (calendar.js, realtime.js) — тоже с версией.
- После изменений файла поднять его ?v в index.html и во всех местах импорта.
- Проверка на телефоне: инкогнито.
- Все клик-привязки в categories.js — через обёртку on(id, fn) в конце файла (не ронять модуль при отсутствующей разметке).
- Привязки НИКОГДА не дублируются: либо on(...) в конце, либо прямой addEventListener — не оба.

## Версии (актуально на момент сессии v8–v9)
- categories.js: общий renderChips для #popChips и #mChips, кнопка «＋» без id (querySelector .chip-plus),
  saveCat('pop'|'mPop'), редактор категорий (catEditModal: переименование/цвет по «Готово», удаление по корзине с confirm)
- mobile.js: свайп вверх = вперёд (shift(dy>0?-1:1)); ячейка: .m-dheadrow > (.m-dhead: число над днём недели) + .m-mon (полные родительные: MONTHS_GEN)
- calendar.js: хук afterRender на месте
- style.css: .pop-foot space-between, .pop-clear иконки ✎/↺, стили .cat-edit-row/.ce-*, .m-actions .funbtn (высота = «Сегодня»), .m-dheadrow/.m-mon (с border-left)

## Открытые пункты
- Проверить/обновить ?v=8 в data.js, main.js, events.js, utils.js, realtime.js (в присланных версиях их не было)
- В index.html версии ссылок: style.css и main.js должны совпадать с текущими
- При удалении категории возможна ошибка foreign key от events.category_id — тогда миграция: ON DELETE SET NULL (нужен текст ошибки)

## Порядок работы со мной
1. Первое сообщение: приложить calendar.md + файлы, которые затронем (текущие версии!)
2. Правки формулировать нумерованным списком
3. Получив код — вносить целиком, не смешивать со старыми версиями
4. В конце сессии: «обнови calendar.md»
5. При ошибке — присылать текст из консоли браузера
