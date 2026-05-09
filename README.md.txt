# 🅿 ParkSmart — Full Stack Parking Slot Booking System

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | Spring Boot 3.2 |
| Database | MySQL 8 |
| Security | JWT Authentication |

## Project Structure
ParkSmart-FullStack/
├── backend/     ← Spring Boot Project
└── frontend/    ← React Project

## Setup Instructions

### Step 1 — Database
1. Create database: parksmart
2. Run parking_schema.sql

### Step 2 — Backend
1. Open backend folder in Eclipse
2. Update application.properties with MySQL password
3. Run ParksmartApplication.java
4. Server starts at http://localhost:9090

### Step 3 — Frontend
1. Open frontend folder in VS Code
2. Run: npm install
3. Run: npm run dev
4. Open: http://localhost:3000

## API Endpoints
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/slots | Get all slots |
| POST | /api/bookings | Book a slot |
| GET | /api/bookings/my | My bookings |
| DELETE | /api/bookings/{id} | Cancel booking |
| GET | /api/admin/bookings | All bookings |
| PUT | /api/admin/slots/{id}/release | Release slot |

## Login Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@parksmart.com | admin123 |
| User | Register yourself | - |