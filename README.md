# PlayPal - Cyber-Athletic Sports Management System

## Short Description
PlayPal is a high-performance web-based system designed to revolutionize the sports ecosystem in Nepal. It provides a centralized platform for athletes to book turfs, join matches through an automated matchmaking system, and participate in professionally managed tournaments. With its modern "Cyber-Athletic" design, PlayPal offers an immersive digital arena for players, tournament hosts, and turf owners.

## Project Objective
The main objective of PlayPal is to bridge the gap between sports facilities and athletes by providing a seamless, automated, and secure digital environment. It aims to eliminate the manual overhead of booking turfs and organizing tournament brackets while fostering a vibrant sporting community through technology.

## Features
The system provides the following features:
*   **User Registration & Multi-Role Authentication:** Secure login for Players, Tournament Hosts, and Turf Owners.
*   **Immersive Dashboards:** Specialized control panels for each user role (Command Center, Organizer Hub, Venue Manager).
*   **Turf Discovery & Booking:** Real-time availability tracking and instant booking protocols.
*   **Automated Matchmaking:** "The Arena" feature for finding squads and joining local games.
*   **Tournament Management:** Automated tie-sheet (bracket) generation with knockout logic and real-time result updates.
*   **Secure Payment Integration:** Integrated eSewa payment gateway for confirmed bookings and enrollments.
*   **Cyber-Alert System:** Real-time notifications for game updates and enrollment statuses.

## Technologies Used
### Frontend
*   **React:** For a dynamic and responsive user interface.
*   **Tailwind CSS:** For the "Cyber-Athletic" styling and glassmorphism effects.
*   **Lucide React:** For high-tech iconography.
*   **Vite:** For ultra-fast development and building.

### Backend
*   **Django (Python):** For robust API development and business logic.
*   **Django REST Framework:** For building scalable RESTful endpoints.

### Database
*   **PostgreSQL:** For secure and persistent data management.

### Deployment & Environment
*   **Docker:** For containerized deployment and environment synchronization.

## System Requirements
### Hardware
*   Computer, laptop, or smartphone.
*   Active internet connection.

### Software
*   Modern web browser (Google Chrome, Firefox, or Microsoft Edge).
*   **Docker Desktop** (Recommended for easiest local setup).
*   Node.js & Python (For manual development setup).

## Installation and Setup
### 1. Using Docker (Recommended)
1.  Clone the repository:
    ```bash
    git clone https://github.com/username/PlayPal.git
    ```
2.  Navigate to the project folder:
    ```bash
    cd PlayPal
    ```
3.  Run the application:
    ```bash
    docker-compose up --build
    ```

### 2. Manual Development Setup
**Backend:**
1.  Navigate to the backend folder: `cd playpal-backend`
2.  Install dependencies: `pip install -r requirements.txt`
3.  Run migrations: `python manage.py migrate`
4.  Start server: `python manage.py runserver`

**Frontend:**
1.  Navigate to the frontend folder: `cd playpal-frontend`
2.  Install dependencies: `npm install`
3.  Start development server: `npm run dev`

## Project Structure
```text
PlayPal
│
├── playpal-frontend/      # React + Tailwind Frontend
├── playpal-backend/       # Django + DRF Backend
├── media/                 # Uploaded images (logos, KYC docs)
├── docker-compose.yml     # Orchestration file
└── README.md              # Project overview
```

## Screenshots
Please refer to the following documentation for detailed visual evidence:
*   **Login:** See ![Login Image](image-1.png)
*   **Dashboard:** ![Player Dashboard](image-2.png) ![Owner Dashboard](image-3.png) ![Host Dashboard](image-4.png)
*   **Feature Previews:** 

## Future Improvements
*   **Mobile Application:** Native iOS and Android versions for on-the-go booking.
*   **Real-time Chat:** Integrated squad communication protocol.
*   **Advanced Analytics:** Deeper performance metrics for athletes and revenue insights for owners.
*   **Live Streaming:** Integration for viewing tournament matches live.

## Authors
**[Your Name]**
Program: [Your Department]
[University / College Name]

## License
This project is created for educational purposes as part of a Final Year Project.
