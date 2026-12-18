# SalonBook API — Backend Server

SalonBook API is the backend REST API for SalonBook, a salon appointment booking platform. Built with Node.js, Express.js, and MongoDB, it provides the core application functionality, including authentication, authorization, service management, appointment scheduling, user management, and payment processing.

The API implements role-based access control to ensure that customers and administrators can only access the resources and operations permitted by their roles. It also integrates Stripe Checkout to handle appointment payments securely.

## ✨ Key Features

- **RESTful API:** Well-structured REST endpoints for communication between the client and server.
- **Authentication:** Secure authentication integration with Better Auth.
- **JWT Verification:** JWT verification middleware for securing protected API endpoints.
- **Role-Based Authorization:** Server-side role verification for customer and administrator operations.
- **User Management:** Retrieve, update, block, and unblock customer accounts.
- **Service Management:** Create, retrieve, update, delete, activate, and deactivate salon services.
- **Appointment Booking:** Create and manage appointment requests with date and time-slot selection.
- **Booking Conflict Prevention:** Prevent duplicate active appointments for the same date and time slot.
- **Appointment Management:** Confirm or cancel appointment requests according to role-based permissions.
- **Payment Integration:** Stripe Checkout integration for confirmed appointments.
- **Transaction Management:** Store and retrieve verified payment transactions.
- **Image Uploads:** ImgBB integration for uploading and hosting service and profile images.
- **Profile Management:** Update permitted user profile information while protecting sensitive account fields.
- **Input Validation:** Validate incoming requests and prevent invalid data submissions.
- **Error Handling:** Consistent API error responses and centralized error handling.
- **CORS Configuration:** Configured cross-origin access for communication with the frontend application.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Runtime | Node.js |
| Backend Framework | Express.js |
| Language | TypeScript / JavaScript |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | Better Auth |
| Authorization | JWT, Role-Based Access Control |
| API Architecture | REST API |
| Payment Gateway | Stripe |
| Image Hosting | ImgBB |
| Security | JWT Verification, Environment Variables |
| Development Tools | npm, Git |

## 📦 Installation

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS recommended)
- npm or another compatible package manager
- MongoDB database (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone <SERVER_REPOSITORY_URL>
```

### 2. Navigate to the Project Directory

```bash
cd salonbook-server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and configure the following environment variables:

```env
PORT=
NODE_ENV=
CLIENT_URL=
DATABASE_URL=

BETTER_AUTH_SECRET=
BETTER_AUTH_URL=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

JWT_SECRET=

STRIPE_SECRET_KEY=

IMGBB_API_KEY=
```

Make sure to provide the appropriate values for your local development environment.

### 5. Start the Development Server

```bash
npm run dev
```

The API server will be available at the configured port.

For example:

```text
http://localhost:5000
```

### 6. Build for Production

If the project uses TypeScript compilation, run:

```bash
npm run build
```

### 7. Start the Production Server

```bash
npm run start
```

**Note:** Use the scripts defined in `package.json` if their names differ from the examples above.

## 🔐 Environment Variables

The following environment variables are required for the server application:

| Variable | Description |
|---|---|
| `PORT` | Server port |
| `NODE_ENV` | Application environment |
| `CLIENT_URL` | Frontend application URL |
| `DATABASE_URL` | MongoDB connection string |
| `BETTER_AUTH_SECRET` | Better Auth authentication secret |
| `BETTER_AUTH_URL` | Better Auth base URL |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `JWT_SECRET` | Secret used for JWT signing or verification, if separately configured |
| `STRIPE_SECRET_KEY` | Stripe secret API key |
| `IMGBB_API_KEY` | ImgBB image hosting API key |

**Security Note:**

- Keep all sensitive credentials in environment variables.
- Never commit `.env` files or secret credentials to GitHub.
- Do not expose Stripe secret keys, MongoDB credentials, or OAuth client secrets to the frontend.
- Enforce authentication and role-based authorization on all protected API endpoints.
- Do not allow clients to modify payment records or manually mark appointments as paid.

## 🗄️ Database Collections

The application uses MongoDB to manage the following primary collections:

| Collection | Description |
|---|---|
| `users` | Stores registered customer and administrator information |
| `services` | Stores salon services, pricing, descriptions, images, and availability |
| `appointments` | Stores customer appointment requests, scheduling information, and statuses |
| `transactions` | Stores verified payment transaction information |

## 🔄 Appointment & Payment Workflow

1. A customer submits an appointment request.
2. The appointment is stored with a default `Pending` status and `Unpaid` payment status.
3. An administrator reviews the appointment request.
4. The administrator confirms or cancels the appointment.
5. For confirmed appointments, the customer can initiate payment through Stripe Checkout.
6. After successful verification, the appointment payment status is updated to `Paid` and the transaction is stored.
7. The customer can view the updated payment status and transaction history.

## 🔗 API Security

The backend implements security measures to protect application resources:

- JWT verification middleware for protected endpoints.
- Server-side role verification for administrator and customer operations.
- Customers can only access and manage their own appointments.
- Administrators have access to authorized management operations.
- Blocked users are restricted from protected platform features.
- Appointment booking validates service availability and prevents duplicate active bookings.

## 🔗 Project Links

- **Live Website:** [SalonBook](<LIVE_WEBSITE_URL>)
- **Client Repository:** [GitHub Repository](<CLIENT_REPOSITORY_URL>)
- **Server Repository:** [GitHub Repository](<SERVER_REPOSITORY_URL>)

---

**SalonBook API** — Powering secure salon bookings, appointment management, and online payments.