# Inventory & Order Management System

A production-ready full-stack Inventory & Order Management System.

## Project Links

- **GitHub Repository**: https://github.com/Amaan0834/ethara_order_management
- **Backend Docker Image**: https://hub.docker.com/r/amaan0834/order-management-backend
- **Frontend Hosted URL**: https://ethara-order-management.vercel.app/
- **Backend API Hosted URL**: https://ethara-order-management-3.onrender.com

## Tech Stack

- **Backend**: Python FastAPI, SQLAlchemy ORM, PostgreSQL, Pydantic validation
- **Frontend**: React, Vite, React Router, Axios, Vanilla CSS
- **Containerization**: Docker, Docker Compose

## Features

- **Dashboard**: View summary stats (Total Products, Customers, Orders) and low-stock alerts (quantity in stock &le; 5).
- **Products**: Manage product inventory with unique SKUs and non-negative stock counts.
- **Customers**: Add and list customers with unique email validation.
- **Orders**: Create multi-product orders with transaction rollbacks, auto stock updates, and live stock capacity validation.
- **Design**: Professional flat design utilizing white backgrounds, light gray borders, and neutral tones.

## Environment Variables

### Backend (`/backend/.env`)

- `DATABASE_URL`: PostgreSQL connection string (e.g., `postgresql://postgres:postgres@localhost:5432/inventory_db`)
- `POSTGRES_USER`: Database username
- `POSTGRES_PASSWORD`: Database password
- `POSTGRES_DB`: Database name
- `PORT`: Service port (default: 8000)

### Frontend (`/frontend/.env`)

- `VITE_API_URL`: Backend API URL (default: `http://localhost:8000`)

---

## Docker Compose Setup

Run the entire system in multi-container Docker with database persistence:

1. Copy `.env.example` to `.env` in the root directory:
   ```bash
   cp .env.example .env
   ```
2. Build and start the containers:
   ```bash
   docker compose up --build
   ```
3. The frontend is accessible at `http://localhost`, and the backend API is at `http://localhost:8000`.

---

## Local Setup (Without Docker)

### Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL server

### Database Configuration

Create a PostgreSQL database named `inventory_db`.

### Backend Setup

1. Navigate to `/backend`:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy `.env.example` to `.env` and update configuration details.
5. Run the server:
   ```bash
   uvicorn main:app --reload
   ```

### Frontend Setup

1. Navigate to `/frontend`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and set `VITE_API_URL=http://localhost:8000`.
4. Run the development server:
   ```bash
   npm run dev
   ```

---

## API Endpoints

### Products

- `POST /products`: Add a product
- `GET /products`: List all products
- `GET /products/{id}`: Retrieve a product
- `PUT /products/{id}`: Edit a product
- `DELETE /products/{id}`: Delete a product

### Customers

- `POST /customers`: Register customer
- `GET /customers`: List all customers
- `GET /customers/{id}`: Retrieve customer details
- `DELETE /customers/{id}`: Delete customer

### Orders

- `POST /orders`: Place a transaction-validated order
- `GET /orders`: List orders
- `GET /orders/{id}`: View order details
- `DELETE /orders/{id}`: Cancel/delete order

### Dashboard

- `GET /dashboard`: Fetch summary stats

---

## Deployment Instructions

### Backend (Render / Railway / Fly.io)

1. Use the provided `backend/Dockerfile`.
2. Connect your repository to the service.
3. Configure the environment variables (`DATABASE_URL`, `POSTGRES_USER`, etc.).
4. The service will automatically bind to the dynamic `PORT` environment variable.

### Frontend (Vercel / Netlify)

1. Configure build command: `npm run build`
2. Configure build output directory: `dist`
3. Set the environment variable `VITE_API_URL` pointing to your deployed backend URL.
