const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { generateCodeReview } = require('./services/aiService');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Maximum allowed code length in characters (64 KB limit to prevent abuse)
const MAX_CODE_LENGTH = 65536;

// Canonical supported languages (case-insensitive mapping)
const SUPPORTED_LANGUAGES = {
  javascript: 'JavaScript',
  js: 'JavaScript',
  python: 'Python',
  py: 'Python',
  java: 'Java',
  'c++': 'C++',
  cpp: 'C++',
  c: 'C',
};

// Enable CORS to allow requests from the React frontend
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser middleware for handling JSON payloads (limit to 1MB)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Code Reviewer backend is running'
  });
});

/**
 * POST /api/review
 * Receives code and programming language, validates input, and returns an AI-powered review.
 */
app.post('/api/review', async (req, res) => {
  try {
    const { code, language } = req.body;

    // Validate presence and type of code
    if (typeof code !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Code is required and must be a string.',
      });
    }

    const trimmedCode = code.trim();
    if (trimmedCode.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Submitted code cannot be empty.',
      });
    }

    if (code.length > MAX_CODE_LENGTH) {
      return res.status(400).json({
        success: false,
        error: `Code exceeds maximum allowed size (${MAX_CODE_LENGTH} characters).`,
      });
    }

    // Validate presence and validity of language
    if (!language || typeof language !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Programming language is required.',
      });
    }

    const normalizedLangKey = language.trim().toLowerCase();
    const canonicalLanguage = SUPPORTED_LANGUAGES[normalizedLangKey];

    if (!canonicalLanguage) {
      return res.status(400).json({
        success: false,
        error: `Unsupported language "${language}". Supported languages are: JavaScript, Python, Java, C++, C.`,
      });
    }

    // Perform AI Code Review (analyzed strictly as text, never executed)
    const review = await generateCodeReview({
      code: trimmedCode,
      language: canonicalLanguage,
    });

    return res.status(200).json({
      success: true,
      review,
    });
  } catch (err) {
    const statusCode = err.status || 500;
    const errorMessage = err.message || 'An unexpected error occurred while generating the code review.';

    return res.status(statusCode).json({
      success: false,
      error: errorMessage,
    });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Backend server is running on port ${PORT}`);
});
