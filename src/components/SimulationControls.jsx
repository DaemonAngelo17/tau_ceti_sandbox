import React from 'react';
import { Play, Pause, RotateCcw, FastForward, Download } from 'lucide-react';

export const SimulationControls = ({ 
  isRunning, toggleRun, reset, tickRate, setTickRate, time, handleExport
}) => {

  const speedValue = Math.round(1000 / tickRate);

  return (
    <div className="lab-panel" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gridColumn: '1 / -1'}}>
      <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
        <button 
          className={`neon-btn ${isRunning ? 'active' : ''}`}
          onClick={toggleRun}
          style={{display: 'flex', alignItems: 'center', gap: '0.4rem'}}
        >
          {isRunning ? <Pause size={16}/> : <Play size={16}/>}
          {isRunning ? 'PAUSE MATH' : 'START SIMULATION'}
        </button>
        <button 
          className="neon-btn"
          onClick={reset}
          style={{display: 'flex', alignItems: 'center', gap: '0.4rem'}}
        >
          <RotateCcw size={16}/> CHRONO RESET
        </button>
        <div style={{fontSize: '1.4rem', fontFamily: 'Orbitron, sans-serif', color: 'var(--primary-glow)', marginLeft: '1rem', textShadow: '0 0 10px var(--primary-glow)'}}>
          GENERATION {time}
        </div>
      </div>
      
      <div style={{display: 'flex', alignItems: 'center', gap: '1rem', width: '300px'}}>
        <FastForward size={16} color="var(--primary-glow)" />
        <div style={{flex: 1, display: 'flex', flexDirection: 'column'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem'}}>
            <span>Slow Obs.</span>
            <span>Max Gen/Sec</span>
          </div>
          <input 
            type="range" 
            min="1" 
            max="100" 
            step="1"
            value={speedValue}
            onChange={e => setTickRate(1000 / Number(e.target.value))}
          />
        </div>
      </div>

      <button className="neon-btn" onClick={handleExport} style={{display: 'flex', alignItems: 'center', gap: '0.4rem', borderColor: 'var(--astrophage-color)', color: 'var(--astrophage-color)', textShadow: '0 0 5px var(--astrophage-color)'}}>
        <Download size={16}/> EXPORT LOG
      </button>
    </div>
  );
};
