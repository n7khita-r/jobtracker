# Job Tracker

A full-stack MERN application for tracking job applications with intelligent resume scoring powered by machine learning.

## Features

### Core Functionality
- User authentication with JWT
- Complete job application lifecycle management
- Resume version control and management
- Status pipeline with drag-and-drop interface
- Notes and interview preparation tracking
- Follow-up reminders with calendar integration
- Analytics dashboard with visual insights

### AI-Powered Resume Scoring
- ML-based ATS (Applicant Tracking System) score calculation
- Semantic similarity analysis between resume and job description
- LLM-powered career advice using Groq API
- Support for PDF resume uploads

### UI/UX
- Dark mode with warm orange/cream color palette
- Light mode with professional blue theme
- Responsive design for all screen sizes
- Modern glassmorphic effects and smooth animations

## Tech Stack

### Frontend
- React 18 with Vite
- React Router for navigation
- Axios for API calls
- Context API for state management

### Backend
- Node.js with Express
- MongoDB for data persistence
- JWT for authentication
- Python for ML inference

### Machine Learning
- Sentence Transformers (all-MiniLM-L6-v2)
- Groq API for LLM integration
- SciPy for similarity calculations

## Prerequisites

- Node.js 18 or later
- Python 3.8 or later
- MongoDB database (local or Atlas)
- Groq API key (free tier available at https://console.groq.com/keys)

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd jobtracker
```

### 2. Backend Setup

```bash
cd backend
npm install

# Set up Python virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Create environment file
cp .env.example .env
# Edit .env and add your credentials
```

Required environment variables in `backend/.env`:

```
PORT=4000
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
GROQ_API_KEY=<your-groq-api-key>
```

### 3. Frontend Setup

```bash
cd frontend
npm install

# Create environment file
cp .env.example .env
# Edit .env if needed (default points to localhost:4000)
```

## Running Locally

### Development Mode

1. Start the backend server:
```bash
cd backend
npm run dev  # Runs on port 4000
```

2. In a new terminal, start the frontend:
```bash
cd frontend
npm run dev  # Runs on port 5173
```

3. Open http://localhost:5173 in your browser

### First Run Notes

- The ML model (~80MB) downloads automatically on first resume analysis
- First scoring request takes 5-15 seconds as the model loads
- Subsequent requests are much faster (1-3 seconds)

## Deployment

### Frontend (Vercel)

1. Import the `frontend` directory as a new project
2. Set framework to Vite
3. Add environment variable:
   - `VITE_API_URL`: Your deployed backend URL

### Backend (Render / Railway / Heroku)

1. Deploy the `backend` directory as a Node.js application
2. Add environment variables:
   - `MONGO_URI`: MongoDB connection string
   - `JWT_SECRET`: Random secure string
   - `GROQ_API_KEY`: Your Groq API key
   - `PORT`: 4000 (or platform default)
3. Ensure Python buildpack is included for ML dependencies

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Applications
- `GET /api/applications` - List all applications
- `GET /api/applications/:id` - Get single application
- `POST /api/applications` - Create new application
- `PUT /api/applications/:id` - Update application
- `PATCH /api/applications/:id/status` - Update status
- `DELETE /api/applications/:id` - Delete application
- `POST /api/applications/:id/notes` - Add note
- `GET /api/applications/followups` - Get upcoming follow-ups

### Resume Management
- `GET /api/resumes` - List resume versions
- `POST /api/resumes/upload` - Upload new resume
- `GET /api/resumes/:id/file` - Download resume file
- `DELETE /api/resumes/:id` - Delete resume version

### Resume Scoring
- `POST /api/scoring/extract-resume` - Extract text from PDF
- `POST /api/scoring/calculate` - Calculate ATS score
- `POST /api/scoring/get-advice` - Get career advice
- `POST /api/scoring/full-analysis` - Complete analysis pipeline

### Analytics
- `GET /api/analytics` - Get application statistics

## Project Structure

```
jobtracker/
├── backend/
│   ├── src/
│   │   ├── config/         # Database and config
│   │   ├── middleware/     # Auth middleware
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── index.js        # Entry point
│   ├── ml_scripts/         # Python ML scripts
│   ├── uploads/            # Resume file storage
│   ├── venv/               # Python virtual environment
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── state/          # Context & auth
│   │   ├── styles.css      # Global styles
│   │   └── App.jsx         # Main app
│   └── package.json
└── README.md
```

## Security Notes

- All passwords are hashed with bcrypt
- JWT tokens required for protected routes
- Environment variables must never be committed
- Resume files stored locally (not in database)
- Rate limiting recommended for production

## Performance Characteristics

- ML model loading: 5-15 seconds (first request only)
- ATS scoring: 1-3 seconds (after model loaded)
- LLM advice generation: 2-5 seconds
- PDF text extraction: <1 second

## License

MIT

## Contributing

Contributions welcome. Please open an issue first to discuss proposed changes.
