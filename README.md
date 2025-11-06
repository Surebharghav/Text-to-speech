# SpeakFlow - Text to Speech Application

A full-stack text-to-speech application with user authentication and conversion history.

## Features

- User authentication (Sign up / Sign in)
- Convert text to speech with multiple voices
- Adjust speed and pitch
- Download audio files
- Conversion history tracking
- Responsive design

## Tech Stack

### Frontend
- HTML5
- CSS3
- Vanilla JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- JWT Authentication
- bcryptjs for password hashing

## Setup Instructions

### Backend Setup

1. Install dependencies:
\`\`\`bash
cd backend
npm install
\`\`\`

2. Create `.env` file with:
\`\`\`
MONGODB_URI=mongodb://localhost:27017/tts-app
JWT_SECRET=your-secret-key
PORT=5000
\`\`\`

3. Start MongoDB:
\`\`\`bash
mongod
\`\`\`

4. Run the server:
\`\`\`bash
npm run dev
\`\`\`

### Frontend Setup

1. Open `frontend/index.html` in a web browser or serve it with a local server:
\`\`\`bash
cd frontend
python -m http.server 8000
\`\`\`

2. Access the app at `http://localhost:8000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/signin` - Sign in to account

### Text-to-Speech
- `POST /api/tts/convert` - Convert text to speech
- `GET /api/tts/history` - Get conversion history

## Integration with TTS Services

To enable actual text-to-speech conversion, integrate one of these services:

1. **Google Cloud Text-to-Speech**
2. **AWS Polly**
3. **Azure Speech Services**
4. **ElevenLabs API**

Update the `generateSpeech()` function in `server.js` with your chosen service.

## Environment Variables

- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `PORT` - Server port (default: 5000)

## Future Enhancements

- Real TTS API integration
- User preferences storage
- Batch conversion
- Audio file management
- Premium features
