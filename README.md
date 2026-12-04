# GameTrack — игровая коллекция

![Checks](https://github.com/ReMirable/gametrack-frontend/actions/workflows/checks.yml/badge.svg)
![Deploy](https://github.com/ReMirable/gametrack-frontend/actions/workflows/deploy.yml/badge.svg)

Лабораторная работа №7 — разработка интерфейса для сервера. React, TypeScript, Vite, Vitest и ESLint.

Сайт: https://remirable.github.io/gametrack-frontend/

Backend: https://github.com/ReMirable/gametrack-backend

## Запуск сервера

Если контейнер `gametrack-server` уже работает на порту 8001, повторно запускать его не нужно.

```powershell
docker pull ghcr.io/remirable/gametrack-backend:latest
docker run -d --name gametrack-server -p 127.0.0.1:8001:8000 -v gametrack-data:/app/data ghcr.io/remirable/gametrack-backend:latest
```

Открой сайт и введи `http://127.0.0.1:8001`. Адрес сохраняется в `localStorage` под ключом `gametrack_server_url`. Если браузер запросит доступ к локальной сети, разреши его для сайта. Для смены адреса нажми «Сервер». Если порт занят, выбери другой свободный порт на хосте. Не открывай сервер в публичную сеть: приложение не использует авторизацию.

## Локальная разработка

Требуется Node.js 24 LTS (также можно использовать совместимую более новую версию).

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run test
npm.cmd run lint
npm.cmd run build
```

Сайт разработки: http://127.0.0.1:5173/. После первого `npm install` добавь `package-lock.json` в Git. Для повторной установки используй `npm ci`.

## Возможности

- CRUD-операции с играми через REST API.
- Поиск по названию, фильтры по жанру, платформе и статусу.
- Согласование статуса с прогрессом, валидация полей.
- Общая статистика с сервера, обработка ошибок и пустой коллекции.
- Настройки адреса сервера и сохранение в localStorage.

## CI/CD

`checks.yml` запускает независимые проверки Vitest и ESLint при Pull Request и push в main. `deploy.yml` проверяет код, собирает проект и публикует `dist` в GitHub Pages при push в main. В Settings → Pages выбран Source: GitHub Actions.

При разработке использовалась публичная LLM ChatGPT.

## Сценарий использования

1. Запустить сервер GameTrack через Docker.
2. Открыть приложение на GitHub Pages.
3. Указать адрес сервера.
4. Добавить игру в коллекцию.
5. Изменить прогресс прохождения.
6. Проверить обновление статистики.

Адрес сервера сохраняется в localStorage.
