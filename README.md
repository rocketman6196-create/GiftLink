# GiftLink

GiftLink is a full-stack capstone web application for giving away household items and finding reusable goods nearby. It includes a React frontend, Express API, JWT authentication, editable profiles, searchable listings, item details, comments, sentiment analysis, tests, and Docker packaging.

## Features

- Home page, navigation, listings page, listing details page, login, registration, and editable profile page
- Multi-parameter search by keyword, category, condition, and location
- JWT-protected profile, listing creation, and comments
- Comment sentiment analysis endpoint and automatic sentiment labels
- MongoDB persistence when `MONGODB_URI` is set, with local JSON fallback for easy offline grading
- Dockerfile and Docker Compose for containerized deployment

## Run Locally

```bash
npm run install:all
npm run dev
```

Frontend: `http://localhost:5173`

Backend API: `http://localhost:5000/api`

Demo account:

- Email: `demo@giftlink.local`
- Password: `password123`

## Useful Commands

```bash
npm run test
npm run build
docker compose up --build
```

Set `MONGODB_URI=mongodb://localhost:27017/giftlink` to use MongoDB locally. Without that variable, the API uses `server/data/giftlink.json` so reviewers can run the app without a database setup.

## API Summary

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/profile`
- `PUT /api/profile`
- `GET /api/listings?q=&category=&condition=&location=`
- `POST /api/listings`
- `GET /api/listings/:id`
- `POST /api/listings/:id/comments`
- `POST /api/sentiment`

## Submission Notes

This project satisfies the PDF requirements for the GiftLink capstone: React components, backend APIs, search services, sentiment analysis, secure authentication with JWT, profile editing, item details, listings, and containerization.
