# 🛍️ E-Commerce Web Application

A modern, full-stack E-Commerce Web Application built with **Next.js, TypeScript, Tailwind CSS, MongoDB, and Mongoose**. The platform provides a seamless online shopping experience for customers along with a dedicated admin dashboard for managing products, orders, customers, and business performance.

---

## 📌 Project Overview

The E-Commerce Web Application is designed to simplify online shopping through an intuitive storefront and a powerful administration panel.

The application provides two major interfaces:

- **Customer Storefront:** Allows users to explore products, search and filter items, manage their shopping cart and wishlist, place orders, and track purchases.
- **Admin Dashboard:** Allows administrators to manage products, monitor orders, manage customers, and analyze sales and revenue statistics.

The project follows a full-stack architecture using Next.js App Router and MongoDB.

---

## ✨ Key Features

### 🛒 Customer Storefront

- Responsive homepage with promotional sections.
- Browse products and categories.
- Search products by name and keywords.
- Filter products by category, brand, and price.
- Sort products by price, popularity, and latest arrivals.
- Dynamic product detail pages.
- Product images, descriptions, pricing, and ratings.
- Add products to shopping cart.
- Add products to wishlist.
- Persistent cart using Zustand.
- Secure user registration and login.
- Google authentication.
- Checkout with Cash on Delivery (COD).
- View order history and order details.
- Track order status.
- Cancel eligible orders.
- Request returns for eligible delivered orders.
- Submit reviews for purchased products.

### ⚙️ Admin Dashboard

- Dedicated admin authentication and authorization.
- Dashboard with business statistics.
- Total products, users, and orders.
- Revenue and sales analytics.
- Product management (Create, Read, Update, Delete).
- Manage product categories and inventory.
- Search, filter, and paginate products.
- Manage customer orders.
- Update order statuses.
- Monitor customer information.
- View revenue statistics.
- Track top-selling products.

### 🔐 Authentication & Security

- Credentials-based authentication.
- Google OAuth integration.
- Password hashing.
- Role-based access control.
- Protected admin routes.
- Server-side authorization.
- Secure environment variable management.
- Form validation using Zod.

---

## 🧰 Technology Stack

| Category | Technology |
|---|---|
| Frontend Framework | Next.js |
| Programming Language | TypeScript |
| UI Styling | Tailwind CSS |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | Auth.js (NextAuth) |
| State Management | Zustand |
| Form Handling | React Hook Form |
| Validation | Zod |
| Backend | Next.js Server Actions & Route Handlers |
| Charts & Analytics | Recharts (if configured) |
| Icons | Lucide React |
| Deployment | Vercel |

---

## 📂 Project Structure

```text
ecommerce/
│
├── public/
│   └── images/
│
├── src/
│   ├── app/
│   │   ├── (store)/
│   │   │   ├── page.tsx
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── about/
│   │   │   └── contact/
│   │   │
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   │
│   │   ├── (account)/
│   │   │   ├── orders/
│   │   │   ├── wishlist/
│   │   │   └── profile/
│   │   │
│   │   ├── admin/
│   │   │   ├── page.tsx
│   │   │   ├── products/
│   │   │   ├── orders/
│   │   │   └── users/
│   │   │
│   │   └── api/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── store/
│   │   ├── cart/
│   │   ├── orders/
│   │   └── admin/
│   │
│   ├── lib/
│   │   ├── services/
│   │   ├── validations/
│   │   ├── stores/
│   │   └── mongodb.ts
│   │
│   ├── models/
│   ├── hooks/
│   └── types/
│
├── scripts/
│   └── seed.ts
│
├── .env.example
├── .env.local
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

*Note: The structure above represents the intended architecture. Keep the README synchronized with the actual project files.*

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd ecommerce
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000

MONGODB_URI=your_mongodb_connection_string

AUTH_SECRET=your_auth_secret
AUTH_URL=http://localhost:3000

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Replace the placeholder values with your actual configuration.

**Important:**
- Never upload `.env.local` to GitHub.
- Never expose database credentials or authentication secrets.
- Keep `.env.example` free of real credentials.

### 5. Start the Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

### 6. Build for Production

```bash
npm run build
```

Start the production server:

```bash
npm start
```

---

## 🗄️ Database

The application uses MongoDB with Mongoose for database management.

The database is responsible for storing:

- User information
- Product information
- Shopping carts
- Customer orders
- Product reviews
- Revenue records

### Database Models

| Model | Purpose |
|---|---|
| User | Stores customer and admin information |
| Product | Stores product details and inventory |
| Cart | Manages shopping cart data |
| Order | Stores customer orders |
| Review | Stores product reviews and ratings |
| RevenueEntry | Tracks collected revenue |

The database connection is managed through a reusable MongoDB connection utility.

---

## 🔑 Application Routes

### Customer Routes

| Route | Description |
|---|---|
| `/` | Homepage |
| `/products` | Browse products |
| `/products/[id]` | Product details |
| `/categories` | Browse categories |
| `/cart` | Shopping cart |
| `/wishlist` | Wishlist |
| `/login` | User login |
| `/register` | User registration |
| `/orders` | Customer orders |
| `/about` | About page |
| `/contact` | Contact page |

### Admin Routes

| Route | Description |
|---|---|
| `/admin` | Admin dashboard |
| `/admin/products` | Manage products |
| `/admin/products/new` | Add new product |
| `/admin/orders` | Manage orders |
| `/admin/users` | Manage customers |

---

## 🔒 Security

Security is an important part of this application.

The project follows these practices:

- Secure authentication and session management.
- Hashed passwords.
- Role-based authorization.
- Server-side input validation.
- Protected admin operations.
- Secure database connection.
- Environment variables for sensitive configuration.
- Server-side verification of product prices and inventory during checkout.

---

## 🚀 Future Enhancements

Potential improvements include:

- Enhanced product recommendation system.
- Advanced sales analytics.
- Improved product discovery.
- Customer notification system.
- Performance optimization.
- Additional accessibility improvements.

---

## 🎯 Project Objectives

The main objectives of this project are:

1. Develop a complete full-stack E-Commerce application.
2. Build a responsive and user-friendly shopping interface.
3. Implement secure authentication and authorization.
4. Integrate MongoDB for persistent data management.
5. Develop product, cart, wishlist, and order management.
6. Create a dedicated admin dashboard.
7. Apply modern Next.js development practices.
8. Understand real-world full-stack application architecture.

---

## 👩‍💻 Developer

**Kreya Panchal**

Full-Stack Developer | Student

---

## 📄 License

This project is developed for educational and learning purposes.

---

⭐ If you find this project interesting, consider giving the repository a star!
