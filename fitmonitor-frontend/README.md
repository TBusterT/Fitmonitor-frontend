# FitMonitor Frontend

Оновлений фронтенд без Firebase. Працює з Express/Prisma/JWT бекендом FitMonitor.

## Запуск

1. Запустіть бекенд на `http://localhost:5000`.
2. У корені фронтенду створіть `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

3. Встановіть залежності та запустіть фронтенд:

```bash
npm install
npm run dev
```

4. Відкрийте Vite URL, зазвичай:

```txt
http://localhost:5173
```

## Тестовий акаунт після seed бекенду

```txt
taras@example.com
password123
```

## Що підключено до бекенду

- Авторизація через JWT: `/api/auth/login`, `/api/auth/register`, `/api/auth/me`.
- Захист сторінок через JWT у `localStorage`.
- Тренування: `/api/trainings`.
- Завершення тренування: `POST /api/active-workouts` + `PATCH /api/active-workouts/:id/finish`.
- Прогрес: `/api/progress` та `/api/active-workouts/grouped`.
- Вправи: `/api/exercises`.
- Досягнення: `/api/achievements`.
- Цілі: `/api/goals`.
- Календар: `/api/calendar-events`.
- Рецепти: `/api/recipes`.
- Раціон: `/api/diet-entries`.
- Здоровʼя: `/api/health-metrics`.
