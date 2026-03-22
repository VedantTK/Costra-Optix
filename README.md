# Costra Optix - Multi-Cloud Cost Intelligence Dashboard

![Costra Optix Logo](frontend/public/vite.svg)

Costra Optix is a premium, open-source Cloud Cost Management and Optimization platform. It provides a unified view of your spending across AWS, Azure, and Google Cloud, helping teams identify waste and optimize their cloud infrastructure.

## 🚀 Key Features

- **Multi-Cloud Dashboard**: Unified visibility across AWS, Azure, and GCP.
- **Draggable & Resizable UI**: Fully customizable dashboard layout that persists across sessions.
- **Advanced Cost Insights**: AI-driven recommendations to reduce waste (e.g., idle instances, unattached disks).
- **Regional Service Analysis**: Granular breakdown of costs by region and service.
- **Interactive Reports**: Filter by date range, cloud provider, and custom categories.
- **Premium Dark Mode**: High-contrast, accessibility-focused dark theme for professional use.
- **Currency Localization**: Support for multiple currencies (USD, EUR, GBP, INR, JPY).
- **Secure Credential Management**: Encrypted storage for cloud access keys.

## 🛠 Tech Stack

### Frontend
- **React 18** with Vite
- **Tailwind CSS** (Custom Design System)
- **Lucide React** (Icons)
- **Recharts** (Data Visualization)
- **React Grid Layout** (Customizable Dashboard)
- **Headless UI** (Accessible Components)

### Backend
- **Node.js & Express**
- **PostgreSQL** (Relational Data)
- **Redis** (Caching & Sessions)
- **Docker & Docker Compose** (Containerization)

## 🚦 Getting Started

### Prerequisites
- Docker and Docker Compose installed on your machine.
- Cloud provider credentials (AWS IAM keys, Azure Service Principal, or GCP Service Account).

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/VedantTK/Costra-Optix.git
   cd Costra-Optix
   ```

2. **Environment Setup**:
   The project comes with a pre-configured `docker-compose.yml`. You can adjust environment variables in the `backend` and `frontend` directories if needed.

3. **Run with Docker Compose**:
   ```bash
   docker-compose up --build -d
   ```

4. **Access the Application**:
   - **Frontend**: [http://localhost:3000](http://localhost:3000)
   - **Backend API**: [http://localhost:4000](http://localhost:4000)

## 📦 Project Structure

```text
Costra-Optix/
├── frontend/             # React application (Vite + Tailwind)
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── pages/        # Main application views
│   │   └── context/      # State management (Auth, Currency, Theme)
├── backend/              # Node.js Express API
│   ├── src/
│   │   ├── services/     # Business logic & Cloud Adapters
│   │   ├── controllers/  # API endpoints
│   │   └── db/           # Migrations & Models
├── docker-compose.yml    # Orchestration for all services
└── README.md             # You are here
```

## 🔐 Security Note
All cloud credentials stored in the application are encrypted at rest using industry-standard AES-256-GBC. Ensure the `ENCRYPTION_KEY` in your `docker-compose.yml` is kept secret and never committed to version control.

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.

---
Built with ❤️ for Cloud Engineers.
