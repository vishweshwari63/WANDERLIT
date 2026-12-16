# WANDERLIT Authentication Setup & Production Deployment Guide

## 1. Architecture Overview
WANDERLIT uses a **Backend-for-Frontend (BFF)** session architecture:
- **Spring Boot (`http://localhost:8080`)** handles all OAuth 2.0 / OIDC authorization code exchanges, ID token validation, PKCE, state & nonce verification, Apple ES256 client-secret JWT signing, password hashing (BCrypt strength 12), and PostgreSQL persistence.
- **Session & CSRF Protection:** Authenticated sessions are stored server-side and referenced solely by an `HttpOnly` cookie (`WANDERLIT_SESSION`). State-changing API requests (`POST`, `PUT`, `PATCH`, `DELETE`) require the Spring Security CSRF token (`XSRF-TOKEN` cookie + `X-XSRF-TOKEN` header). No OAuth tokens or JWTs are exposed to `localStorage`.

---

## 2. OAuth Redirect URIs

### Local Development
- **Google:** `http://localhost:8080/login/oauth2/code/google`
- **Microsoft:** `http://localhost:8080/login/oauth2/code/microsoft`
- **Apple:** `http://localhost:8080/login/oauth2/code/apple` (Apple requires a public HTTPS domain or tunnel such as ngrok/Cloudflare Tunnel for live Sign in with Apple callbacks, because Apple does not permit plain `http://localhost` redirect URLs in production Apple Developer Services IDs.)

### Production (Example: `https://api.wanderlit.app`)
- **Google:** `https://api.wanderlit.app/login/oauth2/code/google`
- **Microsoft:** `https://api.wanderlit.app/login/oauth2/code/microsoft`
- **Apple:** `https://api.wanderlit.app/login/oauth2/code/apple`

---

## 3. Obtaining Provider Credentials

### A. Google Cloud Console
1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select your project.
2. Navigate to **APIs & Services -> OAuth consent screen** and configure **External** (or Internal), app name (`WANDERLIT`), support email, and scopes (`openid`, `profile`, `email`).
3. Go to **APIs & Services -> Credentials -> Create Credentials -> OAuth client ID**.
4. Choose **Web application**.
5. Add **Authorized JavaScript origins** (`http://localhost:5173` for dev, `https://wanderlit.app` for prod).
6. Add **Authorized redirect URIs** (`http://localhost:8080/login/oauth2/code/google` for dev, `https://api.wanderlit.app/login/oauth2/code/google` for prod).
7. Copy **Client ID** -> `GOOGLE_CLIENT_ID` and **Client Secret** -> `GOOGLE_CLIENT_SECRET`.

### B. Microsoft Entra Admin Center (App Registrations)
1. Open [Microsoft Entra admin center](https://entra.microsoft.com/) -> **Identity -> Applications -> App registrations -> New registration**.
2. Name the application `WANDERLIT`.
3. Under **Supported account types**, choose **Accounts in any organizational directory and personal Microsoft accounts** (corresponds to `MICROSOFT_TENANT_ID=common`).
4. Under **Redirect URI**, select **Web** and enter:
   - Dev: `http://localhost:8080/login/oauth2/code/microsoft`
   - Prod: `https://api.wanderlit.app/login/oauth2/code/microsoft`
5. Under **Overview**, copy **Application (client) ID** -> `MICROSOFT_CLIENT_ID`.
6. Under **Certificates & secrets -> Client secrets -> New client secret**, copy the secret **Value** -> `MICROSOFT_CLIENT_SECRET`.
7. Under **API permissions**, verify Microsoft Graph delegated permissions `openid`, `profile`, and `email` are present.

### C. Apple Developer Account (Sign in with Apple)
1. Open [Apple Developer Portal](https://developer.apple.com/account/) -> **Certificates, Identifiers & Profiles**.
2. **App ID:** Register an App ID (e.g., `com.yourdomain.wanderlit.app`) and enable **Sign In with Apple**.
3. **Services ID (Client ID):** Register a **Services ID** (e.g., `com.yourdomain.wanderlit.web`), enable **Sign In with Apple**, and click **Configure**:
   - Primary App ID: select the App ID created above.
   - Domains and Subdomains: `api.wanderlit.app` (or your HTTPS tunnel domain in dev).
   - Return URLs: `https://api.wanderlit.app/login/oauth2/code/apple`.
   - Note: Apple sends `response_mode=form_post` to this URL.
4. **Private Key (`.p8`):** Go to **Keys -> +**, enable **Sign In with Apple**, associate the Primary App ID, register, and download the `.p8` file once.
   - Store the `.p8` file outside the git repository (e.g., `/etc/wanderlit/secrets/AuthKey_XXXX.p8`).
5. Set environment variables:
   - `APPLE_CLIENT_ID` = Services ID (`com.yourdomain.wanderlit.web`)
   - `APPLE_TEAM_ID` = 10-character Apple Team ID (Membership tab)
   - `APPLE_KEY_ID` = 10-character Key ID of the `.p8` key
   - `APPLE_PRIVATE_KEY_PATH` = absolute file path to the `.p8` file

---

## 4. Local Setup Instructions
1. Ensure PostgreSQL 17 is running with database `wanderlit_db`.
2. Copy `backend/.env.example` to `backend/.env` (or export variables in your shell) and fill in database & provider credentials.
3. Copy `frontend/.env.example` to `frontend/.env` (`VITE_BACKEND_URL=http://localhost:8080`).
4. Start the backend (`backend/`):
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
   Flyway automatically applies `V1__create_auth_schema.sql` to `wanderlit_db`.
5. Start the frontend (`frontend/`):
   ```powershell
   npm install
   npm run dev
   ```
6. Visit `http://localhost:5173/login`.

---

## 5. Production Deployment Checklist
- Terminate TLS/HTTPS at your reverse proxy or load balancer and forward `X-Forwarded-Proto`, `X-Forwarded-Host`, and `X-Forwarded-For` (`server.forward-headers-strategy=framework` is enabled).
- Set `SESSION_COOKIE_SECURE=true`.
- Set `FRONTEND_URL=https://wanderlit.app` and `BACKEND_URL=https://api.wanderlit.app`.
- If frontend and backend are on different domains (cross-site), set `SESSION_COOKIE_SAME_SITE=none` (with `SESSION_COOKIE_SECURE=true`) so session & CSRF cookies flow across `https://` origins. Prefer hosting frontend and API under the same parent domain (e.g., `wanderlit.app` and `api.wanderlit.app`) with `SameSite=Lax` when possible.
- Set `REQUIRE_VERIFIED_EMAIL_LOGIN=true` and wire `AuthMailService` to your transactional email provider (SMTP / SES / Postmark).
- Store all secrets and `.p8` keys in your cloud secret manager or mounted read-only secret volumes—never inside source control or frontend bundles.
