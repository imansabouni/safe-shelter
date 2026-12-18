# 🛡️ Safe Shelter

> **A Full-Stack Disaster Shelter Management System**  
> Developed as a Computer Engineering Graduation Project.

![Laravel](https://img.shields.io/badge/Laravel-11-red?style=for-the-badge&logo=laravel)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![React Native](https://img.shields.io/badge/React_Native-Expo-000020?style=for-the-badge&logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql)

---
<p align="center">
  <img src="assets/images/dashboard.png" width="300"/>
</p>

## 📌 Project Purpose

Safe Shelter is a full-stack disaster management platform developed to improve emergency response by providing a centralized system for managing shelters, coordinating volunteers, tracking resources, and assisting disaster victims during emergency situations.

The system consists of three integrated applications:

- 🌐 Web Administration Panel
- 📱 Mobile Application
- ⚙️ Laravel REST API Backend

---

## ✨ Key Features

- 🏠 Shelter Management
- 👨‍👩‍👧 Family Card Management
- 📷 QR Code Check-in / Check-out
- 🗺️ Offline Map Support
- 📍 Smart Shelter Navigation
- 📦 Resource Monitoring
- ❤️ Donation Management
- 🚨 Emergency Help Requests
- 🔔 Notifications
- 👥 Volunteer Coordination

---

## 🛠️ Tech Stack

### Backend

- Laravel
- PHP
- MySQL
- Laravel Sanctum
- REST API

### Web

- React
- TypeScript
- Vite
- Tailwind CSS
- Axios

### Mobile

- React Native
- Expo
- React Navigation

## Offline Map Tile Generator

To support offline navigation during emergency situations, the project includes a Python utility that downloads OpenStreetMap tiles for a specified geographic area.

### Features

- Download OpenStreetMap tiles
- Configurable geographic bounding box
- Multiple zoom levels
- Automatic folder organization (`tiles/z/x/y.png`)
- Request throttling to respect OpenStreetMap usage policy

### Technologies

- Python
- Requests
- OpenStreetMap Tile Server

### Usage

```bash
pip install requests
python scripts/download_tiles.py
```

### Output

```
tiles/
├── 16/
├── 17/
└── 18/
```
---

## 📂 Project Structure

```text
Safe_Shelter
│
├── backend
├── web
├── mobile
└── assets
    └── images
```

---

## 🌐 Web Screenshots

| Shelters | Resources |
|----------|-----------|
| ![Shelters](assets/images/shelter_web.png) | ![Resources](assets/images/Resources_web.png) |

| Families | Emergency Requests |
|----------|--------------------|
| ![Families](assets/images/family_web.png) | ![Emergency requests](assets/images/emergency_web.png) |

| Invite User |
|-------------|
| ![Invite user](assets/images/invite_web.png) |

---

## 📱 Mobile Screenshots

| Home | Offline Map |
|------|-------------|
| ![Home](assets/images/home_mobile.png) | ![Offline map](assets/images/offlineMap_mobile.png) |

| Internal Shelter Map | Family |
|----------------------|--------|
| ![Internal shelter map](assets/images/InternalMap_mobile.png) | ![Family](assets/images/family_mobile.png) |

| Friends |
|---------|
| ![Friends](assets/images/friends_mobile.png) |

---

## 🌟 Highlights

- Offline Map Support
- QR-based Shelter Entry & Exit
- Family Card Management
- Resource & Donation Tracking
- Emergency Help Requests
- Smart Shelter Navigation
- Responsive Web Dashboard
- RESTful API Architecture

---

## 🚀 Installation

### Backend

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

### Web

```bash
cp .env.example .env   # set VITE_API_URL to your Laravel API address
npm install --legacy-peer-deps
npm run dev
```

### Mobile

```bash
npm install
npx expo start
```

### Tests

The API tests need MySQL/MariaDB (some migrations do not run on SQLite):

```bash
cd backend
DB_CONNECTION=mysql DB_DATABASE=shelter_test DB_USERNAME=root DB_PASSWORD= php artisan test
```

---

## 🔐 Security

- Web admin panel endpoints require a Sanctum Bearer token (`auth:sanctum`).
- Endpoints used by the mobile family app remain public for now; the mobile app fetches only its own family (`/cards/by-code/{code}`).

---

## 👩‍💻 Developer

**Iman Sabouni**

Bachelor of Computer Engineering

Istanbul Arel University

Graduation Project – 2026

---

## 📄 License

This project was developed for educational and demonstration purposes.

---

⭐ If you found this project interesting, feel free to star the repository.