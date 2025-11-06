// API Configuration
const API_URL = "http://localhost:5000/api"

// State Management
let currentUser = null
let authToken = null

// DOM Elements
const signinPage = document.getElementById("signin-page")
const signupPage = document.getElementById("signup-page")
const appPage = document.getElementById("app-page")
const signinForm = document.getElementById("signin-form")
const signupForm = document.getElementById("signup-form")
const toggleSignup = document.getElementById("toggle-signup")
const toggleSignin = document.getElementById("toggle-signin")
const logoutBtn = document.getElementById("logout-btn")

// TTS Elements
const textInput = document.getElementById("text-input")
const charCount = document.getElementById("char-count")
const voiceSelect = document.getElementById("voice-select")
const speedSlider = document.getElementById("speed-slider")
const speedValue = document.getElementById("speed-value")
const pitchSlider = document.getElementById("pitch-slider")
const pitchValue = document.getElementById("pitch-value")
const convertBtn = document.getElementById("convert-btn")
const clearBtn = document.getElementById("clear-btn")
const playerSection = document.getElementById("player-section")
const audioPlayer = document.getElementById("audio-player")
const downloadBtn = document.getElementById("download-btn")
const errorMessage = document.getElementById("error-message")
const loadingSpinner = document.getElementById("loading-spinner")

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  setupEventListeners()
  checkAuthStatus()
})

// Event Listeners Setup
function setupEventListeners() {
  // Auth Events
  signinForm.addEventListener("submit", handleSignin)
  signupForm.addEventListener("submit", handleSignup)
  toggleSignup.addEventListener("click", (e) => {
    e.preventDefault()
    showPage("signup")
  })
  toggleSignin.addEventListener("click", (e) => {
    e.preventDefault()
    showPage("signin")
  })
  logoutBtn.addEventListener("click", handleLogout)

  // TTS Events
  textInput.addEventListener("input", updateCharCount)
  speedSlider.addEventListener("input", (e) => {
    speedValue.textContent = e.target.value + "x"
  })
  pitchSlider.addEventListener("input", (e) => {
    pitchValue.textContent = e.target.value + "x"
  })
  convertBtn.addEventListener("click", handleConvertToSpeech)
  clearBtn.addEventListener("click", () => {
    textInput.value = ""
    updateCharCount()
    playerSection.classList.add("hidden")
  })
  downloadBtn.addEventListener("click", handleDownload)
}

// Authentication Functions
async function handleSignin(e) {
  e.preventDefault()
  const email = document.getElementById("email").value
  const password = document.getElementById("password").value

  try {
    const response = await fetch(`${API_URL}/auth/signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (response.ok) {
      authToken = data.token
      currentUser = data.user
      localStorage.setItem("authToken", authToken)
      localStorage.setItem("user", JSON.stringify(currentUser))
      showPage("app")
    } else {
      showError(data.message || "Sign in failed")
    }
  } catch (error) {
    showError("Network error. Please try again.")
    console.error("Sign in error:", error)
  }
}

async function handleSignup(e) {
  e.preventDefault()
  const name = document.getElementById("signup-name").value
  const email = document.getElementById("signup-email").value
  const password = document.getElementById("signup-password").value

  try {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    })

    const data = await response.json()

    if (response.ok) {
      authToken = data.token
      currentUser = data.user
      localStorage.setItem("authToken", authToken)
      localStorage.setItem("user", JSON.stringify(currentUser))
      showPage("app")
    } else {
      showError(data.message || "Sign up failed")
    }
  } catch (error) {
    showError("Network error. Please try again.")
    console.error("Sign up error:", error)
  }
}

function handleLogout() {
  authToken = null
  currentUser = null
  localStorage.removeItem("authToken")
  localStorage.removeItem("user")
  showPage("signin")
  signinForm.reset()
}

function checkAuthStatus() {
  const token = localStorage.getItem("authToken")
  const user = localStorage.getItem("user")

  if (token && user) {
    authToken = token
    currentUser = JSON.parse(user)
    showPage("app")
  } else {
    showPage("signin")
  }
}

// Page Navigation
function showPage(page) {
  signinPage.classList.remove("active")
  signupPage.classList.remove("active")
  appPage.classList.remove("active")

  if (page === "signin") {
    signinPage.classList.add("active")
  } else if (page === "signup") {
    signupPage.classList.add("active")
  } else if (page === "app") {
    appPage.classList.add("active")
  }
}

// TTS Functions
function updateCharCount() {
  charCount.textContent = textInput.value.length
}

async function handleConvertToSpeech() {
  const text = textInput.value.trim()

  if (!text) {
    showError("Please enter some text")
    return
  }

  if (text.length > 5000) {
    showError("Text exceeds 5000 character limit")
    return
  }

  showLoading(true)
  hideError()

  try {
    const response = await fetch(`${API_URL}/tts/convert`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        text,
        voice: voiceSelect.value,
        speed: Number.parseFloat(speedSlider.value),
        pitch: Number.parseFloat(pitchSlider.value),
      }),
    })

    const data = await response.json()

    if (response.ok) {
      audioPlayer.src = `data:audio/mp3;base64,${data.audio}`
      playerSection.classList.remove("hidden")
    } else {
      showError(data.message || "Conversion failed")
    }
  } catch (error) {
    showError("Network error. Please try again.")
    console.error("TTS error:", error)
  } finally {
    showLoading(false)
  }
}

function handleDownload() {
  const link = document.createElement("a")
  link.href = audioPlayer.src
  link.download = "speech.mp3"
  link.click()
}

// UI Helpers
function showError(message) {
  errorMessage.textContent = message
  errorMessage.classList.remove("hidden")
}

function hideError() {
  errorMessage.classList.add("hidden")
}

function showLoading(show) {
  if (show) {
    loadingSpinner.classList.remove("hidden")
    convertBtn.disabled = true
  } else {
    loadingSpinner.classList.add("hidden")
    convertBtn.disabled = false
  }
}
