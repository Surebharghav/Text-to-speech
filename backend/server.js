const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const dotenv = require("dotenv")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const axios = require("axios")

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/tts-app", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error:", err))

// User Schema
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  createdAt: { type: Date, default: Date.now },
})

const User = mongoose.model("User", userSchema)

// Conversion History Schema
const conversionSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  text: String,
  voice: String,
  speed: Number,
  pitch: Number,
  createdAt: { type: Date, default: Date.now },
})

const Conversion = mongoose.model("Conversion", conversionSchema)

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// Auth Routes
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body

    // Check if user exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
    })

    await user.save()

    // Generate token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "7d" })

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

app.post("/api/auth/signin", async (req, res) => {
  try {
    const { email, password } = req.body

    // Find user
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    // Generate token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "7d" })

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// Middleware to verify token
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1]
  if (!token) {
    return res.status(401).json({ message: "No token provided" })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.userId = decoded.userId
    next()
  } catch (error) {
    res.status(401).json({ message: "Invalid token" })
  }
}

// TTS Route
app.post("/api/tts/convert", verifyToken, async (req, res) => {
  try {
    const { text, voice, speed, pitch } = req.body

    // Validate input
    if (!text || text.length === 0 || text.length > 5000) {
      return res.status(400).json({ message: "Invalid text length" })
    }

    // Save conversion history
    const conversion = new Conversion({
      userId: req.userId,
      text,
      voice,
      speed,
      pitch,
    })
    await conversion.save()

    // Call TTS API (using Google Cloud Text-to-Speech as example)
    // You'll need to set up your own TTS service
    const audioBuffer = await generateSpeech(text, voice, speed, pitch)

    res.json({
      audio: audioBuffer.toString("base64"),
      message: "Conversion successful",
    })
  } catch (error) {
    res.status(500).json({ message: "Conversion failed", error: error.message })
  }
})

// Placeholder TTS function
async function generateSpeech(text, voice, speed, pitch) {
  // This is a placeholder. In production, integrate with:
  // - Google Cloud Text-to-Speech
  // - AWS Polly
  // - Azure Speech Services
  // - ElevenLabs API

  // For now, return a dummy buffer
  return Buffer.from("dummy audio data")
}

// Get conversion history
app.get("/api/tts/history", verifyToken, async (req, res) => {
  try {
    const conversions = await Conversion.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(50)
    res.json(conversions)
  } catch (error) {
    res.status(500).json({ message: "Error fetching history", error: error.message })
  }
})

// Start server
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
