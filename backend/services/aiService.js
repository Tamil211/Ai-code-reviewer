/**
 * AI Code Review Service
 * 
 * Provides isolated LLM communication for analyzing code and returning
 * structured, educational, and actionable review feedback.
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');

const SYSTEM_INSTRUCTION = `You are an expert software engineer, principal architect, and programming mentor.
Your role is to perform a comprehensive, constructive, and educational code review for a programmer.

Review Guidelines:
1. Analyze the submitted code across these dimensions:
   - Bugs and syntax issues
   - Logical and algorithmic flaws
   - Security vulnerabilities and dangerous patterns
   - Runtime and space complexity / performance
   - Code readability, naming conventions, and structure
   - Language-specific idioms and best practices
   - Architectural improvements and learning tips
2. Always explain WHY an issue is problematic and how to solve it, rather than just stating that it is wrong.
3. Be encouraging and educational for learners while maintaining high engineering standards.
4. Do NOT invent issues or criticize valid, clean code.
5. If there are no issues in a category, return an empty array [] for that category.
6. Calculate an honest overall score from 0 to 100 based on overall correctness, efficiency, and code quality.

You MUST respond strictly with a valid JSON object conforming to this exact structure:
{
  "overallScore": 85,
  "summary": "A concise 2-3 sentence overview summarizing code quality, strengths, and primary areas for improvement.",
  "issues": [
    {
      "severity": "critical", // Must be one of: "critical", "high", "medium", "low"
      "title": "Short descriptive title of the issue",
      "description": "Detailed explanation of why this is an issue and how to fix it.",
      "line": 5 // Integer line number if identifiable, otherwise null
    }
  ],
  "suggestions": [
    {
      "title": "Improvement title",
      "description": "Actionable suggestion explanation"
    }
  ],
  "performance": [
    {
      "title": "Performance aspect",
      "description": "Performance evaluation or optimization advice"
    }
  ],
  "bestPractices": [
    {
      "title": "Best practice topic",
      "description": "Idiomatic pattern or convention recommendation"
    }
  ],
  "tips": [
    {
      "title": "Educational tip",
      "description": "Learning tip or deeper concept explanation"
    }
  ]
}

IMPORTANT: Output ONLY the raw JSON object without any additional markdown wrapping, prologue, or epilogue.`;

/**
 * Parses and sanitizes raw AI text output into a strictly validated review schema.
 * 
 * @param {string} rawText
 * @returns {object} Sanitized review object
 */
function sanitizeAndValidateReview(rawText) {
  let cleanedText = rawText.trim();

  // Remove markdown code fences if present (e.g. ```json ... ```)
  if (cleanedText.startsWith('```json')) {
    cleanedText = cleanedText.slice(7);
  } else if (cleanedText.startsWith('```')) {
    cleanedText = cleanedText.slice(3);
  }

  if (cleanedText.endsWith('```')) {
    cleanedText = cleanedText.slice(0, -3);
  }

  cleanedText = cleanedText.trim();

  let parsed;
  try {
    parsed = JSON.parse(cleanedText);
  } catch (err) {
    throw new Error('Failed to parse AI response into valid JSON format.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('AI response is not a valid JSON object.');
  }

  // Sanitize overallScore (clamped 0-100)
  let score = Number(parsed.overallScore);
  if (isNaN(score)) {
    score = 75; // Fallback sensible default
  } else {
    score = Math.max(0, Math.min(100, Math.round(score)));
  }

  // Sanitize summary
  const summary = typeof parsed.summary === 'string' && parsed.summary.trim()
    ? parsed.summary.trim()
    : 'Code review completed successfully.';

  // Helper for sanitizing item lists
  const sanitizeList = (list) => {
    if (!Array.isArray(list)) return [];
    return list
      .filter((item) => item && typeof item === 'object')
      .map((item) => ({
        title: typeof item.title === 'string' ? item.title.trim() : 'Note',
        description: typeof item.description === 'string' ? item.description.trim() : '',
      }))
      .filter((item) => item.title || item.description);
  };

  // Sanitize issues
  const validSeverities = ['critical', 'high', 'medium', 'low'];
  const issues = Array.isArray(parsed.issues)
    ? parsed.issues
      .filter((item) => item && typeof item === 'object')
      .map((item) => {
        let severity = typeof item.severity === 'string' ? item.severity.toLowerCase().trim() : 'medium';
        if (!validSeverities.includes(severity)) {
          severity = 'medium';
        }
        const line = Number.isInteger(item.line) && item.line > 0 ? item.line : null;
        return {
          severity,
          title: typeof item.title === 'string' ? item.title.trim() : 'Identified Issue',
          description: typeof item.description === 'string' ? item.description.trim() : '',
          line,
        };
      })
      .filter((item) => item.title || item.description)
    : [];

  return {
    overallScore: score,
    summary,
    issues,
    suggestions: sanitizeList(parsed.suggestions),
    performance: sanitizeList(parsed.performance),
    bestPractices: sanitizeList(parsed.bestPractices),
    tips: sanitizeList(parsed.tips),
  };
}

/**
 * Generates an AI-powered code review for the given code snippet and language.
 * 
 * @param {object} params
 * @param {string} params.code - User submitted source code
 * @param {string} params.language - Programming language
 * @returns {Promise<object>} Structured review object
 */
async function generateCodeReview({ code, language }) {
  const apiKey = process.env.AI_API_KEY || process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_api_key_here' || apiKey.trim() === '') {
    const error = new Error('AI review service is not configured. Please set AI_API_KEY in the backend environment.');
    error.status = 503;
    error.code = 'MISSING_API_KEY';
    throw error;
  }

  const modelName = process.env.AI_MODEL || 'gemini-3.6-flash';

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: SYSTEM_INSTRUCTION,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const prompt = `Please review this ${language} code:\n\n\`\`\`${language.toLowerCase()}\n${code}\n\`\`\``;

    // Run with timeout protection (35 seconds)
    const reviewPromise = model.generateContent(prompt);
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        const timeoutErr = new Error('AI review request timed out. Please try again.');
        timeoutErr.status = 504;
        reject(timeoutErr);
      }, 35000);
    });

    const result = await Promise.race([reviewPromise, timeoutPromise]);
    const response = await result.response;
    const responseText = response.text();

    if (!responseText || !responseText.trim()) {
      throw new Error('Received an empty response from the AI review model.');
    }

    return sanitizeAndValidateReview(responseText);
  } catch (err) {
    // If it's already an error with a defined status, pass it along
    if (err.status) {
      throw err;
    }

    // Check for common error codes / message types
    const message = err.message || '';
    const errorObj = new Error('AI review service encountered an error.');
    errorObj.status = 500;

    if (message.includes('API_KEY_INVALID') || message.includes('API key not valid') || message.includes('403')) {
      errorObj.message = 'AI provider authentication failed. Please check your API key.';
      errorObj.status = 401;
    } else if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED') || message.includes('Quota')) {
      errorObj.message = 'AI rate limit exceeded. Please wait a moment and try again.';
      errorObj.status = 429;
    } else if (message.includes('503') || message.includes('Unavailable')) {
      errorObj.message = 'AI review provider is temporarily unavailable. Please try again shortly.';
      errorObj.status = 503;
    } else if (err.message && !err.message.includes('key') && !err.message.includes('AI_API_KEY')) {
      errorObj.message = err.message;
    }

    throw errorObj;
  }
}

module.exports = {
  generateCodeReview,
  sanitizeAndValidateReview,
};
