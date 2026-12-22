import React, { useState } from 'react';
import { getTiltHandlers } from '../utils/tilt';

export default function ArchitectureBlueprint({ architecture, onToast }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [simRunning, setSimRunning] = useState(true);
  const tilt = getTiltHandlers();

  const nodes = Array.isArray(architecture.nodes) ? architecture.nodes : [];
  const activeNode = nodes[activeIndex] || nodes[0] || {};

  const toggleSim = () => {
    const next = !simRunning;
    setSimRunning(next);
    if (onToast) {
      onToast(
        next ? 'Real-time data flow simulation active' : 'Data flow animation paused',
        'info'
      );
    }
  };

  return (
    <section className="section" id="architecture">
      <div className="section-head">
        <h2>
          <span className="icon-box">
            <i className="fas fa-network-wired" />
          </span>{' '}
          System Architecture Blueprint
        </h2>
        <span className="count">Microservices &amp; Cloud Topology</span>
      </div>

      <div className="arch-container" {...tilt}>
        <div className="arch-top-bar">
          <div className="arch-status-pill">
            <span className="pulse-indicator" />
            <span>{architecture.statusText}</span>
          </div>
          <div className="arch-mode-toggle">
            <button
              type="button"
              className={`arch-ctrl-btn ${simRunning ? 'active' : ''}`}
              onClick={toggleSim}
            >
              <i className={`fas ${simRunning ? 'fa-play' : 'fa-pause'}`} />{' '}
              {simRunning ? 'Live Data Flow' : 'Simulation Paused'}
            </button>
            <span className="arch-hint">
              <i className="fas fa-mouse-pointer" /> {architecture.hintText}
            </span>
          </div>
        </div>

        <div className="arch-pipeline-grid">
          {nodes.map((node, idx) => (
            <React.Fragment key={node.id || idx}>
              <div
                className={`arch-node-card ${activeIndex === idx ? 'active' : ''}`}
                onClick={() => setActiveIndex(idx)}
              >
                <div className="arch-node-badge">{node.badge}</div>
                <div className="arch-node-icon">
                  <i className={node.icon || 'fas fa-cube'} />
                </div>
                <div className="arch-node-title">{node.title}</div>
                <div className="arch-node-sub">{node.subtitle}</div>
                <div className="arch-node-metric">
                  <i className={node.metricIcon || 'fas fa-bolt'} /> {node.metric}
                </div>
              </div>

              {idx < nodes.length - 1 && (
                <div className="arch-connector">
                  <div
                    className="arch-pulse-dot"
                    style={{ animationPlayState: simRunning ? 'running' : 'paused' }}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="arch-inspector">
          <div className="arch-inspector-header">
            <div className="arch-inspector-tag">{activeNode.tier}</div>
            <h3>{activeNode.inspectorTitle}</h3>
          </div>
          <div className="arch-inspector-body">
            <div className="arch-inspect-col">
              <h4>
                <i className="fas fa-microchip" /> Architectural Specifications
              </h4>
              <ul className="arch-spec-list">
                {(activeNode.specs || []).map((spec, idx) => {
                  const colonIdx = spec.indexOf(':');
                  if (colonIdx > 0 && colonIdx < 32) {
                    const label = spec.slice(0, colonIdx + 1);
                    const rest = spec.slice(colonIdx + 1);
                    return (
                      <li key={idx}>
                        <strong>{label}</strong>
                        {rest}
                      </li>
                    );
                  }
                  return <li key={idx}>{spec}</li>;
                })}
              </ul>
            </div>

            <div className="arch-inspect-code-col">
              <div className="arch-code-bar">
                <span className="arch-code-filename">
                  <i className="fas fa-file-code" /> {activeNode.filename}
                </span>
                <span className="arch-code-chip">Production Pattern</span>
              </div>
              <pre className="arch-code-block">
                <code>{activeNode.code}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
