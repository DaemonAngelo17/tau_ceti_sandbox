import React from 'react';

export const AtmosphereForge = ({ config, updateConfig }) => {
  return (
    <div className="lab-panel">
      <h2 className="lab-panel-title">Atmosphere Forge</h2>
      
      <div className="env-config">
        <label style={{display: 'block', marginBottom: '1rem'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem'}}>
            <span>Toxin Concentration</span>
            <span style={{color: 'var(--primary-glow)'}}>{config.toxinLevel}%</span>
          </div>
          <input type="range" min="0" max="100" value={config.toxinLevel} onChange={e => updateConfig('toxinLevel', Number(e.target.value))} />
        </label>
        
        <label style={{display: 'block', marginBottom: '1rem'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem'}}>
            <span>Energy Input</span>
            <span style={{color: 'var(--primary-glow)'}}>{config.energyInput} J</span>
          </div>
          <input type="range" min="10" max="100" value={config.energyInput} onChange={e => updateConfig('energyInput', Number(e.target.value))} />
        </label>
        
        <label style={{display: 'block', marginBottom: '1rem'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem'}}>
            <span>Temperature</span>
            <span style={{color: 'var(--primary-glow)'}}>{config.temperature} °C</span>
          </div>
          <input type="range" min="0" max="100" value={config.temperature} onChange={e => updateConfig('temperature', Number(e.target.value))} />
        </label>

        <label style={{display: 'block'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem'}}>
            <span>Pressure</span>
            <span style={{color: 'var(--primary-glow)'}}>{config.pressure.toFixed(1)} atm</span>
          </div>
          <input type="range" min="0.1" max="10.0" step="0.1" value={config.pressure} onChange={e => updateConfig('pressure', Number(e.target.value))} />
        </label>
      </div>
    </div>
  );
};
