# React SPA + Firebase Analytics

Небольшое SPA-приложение «Мини-квиз: Энергия на день» на React + Vite.

## Что реализовано

- React SPA с интерактивом (выбор вариантов, подсказки, финальный результат, перезапуск).
- Подключен Firebase SDK (`firebase`) и настроен `Firebase Analytics`.
- Зарегистрированы ключевые события:
  1. `quiz_app_open`
  2. `quiz_option_select`
  3. `quiz_hint_toggle`
  4. `quiz_answer_submit`
  5. `quiz_complete`
  6. `quiz_restart_click`
  7. `quiz_share_result` / `quiz_share_result_failed`

## Установка и запуск

```bash
npm install
npm run dev
```

Откройте адрес из консоли Vite (обычно `http://localhost:5173`).

## Где смотреть поступление событий в реальном времени

1. Откройте Firebase Console → проект **vika-firebase**.
2. Перейдите в **Analytics → DebugView** (или Realtime overview).
3. Откройте SPA в браузере и выполните действия в квизе.
4. В консоли браузера также выводятся отладочные строки вида:
   - `[analytics-debug] event sent: ...`

> Примечание: в локальной среде для DebugView может потребоваться включенный debug mode браузера/GA4, однако сами события отправляются через `logEvent`.
