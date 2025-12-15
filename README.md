🎓 ClassBoard - The Next Gen Virtual Classroom
ClassBoard is a professional Learning Management System (LMS) designed to bridge the gap between physical and digital learning. Unlike standard video calls, ClassBoard focuses on collaborative interaction, offering a shared infinite whiteboard where teachers and students can solve problems together in real-time.

Built with the robust MERN Stack (MongoDB, Express, React, Node.js) and powered by Socket.io for millisecond-latency updates.

✨ Key Features
🎨 Infinite Collaborative Whiteboard
Multi-User Sync: Every stroke, shape, and text update is broadcasted instantly to all connected users in the room.

Live Presence: See exactly where students are looking with real-time cursor tracking and user labels.

Rich Tools: Pen, Eraser, Geometric Shapes, Text boxes, and Image Uploads directly to the canvas.

State Persistence: Drawings are saved to the database, so you never lose your lesson notes.

📊 Modern Dashboard & Scheduling
Role-Based Experience:

Teachers: Have administrative controls to create rooms, schedule future sessions, and manage student access.

Students: See a personalized dashboard with upcoming classes, joined rooms, and quick-join options.

Smart Scheduling: Integrated calendar system that links specific topics to rooms and times, automatically updating the student's "Upcoming" feed.

Glassmorphism UI: A sleek, modern interface designed with Tailwind CSS for focus and clarity.

🛡️ Enterprise-Grade Security
Secure Authentication: Custom JWT (JSON Web Token) implementation using HTTP-Only Cookies to prevent XSS attacks.

Room Codes: Unique 6-character hex codes (e.g., X7Y2Z9) generated crypto-graphically for secure classroom entry.

Profile Management: Users can upload profile avatars (handled by Multer) and update bio/contact info securely.

🚀 Beginner's Installation Guide
Follow these steps to get ClassBoard running on your local machine. You will need two terminal windows open (one for the Backend, one for the Frontend).

1. Prerequisites (What you need installed)
Before starting, make sure you have these installed on your computer:

Node.js (Version 16 or higher)

Git

MongoDB (Or have a MongoDB Atlas URL ready)

2. Get the Code
Open your terminal (Command Prompt, PowerShell, or Terminal) and run:

Bash

# Clone this repository
git clone https://github.com/YOUR_USERNAME/virtual-classroom-app.git

# Go into the project folder
cd virtual-classroom-app
3. Setup the Backend (The Server)
The backend handles the database, authentication, and real-time sockets.

Navigate to the server folder:

Bash

cd client-server
Install dependencies: (This downloads all the libraries the server needs)

Bash

npm install
Create your Environment Variables: Create a new file named .env inside the client-server folder. Open it with any text editor and paste this:

Code snippet

PORT=5000
# You can use a local DB url like: mongodb://localhost:27017/classboard
# Or your MongoDB Atlas connection string
MONGODB_URI=mongodb://localhost:27017/classboard

# Type any random long string here for security
JWT_SECRET=mySuperSecretKey12345

# Environment mode
NODE_ENV=development
Start the Server:

Bash

npm run dev
If successful, you will see: 🚀 Server running on port 5000 and ✅ MongoDB Connected.

4. Setup the Frontend (The User Interface)
Leave the first terminal running. Open a NEW terminal window and go back to the main project folder.

Navigate to the frontend folder:

Bash

cd classboard
Install dependencies:

Bash

npm install
Start the React App:

Bash

npm run dev
Launch the App: Hold Ctrl and click the link shown in the terminal (usually http://localhost:5173/).

🎉 Congratulations! The app is now running locally.

🛠️ Project Structure
Understanding the codebase is easy. Here is how it is organized:

Plaintext

Virtual-Whiteboard/
├── client-server/         # 🧠 BACKEND (Node.js & Express)
│   ├── models/            # Database Schemas (User, Room, Schedule)
│   ├── routes/            # API Endpoints (Auth, Rooms, Schedule)
│   ├── middleware/        # Security checks (Protect routes)
│   ├── socket/            # Real-time whiteboard logic
│   └── server.js          # The entry point of the server
│
├── classboard/            # 💻 FRONTEND (React & Vite)
│   ├── src/
│   │   ├── components/    # Reusable UI (Modals, StatCards)
│   │   ├── context/       # State Management (AuthContext)
│   │   ├── pages/         # Main Views (Dashboard, Whiteboard)
│   │   └── App.jsx        # Routing logic
│   └── tailwind.config.js # Styling configuration
│
└── README.md              # You are reading this!
👨‍💻 Author
Built with ❤️ by [Your Name]

GitHub: @YourUsername

LinkedIn: Your Name

Email: your.email@example.com

🤝 Contributing
Contributions make the open-source community an amazing place to learn. Any contributions you make are greatly appreciated.

Fork the Project

Create your Feature Branch (git checkout -b feature/AmazingFeature)

Commit your Changes (git commit -m 'Add some AmazingFeature')

Push to the Branch (git push origin feature/AmazingFeature)

Open a Pull Request
