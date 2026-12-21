# Enterprise CRM System

A modern, full-stack CRM application built with React, Django REST Framework, and Electron.

## 🚀 Key Features

### 1. **Dashboard & Analytics**
*   **Real-time KPI Cards**: Track Total Customers and Pipeline Value.
*   **Visual Analytics**: "Deals by Stage" bar chart powered by `recharts`.
*   **Recent Activity**: Quick view of upcoming tasks.

### 2. **Deal Management (Sales Pipeline)**
*   **Visual Kanban Board**: Drag-and-drop deals between stages (Lead, Qualified, Negotiation, Won/Lost).
*   **Deal Details**: Track value, expected close date, and associated customer.
*   **CRUD Operations**: Full create, read, update, and delete capabilities.

### 3. **Customer Management**
*   **Centralized Database**: Store and manage customer contact info (Email, Phone, Company).
*   **Search & Filter**: Quickly find customers by name or company.

### 4. **Task Management**
*   **Productivity Tools**: Create, assign, and track tasks.
*   **Task Prioritization**: Set priorities (High, Medium, Low) and due dates.
*   **Status Tracking**: toggle tasks between Pending and Completed.

### 5. **User Management & Security**
*   **Role-Based Access Control (RBAC)**:
    *   **ADMIN**: Full access to all modules, including User Management.
    *   **MANAGER**: Can manage deals, tasks, and customers.
    *   **SALES**: Focused on own deals and tasks.
*   **Admin Console**: Dedicated UI for Admins to create and manage system users.
*   **Secure Authentication**: JWT-based login with refresh tokens.

---

## 🛠️ Tech Stack

### **Frontend**
*   **Framework**: React 19 (Vite)
*   **Language**: TypeScript
*   **Styling**: Pure CSS Modules with CSS Variables (Dark/Light mode ready)
*   **Icons**: Lucide React
*   **Charts**: Recharts
*   **State Management**: React Context (Auth, Toast)
*   **HTTP Client**: Axios with Interceptors

### **Backend**
*   **Framework**: Django REST Framework (DRF)
*   **Database**: PostgreSQL / SQLite (Dev)
*   **Authentication**: Simple JWT
*   **API Documentation**: Swagger / OpenAPI

---

## 📦 Setup Instructions

### **Prerequisites**
*   Node.js (v18+)
*   Python (v3.10+)

### **0. Database**

```bash
docker-compose up -d
```

This starts PostgreSQL 15 on port 5432 with the `crm_db` database. Without Docker, point the `DB_*` values in `backend/.env` at any PostgreSQL instance.

### **1. Backend Setup**
```bash
cd backend
# Copy the example environment file and fill in the values
cp .env.example .env
# Create virtual environment
python -m venv venv
# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create Superuser (Admin)
python manage.py createsuperuser

# Start Server
python manage.py runserver
```

### **2. Frontend Setup**
```bash
cd frontend
# Install dependencies
npm install

# Start Development Server
npm run dev
```

### **3. Desktop App (Electron)**
```bash
cd desktop
# Install dependencies
npm install

# Run Desktop App
npm start
```

---

## 👥 Default Roles & Permissions

| Feature | Admin | Manager | Sales |
| :--- | :---: | :---: | :---: |
| **View Dashboard** | ✅ | ✅ | ✅ |
| **Manage Users** | ✅ | ❌ | ❌ |
| **Manage Deals** | ✅ | ✅ | ✅ |
| **Manage Tasks** | ✅ | ✅ | ✅ |
| **Manage Customers** | ✅ | ✅ | ✅ |

---

## 🌍 Internationalization (i18n)
*   **English & Arabic Support**: Fully localized UI.
*   **RTL Support**: Automatic layout adjustment for Arabic users.
