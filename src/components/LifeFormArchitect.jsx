import React from 'react';

// Library of Default Life Forms
const PRESETS = {
  producers: [
    { name: 'Astrophage', desc: 'Photosynthetic heat-eater. Thrives in high energy.', nutrientReq: 'IR Radiation', growthModel: 'logistic', astroGrowthBase: 0.15, energyDensity: 1.0 },
    { name: 'Photillia', desc: 'Fragile solar converter with explosive exponential growth.', nutrientReq: 'Solar Light', growthModel: 'exponential', astroGrowthBase: 0.08, energyDensity: 2.0 },
    { name: 'Silicon Weaver', desc: 'Sturdy, slow-growing producer with dense caloric value.', nutrientReq: 'Thermal Heat', growthModel: 'logistic', astroGrowthBase: 0.05, energyDensity: 3.5 }
  ],
  consumers: [
    { name: 'Taumoeba', desc: 'Resilient consumer prone to rapid mutation to survive toxins.', predationEfficiency: 0.08, envSensitivityType: 'Nitrogen Toxicity', mutationRate: 2.0 },
    { name: 'Nitrogen Glider', desc: 'High-efficiency hunter but struggles to mutate resistances.', predationEfficiency: 0.15, envSensitivityType: 'High Pressure', mutationRate: 0.1 }
  ],
  apex: [
    { name: 'Xeno-Mite', desc: 'Aggressive carnivore targeting primary consumers entirely.', apexTarget: 'Species 2', metabolicCost: 0.08, apexPredationEfficiency: 0.06 },
    { name: 'Eridian Decomposer', desc: 'Scavenging omnivore that efficiently consumes both tiers heavily.', apexTarget: 'Both', metabolicCost: 0.03, apexPredationEfficiency: 0.02 },
    { name: 'Silicon Grazer', desc: 'Sturdy herbivore adapting to eat producers directly.', apexTarget: 'Species 1', metabolicCost: 0.05, apexPredationEfficiency: 0.04 }
  ]
};

export const LifeFormArchitect = ({ config, updateConfig, batchUpdateConfig }) => {

  const handleApplyPreset = (tier, presetName) => {
    let presetData;
    if (tier === 1) presetData = PRESETS.producers.find(p => p.name === presetName);
    if (tier === 2) presetData = PRESETS.consumers.find(p => p.name === presetName);
    if (tier === 3) presetData = PRESETS.apex.find(p => p.name === presetName);

    if (presetData) {
      const { desc, ...cleanedData } = presetData;
      batchUpdateConfig({
        [`species${tier}Name`]: presetName,
        [`species${tier}Custom`]: false,
        ...cleanedData
      });
    }
  };

  const getDesc = (tier, name) => {
    if (tier === 1) return PRESETS.producers.find(p => p.name === name)?.desc || '';
    if (tier === 2) return PRESETS.consumers.find(p => p.name === name)?.desc || '';
    if (tier === 3) return PRESETS.apex.find(p => p.name === name)?.desc || '';
    return '';
  };

  return (
    <div className="lab-panel">
      <h2 className="lab-panel-title">Life-Form Architect</h2>
      
      {/* SPECIES 1 */}
      <div className="species-config" style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-neon)' }}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem'}}>
          <h3 style={{color: 'var(--astrophage-color)', fontSize: '1rem'}}>Species 1 ({config.species1Name})</h3>
          <label style={{fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px'}}>
            <input type="checkbox" checked={config.species1Custom} onChange={e => updateConfig('species1Custom', e.target.checked)}/>
            CUSTOMIZE
          </label>
        </div>
        
        {!config.species1Custom && (
          <>
            <select className="neon-select" style={{width: '100%', marginBottom: '0.5rem'}} value={config.species1Name} onChange={e => handleApplyPreset(1, e.target.value)}>
              {PRESETS.producers.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
            </select>
            <div style={{fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontStyle: 'italic', lineHeight: '1.2'}}>
              {getDesc(1, config.species1Name)}
            </div>
          </>
        )}

        <label style={{display: 'block', marginBottom: '0.5rem'}}>
          <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Start Pop:</span><span>{config.startAstro} Org.</span></div>
          <input type="range" min="10" max="500" step="10" value={config.startAstro} onChange={e => updateConfig('startAstro', Number(e.target.value))} />
        </label>

        {config.species1Custom && (
          <>
            <label style={{display: 'block', marginBottom: '0.5rem'}}>Nutrient Requirement
              <select className="neon-select" style={{width: '100%', marginTop: '0.2rem'}} value={config.nutrientReq} onChange={e => updateConfig('nutrientReq', e.target.value)}>
                <option>IR Radiation</option>
                <option>CO2</option>
                <option>Solar Light</option>
                <option>Thermal Heat</option>
              </select>
            </label>
            <label style={{display: 'block', marginBottom: '0.5rem'}}>Growth Model
              <select className="neon-select" style={{width: '100%', marginTop: '0.2rem'}} value={config.growthModel} onChange={e => updateConfig('growthModel', e.target.value)}>
                <option value="logistic">Logistic</option>
                <option value="exponential">Exponential</option>
              </select>
            </label>
            <label style={{display: 'block'}}>Energy Density: {config.energyDensity.toFixed(2)}
              <input type="range" min="0.1" max="5.0" step="0.1" value={config.energyDensity} onChange={e => updateConfig('energyDensity', Number(e.target.value))} />
            </label>
          </>
        )}
      </div>

      {/* SPECIES 2 */}
      <div className="species-config" style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-neon)' }}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem'}}>
          <h3 style={{color: 'var(--taumoeba-color)', fontSize: '1rem'}}>Species 2 ({config.species2Name})</h3>
          <label style={{fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px'}}>
            <input type="checkbox" checked={config.species2Custom} onChange={e => updateConfig('species2Custom', e.target.checked)}/>
            CUSTOMIZE
          </label>
        </div>

        {!config.species2Custom && (
          <>
            <select className="neon-select" style={{width: '100%', marginBottom: '0.5rem'}} value={config.species2Name} onChange={e => handleApplyPreset(2, e.target.value)}>
              {PRESETS.consumers.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
            </select>
            <div style={{fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontStyle: 'italic', lineHeight: '1.2'}}>
              {getDesc(2, config.species2Name)}
            </div>
          </>
        )}

        <label style={{display: 'block', marginBottom: '0.5rem'}}>
          <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Start Pop:</span><span>{config.startTau} Org.</span></div>
          <input type="range" min="2" max="100" step="2" value={config.startTau} onChange={e => updateConfig('startTau', Number(e.target.value))} />
        </label>

        {config.species2Custom && (
          <>
            <label style={{display: 'block', marginBottom: '0.5rem'}}>Predation Efficiency: {config.predationEfficiency.toFixed(2)}
              <input type="range" min="0.01" max="0.5" step="0.01" value={config.predationEfficiency} onChange={e => updateConfig('predationEfficiency', Number(e.target.value))} />
            </label>
            <label style={{display: 'block', marginBottom: '0.5rem'}}>Environmental Sensitivity
              <select className="neon-select" style={{width: '100%', marginTop: '0.2rem'}} value={config.envSensitivityType} onChange={e => updateConfig('envSensitivityType', e.target.value)}>
                <option>Nitrogen Toxicity</option>
                <option>Oxygen Levels</option>
                <option>High Pressure</option>
              </select>
            </label>
            <label style={{display: 'block'}}>Mutation Rate: {config.mutationRate.toFixed(2)}
              <input type="range" min="0" max="10" step="0.1" value={config.mutationRate} onChange={e => updateConfig('mutationRate', Number(e.target.value))} />
            </label>
          </>
        )}
      </div>

      {/* SPECIES 3 */}
      <div className="species-config">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem'}}>
          <h3 style={{color: 'var(--apex-color)', fontSize: '1rem'}}>Species 3 ({config.species3Name})</h3>
          <label style={{fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px'}}>
            <input type="checkbox" checked={config.species3Custom} onChange={e => updateConfig('species3Custom', e.target.checked)}/>
            CUSTOMIZE
          </label>
        </div>

        {!config.species3Custom && (
          <>
            <select className="neon-select" style={{width: '100%', marginBottom: '0.5rem'}} value={config.species3Name} onChange={e => handleApplyPreset(3, e.target.value)}>
              {PRESETS.apex.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
            </select>
            <div style={{fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontStyle: 'italic', lineHeight: '1.2'}}>
              {getDesc(3, config.species3Name)}
            </div>
          </>
        )}

        <label style={{display: 'block', marginBottom: '0.5rem'}}>
          <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Start Pop:</span><span>{config.startApex} Org.</span></div>
          <input type="range" min="1" max="50" step="1" value={config.startApex} onChange={e => updateConfig('startApex', Number(e.target.value))} />
        </label>

        {config.species3Custom && (
          <>
            <label style={{display: 'block', marginBottom: '0.5rem'}}>Diet (Target)
              <select className="neon-select" style={{width: '100%', marginTop: '0.2rem'}} value={config.apexTarget} onChange={e => updateConfig('apexTarget', e.target.value)}>
                <option value="Species 1">Herbivore (Eats Species 1)</option>
                <option value="Species 2">Carnivore (Eats Species 2)</option>
                <option value="Both">Omnivore (Eats Both)</option>
              </select>
            </label>
            <label style={{display: 'block'}}>Metabolic Cost: {config.metabolicCost.toFixed(2)}
              <input type="range" min="0.01" max="0.2" step="0.01" value={config.metabolicCost} onChange={e => updateConfig('metabolicCost', Number(e.target.value))} />
            </label>
          </>
        )}
      </div>
    </div>
  );
};
