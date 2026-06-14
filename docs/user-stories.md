# GiftLink User Stories

## Backlog

| Priority | User Story | Acceptance Criteria |
| --- | --- | --- |
| High | As a visitor, I want to browse available household items so that I can find reusable goods without signing in. | Listings page shows item cards; search filters by keyword, category, condition, and location. |
| High | As a visitor, I want to register and log in securely so that I can manage my GiftLink activity. | Registration validates input; login returns a JWT; protected routes reject missing or invalid tokens. |
| High | As a signed-in user, I want to edit my profile so that neighbors know who they are coordinating with. | Profile page loads current data and saves name, location, and bio. |
| High | As a signed-in user, I want to publish an item I no longer need so that someone nearby can reuse it. | Create form validates required fields and adds the item to listings. |
| Medium | As a user, I want to view item details so that I can understand condition, location, and pickup context. | Details page displays image, description, condition, category, location, and comments. |
| Medium | As a signed-in user, I want to comment on listings so that I can ask pickup questions. | Comments require authentication and appear on the details page after posting. |
| Medium | As a moderator, I want sentiment labels on comments so that negative conversations can be spotted quickly. | Sentiment endpoint returns positive, neutral, or negative and comments store the label. |
| Low | As a developer, I want CI and Docker packaging so that the project can be tested and deployed consistently. | GitHub Actions runs install, test, and build; Docker Compose starts the app. |

## Kanban Columns

- To Do: enhancements, cloud deployment, image upload support
- In Progress: feature branches under active development
- Review: pull requests awaiting tests and code review
- Done: current submitted capstone scope
