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
git clone https://github.com/abeerahmed576/ph-b14-assign09-salonbook-server
```

### 2. Navigate to the Project Directory

```bash
cd ph-b14-assign09-salonbook-server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and configure the following environment variables:

```env
CLIENT_URL=
MONGODB_URI=
STRIPE_SECRET_KEY=
```

Make sure to provide the appropriate values for your local development environment.

**Security Note:**

- Keep all sensitive credentials in environment variables.
- Never commit `.env` files or secret credentials to GitHub.
- Do not expose Stripe secret keys, MongoDB credentials, or OAuth client secrets to the frontend.
- Enforce authentication and role-based authorization on all protected API endpoints.
- Do not allow clients to modify payment records or manually mark appointments as paid.

### 5. Start the Server

```bash
npx nodemon index.js
```

The API server will be available at `localhost:8000`.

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

- **Live Website:** [SalonBook](https://ph-b14-assign09-salonbook-client.vercel.app)
- **Client Repository:** [GitHub Repository](https://github.com/abeerahmed576/ph-b14-assign09-salonbook-client)
- **Server Repository:** [GitHub Repository](https://github.com/abeerahmed576/ph-b14-assign09-salonbook-server)