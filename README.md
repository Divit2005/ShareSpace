# ShareSpace

A campus peer-to-peer lending and borrowing platform where students can share textbooks, scientific calculators, stationery, and everyday academic essentials within their college community.

## Tech Stack

- **Backend:** Java 17, Spring Boot 4.2, Spring Data JPA, Spring Security (BCrypt), PostgreSQL, Cloudinary (`cloudinary-http5`)
- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios, Lucide Icons

## Core Entities

1. **College** — `id`, `name`, `city`
2. **User** — `id`, `name`, `college`, `email`, `password` (BCrypt hashed), `department`, `yearOfStudy`
3. **Item** — `itemId`, `itemName`, `itemPhoto` (Cloudinary URL), `imagePublicId`, `owner`, `category`, `lendingType` (`FREE` / `PAID`), `price`, `status`
4. **BorrowRequest** — `id`, `item`, `borrower`, `lender`, `startDate`, `endDate`, `returnDate`, `status`
5. **Message** — `id`, `sender`, `receiver`, `item`, `content`, `sentAt`

## Local Setup

### 1. Backend (Spring Boot)

1. Create a PostgreSQL database named `sharespace`.
2. Copy `.env.example` to `.env` and fill in your PostgreSQL and Cloudinary credentials.
3. Run the application:
   ```bash
   ./mvnw spring-boot:run
   ```
   The API runs on `http://localhost:8080` (`GET /api/health` returns `{"status":"UP"}`).

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```
The app runs on `http://localhost:5173`.

## API Overview

| Resource | Endpoints |
|---|---|
| Health | `GET /api/health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` |
| Colleges | `GET/POST /api/colleges`, `GET/PUT/DELETE /api/colleges/{id}` |
| Users | `GET/PUT /api/users/{id}` |
| Items | `GET /api/items`, `POST /api/items` (`multipart/form-data`), `GET/PUT/DELETE /api/items/{id}`, `GET /api/items/owner/{ownerId}`, `PATCH /api/items/{id}/status` |
| Borrow Requests | `POST /api/borrow-requests`, `GET /api/borrow-requests/borrower/{id}`, `GET /api/borrow-requests/lender/{id}`, `PATCH /api/borrow-requests/{id}/{approve\|reject\|cancel\|return}` |
| Messages | `POST /api/messages`, `GET /api/messages/inbox/{userId}`, `GET /api/messages/conversation` |

## Deployment

- **Backend (Render / Railway / Fly.io):** Deploy using the included `Dockerfile`. Set the environment variables listed in `.env.example` (including `CORS_ALLOWED_ORIGINS` set to your deployed frontend URL).
- **Frontend (Vercel / Netlify):** Deploy the `frontend/` directory with `VITE_API_URL` set to `https://<your-backend-domain>/api`. SPA rewrites are included (`vercel.json` and `public/_redirects`).
