# REST API дошки оголошень

JSON API для дошки оголошень з JWT-автентифікацією і контролем доступу. Анонімні
відвідувачі читають оголошення. Зареєстровані користувачі створюють оголошення, а
редагують і видаляють лише власні.

## Стек

Node.js, Express 5, Prisma 7, PostgreSQL, Zod 4, bcrypt, jsonwebtoken,
zod-to-openapi, Swagger UI.

## Запуск

Потрібні Node.js 22+ і Docker.

```bash
npm install
cp .env.example .env
npm run db:up
npx prisma migrate dev
npx prisma generate
npm run dev
```

У `.env` замініть `JWT_SECRET` на власний випадковий рядок, наприклад результат
`openssl rand -hex 32`.

Документація: http://localhost:3000/api-docs

Тестові дані (3 користувачі з паролем `password123` і 18 оголошень):

```bash
npm run seed
```

Повторний запуск не створює дублікатів: оголошення цих трьох користувачів
перезаписуються.

Якщо у вас уже є PostgreSQL, пропустіть `npm run db:up` і вкажіть свій `DATABASE_URL`
у `.env`.

## Маршрути

| Метод  | Шлях                 | Опис                                      | Токен |
| ------ | -------------------- | ----------------------------------------- | ----- |
| POST   | `/auth/register`     | Реєстрація                                | Ні    |
| POST   | `/auth/login`        | Вхід                                      | Ні    |
| POST   | `/auth/refresh`      | Нова пара токенів за refresh-токеном      | Ні    |
| POST   | `/auth/logout`       | Вихід                                     | Так   |
| GET    | `/auth/me`           | Профіль поточного користувача             | Так   |
| GET    | `/announcements`     | Список: `search`, `sort`, `page`          | Ні    |
| GET    | `/announcements/:id` | Одне оголошення                           | Ні    |
| POST   | `/announcements`     | Створення                                 | Так   |
| PATCH  | `/announcements/:id` | Часткове оновлення власного оголошення    | Так   |
| DELETE | `/announcements/:id` | Видалення власного оголошення             | Так   |

Захищені маршрути очікують заголовок `Authorization: Bearer <accessToken>`.

## Токени

Access-токен діє 15 хвилин, refresh-токен 7 днів. Refresh-токен зберігається в базі.
Під час входу старий токен користувача замінюється новим. Під час оновлення старий
токен видаляється і видається нова пара, тому повторно використати його неможливо.

## Помилки

```json
{ "error": "Access denied" }
```

Помилки валідації мають статус 400 і поле `details`:

```json
{
  "error": "Validation failed",
  "details": { "body": ["title: Too small: expected string to have >=5 characters"] }
}
```

## Перевірка

```bash
npm run typecheck
npm run smoke
```

`npm run smoke` звертається до запущеного сервера і перевіряє всі маршрути: коди
відповідей, ротацію токенів, пошук, сортування, пагінацію і доступ до чужих оголошень.
