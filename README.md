# Planwise360 🚀

> A comprehensive, real-time productivity and goal-tracking platform designed to help you seamlessly manage tasks, schedule events, and achieve your milestones.

Planwise360 is a full-stack application leveraging the power of **Next.js** for a lightning-fast, reactive frontend and a robust **Django/Channels** backend for real-time WebSocket communication, AI integration, and rock-solid data tracking.

## ✨ Key Features

- **Real-Time Dashboard:** Your metrics, tasks, and goals instantly sync across all your devices using WebSockets (Django Channels) with zero-latency updates.
- **Usage-Aware Goal Progress:** Goal progress now reflects both goal completion and recent system activity so the dashboard shows real engagement, not static placeholders.
- **Task & Event Management:** Keep track of your daily schedule, manage active tasks, and seamlessly convert plans into actions using unified dashboard Modals.
- **Goal Tracking:** Establish objectives with dynamic progress bars mathematically validated so your charting stays clean and accurate.
- **AI Integration (Gemini):** Embedded AI capabilities (via Google Gemini) for intelligent planning, content ingestion, and smart recommendations.
- **Rich Notifications & Alerts:** Cross-platform notification system combining real-time UI bells, unread counts, notification dropdowns, and outbound HTML SMTP emails.
- **PDF Report Generation:** Compile your productivity stats into downloadable reports.
- **Collaborative Architecture:** Built-in routes and data structures designed for multiuser synchronization and permissions.

## 🛠 Tech Stack

### Frontend
- **Framework:** Next.js (React)
- **Styling:** Tailwind CSS
- **Components:** Base UI / Radix UI integrations (Custom UI library)
- **Charts:** Recharts (Responsive & Dynamic data visualization)

### Backend
- **Core:** Django & Django REST Framework (DRF)
- **Real-time Engine:** Django Channels (WebSockets)
- **Database:** SQLite (default) / PostgreSQL scalable
- **Asynchronous Tasks:** Celery
- **AI/LLM:** Google Gemini API Client (`utils/gemini_client.py`)

## ✅ Current Status

- Dashboard data is backed by real user activity, including task creation, event creation, diary entries, and goal updates.
- The top-left dashboard bell now shows actual unread notifications from the backend notification store.
- Backend validation currently passes with `python manage.py check` inside the project virtual environment.

## 📂 Project Structure

```text
Planwise360/
├── backend/                  # Django Python Server
│   ├── collaboration/        # Multi-user synchronization
│   ├── dashboard/            # Core dashboard metrics & signals
│   ├── diary/                # Personal diary/journaling endpoints
│   ├── goals/                # Goal tracking mechanisms
│   ├── notifications/        # WebSocket consumers & SMTP email services
│   ├── planwise_backend/     # Main Django configuration & routing
│   ├── reminders/            # Celery tasks & scheduled alerts
│   ├── reports/              # PDF generator endpoints
│   ├── schedule/             # Event mapping
│   ├── tasks/                # State management for User Tasks
│   ├── users/                # Authentication, settings, permissions
│   └── utils/                # AI clients (Gemini) and helpers
│
└── frontend/                 # Next.js Web App
    ├── public/               # Static assets
    ├── src/
    │   ├── app/              # Next.js App Router pages (Dashboard, etc.)
    │   ├── components/       # Reusable UI components (Modals, Charts, Dropdowns)
    │   ├── lib/              # Utility functions & helpers
    │   └── store/            # Client-side state management
    ├── package.json
    └── tailwind.config.js    # UI Style engine
```

## 🚀 Getting Started

Follow these steps to get the project up and running locally.

### 1. Clone the Repository

```bash
git clone https://github.com/samdev652/PlanWise360.git
cd Planwise360
```

### 2. Backend Setup (Django)

Open a new terminal and navigate to the `backend` directory:

```bash
cd backend

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Linux/Mac:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Migrate the database
python manage.py migrate

# Start the Django development server (ASGI for Channels)
python manage.py runserver
```

### 3. Frontend Setup (Next.js)

Open a second terminal and navigate to the `frontend` directory:

```bash
cd frontend

# Install Node modules
npm install

# Start the Next.js development server
npm run dev
```

### 4. Open the App
Visit [http://localhost:3000](http://localhost:3000) in your browser to view the frontend, and [http://localhost:8000](http://localhost:8000) to access the Django API layer.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! 
1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.
