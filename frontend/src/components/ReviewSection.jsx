import React from 'react';
import { 
  AlertTriangle, 
  Lightbulb, 
  Zap, 
  CheckCircle2, 
  BookOpen,
  Check
} from 'lucide-react';

const SECTION_CONFIGS = {
  issues: {
    title: 'Issues',
    icon: AlertTriangle,
    description: 'Bugs, logical errors, syntax flaws, or security vulnerabilities',
    emptyMessage: 'No issues found in this category. Code looks clean!',
  },
  suggestions: {
    title: 'Suggestions',
    icon: Lightbulb,
    description: 'Actionable code improvements and refactoring ideas',
    emptyMessage: 'No suggestions found. The structure is well organized.',
  },
  performance: {
    title: 'Performance',
    icon: Zap,
    description: 'Runtime complexity, resource usage, and optimization tips',
    emptyMessage: 'No performance concerns detected.',
  },
  bestPractices: {
    title: 'Best Practices',
    icon: CheckCircle2,
    description: 'Language idioms, design patterns, and naming conventions',
    emptyMessage: 'Code follows standard conventions and best practices.',
  },
  tips: {
    title: 'Tips',
    icon: BookOpen,
    description: 'Key takeaways and educational concepts for future iterations',
    emptyMessage: 'No additional tips for this snippet.',
  },
};

export default function ReviewSection({ sectionKey, items = [], isPlaceholder = false }) {
  const config = SECTION_CONFIGS[sectionKey] || {
    title: sectionKey,
    icon: Lightbulb,
    description: 'Review details',
    emptyMessage: 'No items in this category.',
  };

  const IconComponent = config.icon;

  if (isPlaceholder) {
    return (
      <div className="review-section-card placeholder-state">
        <div className="section-card-header">
          <div className="section-title-wrapper">
            <div className="section-icon-box">
              <IconComponent size={16} className="section-icon" />
            </div>
            <h4 className="section-title">{config.title}</h4>
          </div>
          <span className="section-status-tag">Awaiting Review</span>
        </div>
        
        <p className="section-description">{config.description}</p>
        
        <div className="section-placeholder-line">
          <div className="placeholder-bar-short"></div>
          <div className="placeholder-bar-long"></div>
        </div>
      </div>
    );
  }

  const hasItems = Array.isArray(items) && items.length > 0;

  return (
    <div className="review-section-card active-state">
      <div className="section-card-header">
        <div className="section-title-wrapper">
          <div className="section-icon-box active-icon-box">
            <IconComponent size={16} className="section-icon" />
          </div>
          <h4 className="section-title">{config.title}</h4>
        </div>
        <span className={`section-count-tag ${hasItems ? 'has-count' : 'zero-count'}`}>
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      {!hasItems ? (
        <div className="section-empty-msg">
          <Check size={14} className="empty-check-icon" />
          <span>{config.emptyMessage}</span>
        </div>
      ) : (
        <div className="section-items-list">
          {items.map((item, index) => {
            if (sectionKey === 'issues') {
              const severity = (item.severity || 'medium').toLowerCase();
              return (
                <div key={index} className={`review-item-card issue-card severity-${severity}`}>
                  <div className="item-header-row">
                    <span className={`severity-badge severity-${severity}`}>
                      {severity.toUpperCase()}
                    </span>
                    {item.line && (
                      <span className="line-number-pill">
                        Line {item.line}
                      </span>
                    )}
                    <h5 className="item-title">{item.title || 'Identified Issue'}</h5>
                  </div>
                  {item.description && (
                    <p className="item-description">{item.description}</p>
                  )}
                </div>
              );
            }

            return (
              <div key={index} className="review-item-card standard-card">
                {item.title && <h5 className="item-title">{item.title}</h5>}
                {item.description && (
                  <p className="item-description">{item.description}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
