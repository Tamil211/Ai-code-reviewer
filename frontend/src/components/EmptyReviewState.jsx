import React from 'react';
import { SearchCode, ArrowLeftRight } from 'lucide-react';

export default function EmptyReviewState() {
  return (
    <div className="empty-review-container">
      <div className="empty-review-icon-wrapper">
        <SearchCode size={40} className="empty-icon" />
      </div>
      <h3 className="empty-review-title">Your code review will appear here</h3>
      <p className="empty-review-text">
        Paste or type your code in the editor on the left and click <strong>Review Code</strong> to run analysis.
      </p>
      
      <div className="empty-review-hint">
        <ArrowLeftRight size={15} className="hint-icon" />
        <span>Inspection results & suggestions will populate the panels below</span>
      </div>
    </div>
  );
}
