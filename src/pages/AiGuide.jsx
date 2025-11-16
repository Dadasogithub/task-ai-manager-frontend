import React from "react";
import { marked } from "marked";
import "./AiGuide.css";

export default function AiGuide({ selectedTask, aiOutput, loading, error }) {
  return (
    <div className="ai-guide-box">
      <h3>AI Guide</h3>

      {!selectedTask && <p>Select a task and click <strong>AI Guide</strong></p>}

      {selectedTask && (
        <div className="selected-task-info">
          <div className="st-title">{selectedTask.title}</div>
          {selectedTask.deadline && <div className="st-dead">Deadline: {selectedTask.deadline}</div>}
          <div className="st-desc">{selectedTask.description}</div>
        </div>
      )}

      {loading && <p className="ai-loading">Generating guide...</p>}
      {error && <div className="ai-error">{String(error)}</div>}

      {!loading && aiOutput && (
        <div
          className="ai-output"
          // convert markdown-like text from backend into HTML
          dangerouslySetInnerHTML={{ __html: marked(aiOutput) }}
        />
      )}
    </div>
  );
}
