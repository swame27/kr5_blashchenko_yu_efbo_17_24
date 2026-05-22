# Менеджер задач — КР5

> **Дисциплина:** Фронтенд и бэкенд разработка · Семестр 4, 2025/2026

## Описание

Kanban-доска для управления задачами с GraphQL API, JWT-авторизацией и асинхронной обработкой через RabbitMQ.

## Стек технологий

- **Frontend:** React + Vite (lazy loading, code splitting, rollup-plugin-visualizer)
- **Backend:** Node.js + Express + Apollo Server (GraphQL)
- **База данных:** SQLite через Sequelize
- **Авторизация:** JWT
- **Очереди:** RabbitMQ (практика 27)
- **Контейнеризация:** Docker + Docker Compose

## Практики

| Практика | Тема | Реализация |
|---|---|---|
| 25 | Vite + React | `frontend/` — lazy loading, code splitting, visualizer |
| 26 | GraphQL + Apollo | `backend/src/server.js` — схема, резолверы, мутации |
| 27 | RabbitMQ | `practice-27/` — producer, consumer, retry, DLQ |
| 28 | КР5 итоговый проект | Весь проект |

## Запуск проекта

### Требования
- Docker и Docker Compose

### Шаги

```bash
# 1. Клонировать репозиторий
git clone <url>
cd kr5

# 2. Запустить все сервисы
docker compose up --build

# 3. Открыть в браузере
# Приложение: http://localhost:3000
# GraphQL Sandbox: http://localhost:4000/graphql
# RabbitMQ UI: http://localhost:15672 (guest/guest)
```

## Запуск без Docker

```bash
# Backend
cd backend
npm install
npm start

# Frontend (отдельный терминал)
cd frontend
npm install
npm run dev
```

## Практика 27 — RabbitMQ

```bash
# Запустить RabbitMQ
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management

# Установить зависимости
cd practice-27
npm install

# Запустить 2 воркера (в разных терминалах)
WORKER_ID=1 node consumer.js
WORKER_ID=2 node consumer.js

# Отправить задачи
node producer.js
```

## GraphQL примеры запросов

```graphql
# Получить все задачи
query {
  tasks {
    id
    title
    status
  }
}

# Создать задачу
mutation {
  createTask(title: "Новая задача") {
    id
    title
    status
  }
}

# Переместить задачу
mutation {
  updateTask(id: "1", status: "В работе") {
    id
    status
  }
}
```
