# ShareSpace 📚🤝

<p align="center">
  A campus sharing app for borrowing and lending the things students need.
</p>

<p align="center">
  <img alt="Java 17" src="https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white">
  <img alt="Spring Boot 4.2" src="https://img.shields.io/badge/Spring%20Boot-4.2-6DB33F?logo=springboot&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white">
  <img alt="License not specified" src="https://img.shields.io/badge/license-not%20specified-lightgrey">
</p>

ShareSpace helps students in the same college discover useful items, ask to borrow them, and coordinate with the owner. Students can list items for free or for a price, manage borrow requests, and chat through item-specific conversations.

## ✨ What you can do

- Create an account with college and study details, then sign in with JWT authentication.
- Browse available items and search or filter listings.
- List an item with a photo, category, lending type, and optional price.
- Request, approve, reject, cancel, and mark a borrow as returned.
- View your listings and borrowing activity from your dashboard.
- Message another student about an item. Messages are stored in PostgreSQL; the open conversation checks for updates every five seconds.
- Upload listing photos through Cloudinary.

## 🧰 Tech stack

| Area | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, Tailwind CSS, Lucide React |
| Backend | Java 17, Spring Boot 4.2, Spring MVC, Spring Data JPA, Spring Security |
| Authentication | JWT access tokens, BCrypt password hashing |
| Database | PostgreSQL |
| Image storage | Cloudinary |
| Deployment | Docker backend; Vite frontend |

## 🏗️ How it fits together

```mermaid
flowchart LR
    Browser[React + Vite frontend] -->|REST / JSON + Bearer JWT| API[Spring Boot API]
    API --> Security[Spring Security]
    Security --> Controllers[Controllers and services]
    Controllers --> JPA[Spring Data JPA]
    JPA --> DB[(PostgreSQL)]
    Controllers -->|Upload listing images| Cloudinary[Cloudinary]
    Browser -.->|Poll conversation every 5 seconds| API
```

## 🚀 Run it locally

### Requirements

- Java 17
- Node.js and npm
- A PostgreSQL database
- A Cloudinary account for item photo uploads

### 1. Clone the repository

```bash
git clone https://github.com/Divit2005/ShareSpace.git
cd ShareSpace
```

### 2. Configure the backend

Copy `.env.example` to `.env` in the repository root, then fill in your local PostgreSQL and Cloudinary values. Spring Boot loads this file through `application.properties`.

```powershell
Copy-Item .env.example .env
```

Example local settings:

```dotenv
PORT=8080
DB_URL=jdbc:postgresql://localhost:5432/sharespace
DB_USERNAME=postgres
DB_PASSWORD=your_local_database_password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

CORS_ALLOWED_ORIGINS=http://localhost:5173
JWT_SECRET=your_base64_encoded_random_secret

JPA_DDL_AUTO=update
JPA_SHOW_SQL=false
```

`JWT_SECRET` must be a Base64-encoded random value with at least 32 bytes. To generate one in PowerShell:

```powershell
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

Keep `.env` private. Never commit real passwords, API keys, or JWT secrets.

Start the backend from the repository root:

```powershell
.\mvnw.cmd spring-boot:run
```

On macOS or Linux:

```bash
./mvnw spring-boot:run
```

The backend listens at `http://localhost:8080` by default.

### 3. Configure and start the frontend

In `frontend/`, copy `.env.example` to `.env` and make sure it points to your local backend:

```dotenv
VITE_API_URL=http://localhost:8080/api
```

Then start Vite:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. If there are no colleges in the database yet, use **Add College** during registration to create one.

## 🔌 API overview

Base URL for local development: `http://localhost:8080/api`

| Area | Routes |
|---|---|
| Authentication | `POST /auth/register`, `POST /auth/login` |
| Colleges | `GET /colleges`, `GET /colleges/{id}`, `POST /colleges`, `PUT /colleges/{id}`, `DELETE /colleges/{id}` |
| Users | `GET /users/{id}`, `PUT /users/{id}` |
| Items | `GET /items`, `GET /items/{itemId}`, `GET /items/owner/{ownerId}`, `POST /items`, `PUT /items/{itemId}`, `PATCH /items/{itemId}/status`, `DELETE /items/{itemId}` |
| Borrow requests | `POST /borrow-requests`, `GET /borrow-requests/{id}`, `GET /borrow-requests/borrower/{id}`, `GET /borrow-requests/lender/{id}` |
| Borrow request actions | `PATCH /borrow-requests/{id}/approve`, `/reject`, `/cancel`, `/return` |
| Messages | `POST /messages`, `GET /messages/inbox/{userId}`, `GET /messages/conversation?itemId=…&user1Id=…&user2Id=…` |

Login and registration return an access token. The frontend sends it on protected requests as `Authorization: Bearer <token>`. Item creation uses `multipart/form-data` so it can include an image.

## ☁️ Deployment notes

The backend can be built from the included `Dockerfile`. The frontend is the `frontend/` Vite project and can be deployed as a static site.

Set these values in the backend host’s environment settings:

- `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` for PostgreSQL.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for image uploads.
- `JWT_SECRET` for signing access tokens.
- `CORS_ALLOWED_ORIGINS` to the frontend’s exact production origin, for example `https://your-site.vercel.app` (no trailing slash).
- `JPA_DDL_AUTO` and `JPA_SHOW_SQL` to the desired deployment settings.

Set `VITE_API_URL` in the frontend host to the backend URL ending in `/api`, for example `https://your-api.onrender.com/api`. Vite embeds `VITE_` values in the built frontend, so they are public; do not put secrets there.

## 📁 Repository layout

```text
src/main/java/project/ShareSpace/   Spring Boot API
src/main/resources/                 Backend configuration
src/test/                           Backend tests
frontend/src/                       React application
frontend/public/                    Static frontend assets and SPA redirects
Dockerfile                          Backend container build
```

## 📝 Notes

- Conversation updates use five-second HTTP polling; messages are not pushed over WebSockets.
- `JPA_DDL_AUTO=update` is convenient while developing. For a long-lived production database, use versioned migrations and a validation mode instead of automatic schema updates.
- The root URL `/` is not a backend page. Try an API route such as `GET /api/items` when checking the backend.
