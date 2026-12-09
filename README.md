# Job Seeker Portal

A full-stack job portal built with the **MERN stack**. The platform provides separate experiences for employers and job seekers, including job listings, applications, profile management, and authentication.

**Live Demo:** https://job-seeker-portal-six.vercel.app  
**Repository:** https://github.com/Swayam1256/job-seeker-portal

> **Note:** This is a portfolio project. Any sample job listings or company names displayed in the application are demonstration data, not verified employment opportunities.

## Features

### Authentication
- Email and password sign-up and login.
- Google sign-in and sign-up.
- JWT-based authentication.
- Role-based access for **Employers** and **Job Seekers**.
- Password reset flow through email.

### Job Seekers
- Browse available job listings.
- Search and filter jobs by title and location.
- View job descriptions, salary information, locations, and required skills.
- Apply for jobs.
- Track application status.
- Manage profile information.
- Upload a profile photo and resume.

### Employers
- Create and publish job listings.
- View and manage posted jobs.
- Review applicants for each job.
- Accept or reject applications.
- Delete job listings.

### Interface
- Responsive user interface.
- Separate dashboards for employers and job seekers.
- Job cards and detailed job views.
- Toast notifications for user actions.

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP requests | Axios |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, Google Identity Services |
| Password security | bcrypt |
| File uploads | Multer |
| Email | Resend / Nodemailer |
| Notifications | React Hot Toast |
| Icons | Lucide React |
| Deployment | Vercel (frontend), Render (backend) |

## Project Structure

```text
job-seeker-portal/
├── client/                 # React + Vite frontend
│   ├── src/
│   ├── public/
│   └── package.json
│
└── Server/                 # Express + MongoDB backend
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── uploads/
    ├── server.js
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB database (local MongoDB or MongoDB Atlas)
- Google OAuth Web Client ID (for Google authentication)
- Email provider credentials if you want to test password-reset emails

### 1. Clone the repository

```bash
git clone https://github.com/Swayam1256/job-seeker-portal.git
cd job-seeker-portal
```

### 2. Configure the backend

Open a terminal in the project root:

```bash
cd Server
npm install
```

Create a `.env` file inside the `Server/` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id

FRONTEND_URL=http://localhost:5173

RESEND_API_KEY=your_resend_api_key
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_password_or_provider_credential
RESET_PASSWORD_SECRET=your_reset_password_secret
```

Use the exact email-related variable names required by your backend email configuration. Do not commit your `.env` file or share secret values.

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Configure the frontend

Open a second terminal from the project root:

```bash
cd client
npm install
```

Create a `.env` file inside the `client/` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

Start the frontend:

```bash
npm run dev
```

Vite will display the local frontend URL, usually:

`http://localhost:5173`

### 4. Google OAuth configuration

In Google Cloud Console, configure an OAuth 2.0 Client ID with the application type **Web application**.

Add these authorized JavaScript origins:

- `http://localhost:5173`
- Your deployed frontend origin: `https://job-seeker-portal-six.vercel.app`

Use the same **Client ID** in both the frontend and backend environment variables. The OAuth Client Secret is not required for this Google Identity Services credential-verification flow.

## Environment Variables

| Variable | Location | Purpose |
|---|---|---|
| `MONGO_URI` | Backend | MongoDB connection string |
| `JWT_SECRET` | Backend | Signs application JWTs |
| `GOOGLE_CLIENT_ID` | Backend | Verifies Google ID tokens |
| `PORT` | Backend | Backend server port |
| `FRONTEND_URL` | Backend | Frontend URL used by backend flows |
| `RESEND_API_KEY` | Backend | Email provider API key |
| `EMAIL_USER`, `EMAIL_PASS` | Backend | Email configuration, if used by the configured mail flow |
| `RESET_PASSWORD_SECRET` | Backend | Password-reset token secret, if used by the configured flow |
| `VITE_API_URL` | Frontend | Backend API base URL |
| `VITE_GOOGLE_CLIENT_ID` | Frontend | Google sign-in client ID |

Never commit environment files, database credentials, API keys, JWT secrets, or OAuth client secrets to GitHub.

## Deployment

- **Frontend:** deployed on Vercel.
- **Backend:** deployed on Render.
- **Database:** MongoDB.

Set the production environment variables in the respective hosting dashboards. Frontend variables prefixed with `VITE_` are embedded at build time, so redeploy the frontend after changing them.

## Future Improvements

- Pagination and advanced job filters.
- Job bookmarking and saved searches.
- Employer company profiles.
- Automated tests and CI/CD checks.
- Improved analytics for employer dashboards.

## Author

**Swayam Samarpan Ray**  
[GitHub](https://github.com/Swayam1256) · [LinkedIn](https://linkedin.com/in/swayam-samarpan-ray-6b306b371/)
