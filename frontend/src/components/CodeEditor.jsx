import React from 'react';
import Editor from '@monaco-editor/react';
import { Play, RotateCcw, FileCode, Loader2 } from 'lucide-react';
import LanguageSelector from './LanguageSelector';

export default function CodeEditor({
  code,
  onChangeCode,
  language,
  onChangeLanguage,
  onReviewCode,
  onClearCode,
  lineCount,
  charCount,
  isReviewing = false
}) {
  const handleEditorChange = (value) => {
    onChangeCode(value || '');
  };

  return (
    <section className="editor-panel-container" aria-label="Code Editor Section">
      {/* Panel Header with label and language selection */}
      <div className="panel-header">
        <div className="panel-header-title">
          <FileCode size={18} className="panel-header-icon" />
          <h2>Code Input</h2>
        </div>
        <LanguageSelector
          selectedLanguage={language}
          onSelectLanguage={onChangeLanguage}
        />
      </div>

      {/* Editor Sub-header */}
      <div className="editor-subbar">
        <span className="editor-instruction-label">Paste or write your code</span>
        <div className="editor-stats">
          <span>{lineCount} lines</span>
          <span className="stats-divider">•</span>
          <span>{charCount} characters</span>
        </div>
      </div>

      {/* Monaco Editor Container */}
      <div className="monaco-wrapper">
        <Editor
          height="520px"
          language={language}
          value={code}
          theme="vs-dark"
          onChange={handleEditorChange}
          options={{
            fontSize: 14,
            fontFamily: "'Fira Code', 'Cascadia Code', Consolas, 'Courier New', monospace",
            fontLigatures: true,
            lineNumbers: 'on',
            lineNumbersMinChars: 3,
            roundedSelection: true,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            minimap: { enabled: false },
            padding: { top: 14, bottom: 14 },
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            smoothScrolling: true,
            contextmenu: true,
            readOnly: isReviewing,
            scrollbar: {
              vertical: 'visible',
              horizontal: 'visible',
              useShadows: false,
              verticalScrollbarSize: 10,
              horizontalScrollbarSize: 10
            }
          }}
          loading={
            <div className="editor-loading-placeholder">
              <div className="loading-spinner"></div>
              <span>Loading Monaco Editor...</span>
            </div>
          }
        />
      </div>

      {/* Action Footer */}
      <div className="editor-action-footer">
        <button
          type="button"
          onClick={onClearCode}
          className="btn-secondary"
          title="Clear editor contents"
          disabled={isReviewing}
        >
          <RotateCcw size={15} />
          <span>Clear</span>
        </button>

        <button
          type="button"
          onClick={onReviewCode}
          className="btn-primary-action"
          title="Run AI code review"
          disabled={isReviewing}
        >
          {isReviewing ? (
            <>
              <Loader2 size={15} className="btn-spinner" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Play size={15} className="btn-icon-fill" />
              <span>Review Code</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
