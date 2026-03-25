import React from 'react';
import { useSimulation } from './engine/useSimulation';
import { LifeFormArchitect } from './components/LifeFormArchitect';
import { AtmosphereForge } from './components/AtmosphereForge';
import { Dashboard } from './components/Dashboard';
import { SimulationControls } from './components/SimulationControls';
import { exportToCSV } from './utils/exportToCSV';
import './App.css';
import { Activity } from 'lucide-react';

function App() {
  const {
    state, history, config, updateConfig,
    isRunning, toggleRun, reset,
    tickRate, setTickRate
  } = useSimulation();

  const handleExport = () => {
    exportToCSV(history);
  };

  return (
    <div className="app-container">
      <div className="header-bar">
        <div className="header-title-wrapper">
          <Activity size={32} color="var(--primary-glow)" />
          <h1>The <span>Tau Ceti</span> Sandbox</h1>
        </div>
        <div style={{color: 'var(--text-muted)', fontFamily: 'Orbitron', letterSpacing: '2px', fontSize: '0.9rem'}}>XENO-B LAB // AUTHORIZED PERSONNEL ONLY</div>
      </div>

      <div className="sidebar">
        <AtmosphereForge config={config} updateConfig={updateConfig} />
        <LifeFormArchitect config={config} updateConfig={updateConfig} />
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '0', overflowY: 'auto'}}>
        <SimulationControls 
          isRunning={isRunning} 
          toggleRun={toggleRun} 
          reset={reset} 
          tickRate={tickRate} 
          setTickRate={setTickRate} 
          time={state.time}
          handleExport={handleExport}
        />
        <Dashboard history={history} state={state} config={config} />
      </div>
    </div>
  );
}

export default App;
