import React from 'react';
import { 
  Sparkles, 
  Layers, 
  Gauge, 
  AlertCircle, 
  FileText, 
  RefreshCw,
  Clock
} from 'lucide-react';
import EmptyReviewState from './EmptyReviewState';
import ReviewSection from './ReviewSection';

const FUTURE_SECTIONS = [
  'issues',
  'suggestions',
  'performance',
  'bestPractices',
  'tips'
];

export default function ReviewPanel({ 
  reviewData, 
  isLoading, 
  error, 
  onRetry 
}) {
  // Helper to get score badge styling
  const getScoreClass = (score) => {
    if (score >= 80) return 'score-high';
    if (score >= 60) return 'score-medium';
    return 'score-low';
  };

  const getScoreLabel = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Good';
    if (score >= 65) return 'Fair';
    if (score >= 50) return 'Needs Work';
    return 'Critical Attention';
  };

  return (
    <section className="review-panel-container" aria-label="Code Review Panel">
      <div className="panel-header">
        <div className="panel-header-title">
          <Sparkles size={18} className="panel-header-icon" />
          <h2>Code Review</h2>
        </div>
        <div className="panel-badge-wrapper">
          {isLoading && (
            <span className="badge-analyzing">
              <RefreshCw size={11} className="status-spin-icon" />
              Analyzing
            </span>
          )}
          {!isLoading && reviewData && (
            <span className="badge-complete">Reviewed</span>
          )}
          {!isLoading && !reviewData && !error && (
            <span className="badge-standby">Standby</span>
          )}
          {!isLoading && error && (
            <span className="badge-error">Error</span>
          )}
        </div>
      </div>

      <div className="review-panel-body">
        {/* State 1: Loading State */}
        {isLoading && (
          <div className="review-loading-state">
            <div className="loading-orbit">
              <div className="orbit-spinner"></div>
              <Sparkles size={24} className="orbit-sparkle" />
            </div>
            <h3 className="loading-title">Analyzing your code...</h3>
            <p className="loading-subtitle">
              Evaluating syntax, logic, security, performance, and best practices.
            </p>
            <div className="loading-skeleton-cards">
              <div className="skeleton-bar" style={{ width: '100%', height: '60px' }}></div>
              <div className="skeleton-bar" style={{ width: '100%', height: '90px' }}></div>
              <div className="skeleton-bar" style={{ width: '100%', height: '90px' }}></div>
            </div>
          </div>
        )}

        {/* State 2: Error State */}
        {!isLoading && error && (
          <div className="review-error-card">
            <div className="error-icon-box">
              <AlertCircle size={32} />
            </div>
            <h3 className="error-card-title">Review Could Not Be Generated</h3>
            <p className="error-card-text">{error}</p>
            {onRetry && (
              <button 
                type="button" 
                className="btn-retry" 
                onClick={onRetry}
              >
                <RefreshCw size={14} />
                <span>Try Again</span>
              </button>
            )}
          </div>
        )}

        {/* State 3: Empty / Standby State */}
        {!isLoading && !error && !reviewData && (
          <>
            <EmptyReviewState />
            <div className="review-sections-container">
              <div className="sections-container-header">
                <Layers size={15} className="sections-header-icon" />
                <span>Inspection Categories</span>
              </div>
              <div className="review-sections-grid">
                <ReviewSection sectionKey="score" isPlaceholder={true} />
                {FUTURE_SECTIONS.map((key) => (
                  <ReviewSection key={key} sectionKey={key} isPlaceholder={true} />
                ))}
              </div>
            </div>
          </>
        )}

        {/* State 4: Active Review Results */}
        {!isLoading && !error && reviewData && (
          <div className="active-review-content">
            {/* Overall Score Banner */}
            <div className={`overall-score-banner ${getScoreClass(reviewData.overallScore)}`}>
              <div className="score-main-group">
                <div className="score-dial">
                  <span className="score-number">{reviewData.overallScore}</span>
                  <span className="score-max">/100</span>
                </div>
                <div className="score-text-group">
                  <div className="score-label-row">
                    <Gauge size={16} className="score-gauge-icon" />
                    <span className="score-heading">Overall Quality Score</span>
                  </div>
                  <span className="score-status-badge">{getScoreLabel(reviewData.overallScore)}</span>
                </div>
              </div>
            </div>

            {/* Review Summary Card */}
            {reviewData.summary && (
              <div className="review-summary-card">
                <div className="summary-card-header">
                  <FileText size={16} className="summary-icon" />
                  <h4>Executive Summary</h4>
                </div>
                <p className="summary-text">{reviewData.summary}</p>
              </div>
            )}

            {/* Categories Breakdown */}
            <div className="review-sections-container">
              <div className="sections-container-header">
                <Layers size={15} className="sections-header-icon" />
                <span>Category Breakdown</span>
              </div>

              <div className="active-sections-stack">
                {FUTURE_SECTIONS.map((key) => (
                  <ReviewSection 
                    key={key} 
                    sectionKey={key} 
                    items={reviewData[key] || []}
                    isPlaceholder={false}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
