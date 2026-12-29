# Семейный календарь — бриф для сессий с Алисой

> Прикладывать этот файл первым сообщением в начале каждой сессии.
> В конце сессии просить: «обнови calendar.md по итогам сессии» — готовый блок вставлять сюда.

## Проект
Семейный календарь событий. Ванильный JS (ES-модули), Supabase (auth, таблицы, realtime).
Десктоп и мобильная версия — одна страница, мобильная рисуется отдельно (блок #mobileView).

## Структура
- index.html — вся разметка: шапка, поповер фильтров (#filterPop), мобильная шапка и поповер (#mFilterPop), модалки, лоадер (#loader перед #login), справка
- css/style.css — все стили; мобильная секция — в блоке @media внизу файла
- js/main.js — точка входа, импортирует mobile.js
- js/config.js — Supabase-клиент, MONTHS
- js/state.js — общее состояние (state.CATS, state.filters, state.monthCache, state.view, state.afterRender, state.calendars, state.curCal, state.me)
- js/utils.js — key, todayKey, fmtTime, lockSVG, sortByTime, showMsg, closeModal, isDuplicateCatError
- js/data.js — загрузка из Supabase: visibleEvents, catColor, loadCalendars, loadAll, loadCategories, loadMonth, loadRange
- js/calendar.js — десктопная сетка: render() (в конце вызывает state.afterRender())
- js/categories.js — чипы категорий (ОБЩИЕ для обеих версий), воронка, добавление/редактирование/удаление категорий, syncCatAdminUI
- js/mobile.js — мобильная сетка: мозаика cols×rows, свайпы, afterRender-хук
- js/events.js — окно дня, форма события (openDay, openForm), импортирует openNewCat из categories.js
- js/realtime.js — подписка на изменения событий
- js/auth.js — вход/регистрация
- js/menu.js — бургер-меню: openMenu/closeMenu, скрытие «Панели владельца» для не-владельцев

## Конвенции
- Кэширование: ?v=N в ссылках index.html и во ВСЕХ импортах всех js-модулей.
  Правило: один файл = один адрес во всех импортах (иначе двойные копии модулей).
  Динамические import() (в main.js — auth.js; в data.js — calendar.js, realtime.js) — тоже с версией.
- После изменений файла поднять его ?v в index.html и во всех местах импорта.
- Проверка на телефоне: инкогнито.
- Все клик-привязки в categories.js — через обёртку on(id, fn) в конце файла (не ронять модуль при отсутствующей разметке).
- Привязки НИКОГДА не дублируются: либо on(...) в конце, либо прямой addEventListener — не оба.
- Проверка прав (админ/владелец): владелец — по owner_id активного календаря из state.calendars vs state.me;
  НЕ полагаться на state.isCalAdmin (заполняется только при открытии панели участников).
  Прочие админы — запрос роли из calendar_members (в categories.js кэшируется в adminCache на активный календарь).

## Изменения сессии 29.12.2026 (v8–v11)
1. events.js: добавлен импорт openNewCat из categories.js и привязка клика btnNewCatFromForm —
   кнопка «＋» в форме события открывает окно «Новая категория». Версию events.js поднять (?v=9)
   и синхронизировать в импортах main.js, data.js, calendar.js.
2. main.js: добавлен импорт saveNewCatFromForm из categories.js; ЧИНЕН динамический импорт
   auth.js — был './auth.js' без версии (двойная копия модуля со своим state), стало './auth.js?v=8';
   добавлены привязки кнопок модалки «Новая категория»: btnNcAdd → saveNewCatFromForm,
   btnNcCancel → closeModal('ncModal'); блок «Старт» переписан под лоадер (getSession → enterApp
   или форма входа, лоадер снимается в finally/catch, зависание невозможно).
3. index.html: перед #login добавлен блок #loader (класс .login, спиннер + «Семейный календарь» / «Загружаем…»).
4. style.css: стили #loader (z-index:85, flex-direction:column), .spinner (кольцо, border-top
   цвета --accent, animation spin .8s), @keyframes spin, .ltitle, .lsub. Версию style.css поднять (v10).
5. menu.js: в openMenu первой строкой — btnAdmin.classList.toggle('hidden',
   !(cc && cc.owner_id===state.me)) по активному календарю: пункт «Панель владельца» видит только владелец.
6. categories.js: добавлены adminCache + export syncCatAdminUI(): кнопки редактирования категорий
   (popEdit и mPopEdit) видит только админ — владелец по owner_id, прочие по роли в calendar_members
   (запрос один раз на календарь, кэш в adminCache); вызов добавлен в конец renderChips.

## Требует проверки после этой сессии
- Сверить ID кнопок модалки #ncModal в index.html: btnNcAdd/btnNcCancel — предположение по аналогии;
  если реально иначе (например btnNcSave/btnNcClose) — поправить привязки в main.js
  (иначе в консоли: Cannot read properties of null).
- Убедиться, что класс .hidden прячет элементы (используется menu.js и categories.js);
  если правила нет в style.css — добавить .hidden{display:none!important}.
- Поднять ?v у categories.js во ВСЕХ импортах (main.js, events.js, data.js, calendar.js и др.).
- Проверка поведения: инкогнито/не-владелец — нет «Панели владельца»; не-админ — нет кнопок
  «Редактировать» в поповере категорий (десктоп и мобильный); лоадер сменяется на приложение
  (сессия есть) или на форму входа (инкогнито), не висит.

## Открытые пункты
- Проверить/обновить ?v=8 в data.js, utils.js, realtime.js (в присланных версиях их не было)
- В index.html версии ссылок: style.css и main.js должны совпадать с текущими
- При удалении категории возможна ошибка foreign key от events.category_id — тогда миграция:
  ON DELETE SET NULL (нужен текст ошибки)

## План: уведомления о новых событиях (Web Push) — НЕ начато
Путь выбран: push в PWA (не Kotlin, не почта). Chrome на Android показывает уведомления
и при закрытом TWA-приложении. Нужен ноутбук (деплой Edge Function, редактирование файлов).

Схема:
1. Таблица push_subscriptions (user_id, calendar_id, endpoint, p256dh, auth, unique(endpoint))
2. VAPID-ключи (одна команда, без сторонних сервисов)
3. sw.js — сервис-воркер: показывает push, тап открывает приложение
4. push.js — запрос разрешения после входа, сохранение подписки (импорт в auth.js, поднять ?v)
5. Триггер on events insert + Edge Function notify-event (Deno, web-push): рассылка
   участникам календаря кроме автора; секреты через supabase secrets set
6. iOS-совместимость не проверяем (устройства — Android)

Статус: НЕ начато. Формат текста уведомления: «почта автора добавил событие «название»
на <дата> в <время>» (пример: bagmadmitry@yandex.ru добавил событие «Терапевт Дима» на 22 декабря в 9:45).
Уведомления приходят только на устройствах, где пользователь разрешил их; на выключенном
телефоне — после включения.

## Порядок работы со мной
1. Первое сообщение: приложить calendar.md + файлы, которые затронем (текущие версии!)
2. Правки формулировать нумерованным списком
3. Получив код — вносить целиком, не смешивать со старыми версиями
4. В конце сессии: «обнови calendar.md»
5. При ошибке — присылать текст из консоли браузера
