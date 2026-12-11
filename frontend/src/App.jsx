import Dashboard from "./components/Dashboard";
import "./App.css";

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" role="img">
              <path d="M4 17.5V12m5.33 5.5V8.8m5.34 8.7V5.5M20 17.5V9" />
              <path d="m3 11 6.33-3.2 5.34 3.7L21 7" />
            </svg>
          </span>
          <div>
            <h1>NetSight <span>AI</span></h1>
            <p className="subtitle">Intelligent Network Traffic Analyzer</p>
          </div>
        </div>
        <div className="header-status">
          <span className="header-status-dot" />
          System operational
        </div>
      </header>
      <Dashboard />
    </div>
  );
}

export default App;
