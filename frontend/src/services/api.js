/**
 * API service for Code Reviewer
 * Handles communication with the Node.js Express backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Checks connectivity and health of the backend server.
 * 
 * @param {number} [timeoutMs=5000] - Request timeout in milliseconds
 * @returns {Promise<{ isConnected: boolean, data: object | null, error: string | null }>}
 */
export async function checkBackendHealth(timeoutMs = 5000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        isConnected: false,
        data: null,
        error: `Server responded with HTTP ${response.status}: ${response.statusText}`,
      };
    }

    const data = await response.json();
    
    if (data && data.status === 'ok') {
      return {
        isConnected: true,
        data,
        error: null,
      };
    }

    return {
      isConnected: false,
      data,
      error: 'Unexpected server response format',
    };
  } catch (err) {
    clearTimeout(timeoutId);

    if (err.name === 'AbortError') {
      return {
        isConnected: false,
        data: null,
        error: 'Connection timed out (backend is unreachable)',
      };
    }

    return {
      isConnected: false,
      data: null,
      error: err.message || 'Failed to connect to backend server',
    };
  }
}

/**
 * Submits source code and language to the backend for an AI-powered review.
 * 
 * @param {object} params
 * @param {string} params.code - Source code to review
 * @param {string} params.language - Programming language
 * @param {number} [params.timeoutMs=45000] - Request timeout in milliseconds
 * @returns {Promise<{ success: boolean, review?: object, error?: string }>}
 */
export async function submitCodeReview({ code, language, timeoutMs = 45000 }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}/api/review`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ code, language }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage = result && result.error
        ? result.error
        : `Request failed with status ${response.status} (${response.statusText})`;

      return {
        success: false,
        error: errorMessage,
      };
    }

    if (result && result.success && result.review) {
      return {
        success: true,
        review: result.review,
      };
    }

    return {
      success: false,
      error: 'Invalid response format received from review service.',
    };
  } catch (err) {
    clearTimeout(timeoutId);

    if (err.name === 'AbortError') {
      return {
        success: false,
        error: 'Review request timed out. The review service took too long to respond.',
      };
    }

    return {
      success: false,
      error: 'Unable to connect to the review service. Please verify the backend is running.',
    };
  }
}
