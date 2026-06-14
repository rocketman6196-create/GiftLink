# GiftLink Final Project Rubric Checklist

Repository file checks:

- `.github/ISSUE_TEMPLATE/user-story.md`
- `docs/kanban/user-stories.md` contains 8 user stories with labels: `new`, `icebox`, `technical debt`, `backlog`
- `giftlink-backend/models/db.js` contains `await client.connect()`
- `giftlink-backend/routes/giftRoutes.js` uses `connectToDatabase()` and has `"/"` plus `"/:id"` routes
- `giftlink-backend/routes/searchRoutes.js` filters on `category`
- `giftlink-backend/app.js` serves `/api/gifts/search`
- `giftlink-backend/sentiment/index.js` imports `natural`
- `giftlink-frontend/src/components/RegisterPage/RegisterPage.js` includes `method` and `headers` in the fetch request
- `giftlink-frontend/src/components/LoginPage/LoginPage.js` includes `content-type` and `Authorization` in the fetch headers
- `giftlink-backend/routes/authRoutes.js` uses `collection.findOne()`

Screenshot submissions:

- `screenshots/01-landing-page-with-deployment-url.png`
- `screenshots/02-mainpage-before-login-all-gifts.png`
- `screenshots/03-register-page-user-details.png`
- `screenshots/04-logged-in-username-navbar.png`
- `screenshots/05-gift-details-page.png`
- `screenshots/06-search-results-mug.png`
- `screenshots/07-mongodb-import-16-documents.png`
- `screenshots/08-ci-cd-success.png`

Note: Docker Desktop was installed but not running in this session, so the MongoDB evidence was generated with `mongodb-memory-server`, which starts a temporary real MongoDB instance and imports the same 16 documents from `giftlink-backend/data/gifts.json`.
