import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import Header from './components/Header';
import CodeEditor from './components/CodeEditor';
import ReviewPanel from './components/ReviewPanel';
import { checkBackendHealth, submitCodeReview } from './services/api';
import './App.css';

const DEFAULT_CODE_SNIPPETS = {
  javascript: `// Sample JavaScript function
function calculateDiscount(price, discountPercent) {
  if (price < 0 || discountPercent < 0 || discountPercent > 100) {
    throw new Error("Invalid input values");
  }
  
  const discountAmount = price * (discountPercent / 100);
  return price - discountAmount;
}

console.log(calculateDiscount(100, 15));`,

  python: `# Sample Python function
def calculate_discount(price: float, discount_percent: float) -> float:
    if price < 0 or discount_percent < 0 or discount_percent > 100:
        raise ValueError("Invalid input values")
    
    discount_amount = price * (discount_percent / 100)
    return price - discount_amount

print(calculate_discount(100.0, 15.0))`,

  java: `// Sample Java class
public class DiscountCalculator {
    public static double calculateDiscount(double price, double discountPercent) {
        if (price < 0 || discountPercent < 0 || discountPercent > 100) {
            throw new IllegalArgumentException("Invalid input values");
        }
        double discountAmount = price * (discountPercent / 100.0);
        return price - discountAmount;
    }

    public static void main(String[] args) {
        System.out.println(calculateDiscount(100, 15));
    }
}`,

  cpp: `// Sample C++ program
#include <iostream>
#include <stdexcept>

double calculateDiscount(double price, double discountPercent) {
    if (price < 0 || discountPercent < 0 || discountPercent > 100) {
        throw std::invalid_argument("Invalid input values");
    }
    double discountAmount = price * (discountPercent / 100.0);
    return price - discountAmount;
}

int main() {
    std::cout << calculateDiscount(100.0, 15.0) << std::endl;
    return 0;
}`,

  c: `// Sample C program
#include <stdio.h>

double calculate_discount(double price, double discount_percent) {
    if (price < 0 || discount_percent < 0 || discount_percent > 100) {
        return -1.0; // Error indicator
    }
    double discount_amount = price * (discount_percent / 100.0);
    return price - discount_amount;
}

int main() {
    printf("%.2f\\n", calculate_discount(100.0, 15.0));
    return 0;
}`
};

export default function App() {
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(DEFAULT_CODE_SNIPPETS['javascript']);
  const [connectionStatus, setConnectionStatus] = useState('checking');

  // Review state
  const [reviewData, setReviewData] = useState(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [lastReviewPayload, setLastReviewPayload] = useState(null);

  // Inline toast for non-review alerts
  const [toast, setToast] = useState(null);

  const verifyBackendConnection = useCallback(async () => {
    setConnectionStatus('checking');
    const result = await checkBackendHealth();
    setConnectionStatus(result.isConnected ? 'connected' : 'disconnected');
    return result;
  }, []);

  useEffect(() => {
    verifyBackendConnection();
  }, [verifyBackendConnection]);

  // Auto-dismiss toast after 4 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    const isPreviousSnippet = Object.values(DEFAULT_CODE_SNIPPETS).includes(code) || code.trim() === '';
    if (isPreviousSnippet) {
      setCode(DEFAULT_CODE_SNIPPETS[newLanguage] || '');
    }
  };

  const handleClearCode = () => {
    setCode('');
    setReviewData(null);
    setReviewError(null);
    setLastReviewPayload(null);
  };

  const handleReviewCode = async () => {
    if (!code || code.trim() === '') {
      setToast({ type: 'error', message: 'Please enter some code before requesting a review.' });
      return;
    }

    setIsReviewing(true);
    setReviewData(null);
    setReviewError(null);
    setLastReviewPayload({ code, language });

    // Map frontend language ids to backend canonical names
    const languageMap = {
      javascript: 'javascript',
      python: 'python',
      java: 'java',
      cpp: 'c++',
      c: 'c',
    };

    const result = await submitCodeReview({
      code: code.trim(),
      language: languageMap[language] || language,
    });

    setIsReviewing(false);

    if (result.success) {
      setReviewData(result.review);
      setReviewError(null);
      // Refresh connection status silently on success
      setConnectionStatus('connected');
    } else {
      setReviewError(result.error || 'Unable to connect to the review service.');
      // Update connection status on network failure
      if (result.error && result.error.includes('connect')) {
        setConnectionStatus('disconnected');
      }
    }
  };

  const handleRetryReview = () => {
    if (lastReviewPayload) {
      handleReviewCode();
    }
  };

  const lineCount = code ? code.split('\n').length : 0;
  const charCount = code ? code.length : 0;

  return (
    <div className="app-shell">
      <Header
        connectionStatus={connectionStatus}
        onRetryConnection={verifyBackendConnection}
      />

      <main className="main-workspace">
        <div className="workspace-grid">
          <div className="workspace-column left-column">
            <CodeEditor
              code={code}
              onChangeCode={setCode}
              language={language}
              onChangeLanguage={handleLanguageChange}
              onReviewCode={handleReviewCode}
              onClearCode={handleClearCode}
              lineCount={lineCount}
              charCount={charCount}
              isReviewing={isReviewing}
            />
          </div>

          <div className="workspace-column right-column">
            <ReviewPanel
              reviewData={reviewData}
              isLoading={isReviewing}
              error={reviewError}
              onRetry={handleRetryReview}
            />
          </div>
        </div>
      </main>

      {/* Inline Toast Notification */}
      {toast && (
        <div className={`toast-notification toast-${toast.type}`} role="status" aria-live="polite">
          <div className="toast-content">
            {toast.type === 'success' && <CheckCircle2 size={18} className="toast-icon icon-success" />}
            {toast.type === 'error' && <AlertCircle size={18} className="toast-icon icon-error" />}
            <span className="toast-text">{toast.message}</span>
          </div>
          <button type="button" className="toast-close-btn" onClick={() => setToast(null)} aria-label="Dismiss">
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
