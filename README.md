# OceanWatch — Ocean Hazard Reporting & Social Media Analytics

Full-stack MERN platform for crowdsourced ocean hazard reporting, live geospatial mapping, social media sentiment analytics, and authority verification.

## Features
- **3-Step OTP Authentication:** Role-based signup and login for Community Guardians (`citizen`), Authorities (`official`), and Analysts (`analyst`).
- **Crowdsourced Hazard Reporting:** Submit coastal hazards with GPS coordinates, category, severity, and descriptions.
- **Live Hazard Map:** Interactive Leaflet map displaying verified citizen alerts and social media hotspots.
- **Social Media Analytics:** Keyword and urgency sentiment analysis visualized with Recharts.
- **Authority Admin Panel:** Quick verification (`Verify` / `Reject`) queue for pending reports, user management, and analytics.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, Leaflet.js, Recharts, Lucide React
- **Backend:** Node.js, Express.js, JWT Authentication
- **Database:** MongoDB (Mongoose with `2dsphere` GeoJSON indexing)

## Run Locally

### 1. Backend
```
cd server
node server.js
```

### 2.Frontend
```
cd client
npm install
npm run dev
```
