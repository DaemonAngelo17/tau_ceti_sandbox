import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  ScatterChart, Scatter, AreaChart, Area, BarChart, Bar, Cell 
} from 'recharts';

const ASTRO_COLOR = '#4ade80';
const TAU_COLOR = '#facc15';
const APEX_COLOR = '#ef4444';
const GRID_COLOR = 'rgba(0, 243, 255, 0.1)';
const TEXT_COLOR = '#e2f1f8';

const commonAxisProps = { stroke: TEXT_COLOR, tick: { fill: TEXT_COLOR, fontSize: 10 } };
const commonChartProps = { margin: { top: 10, right: 10, left: -20, bottom: 0 } };

// Visual Pulsing Organism SVG
const OrganismVisual = ({ color, population }) => {
  const size = Math.min(60, 20 + (population * 0.2));
  const isDead = population <= 0;
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80px' }}>
      <div style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        backgroundColor: isDead ? '#333' : color,
        boxShadow: isDead ? 'none' : `0 0 ${size/2}px ${color}`,
        animation: isDead ? 'none' : 'pulse 2s infinite alternate',
        transition: 'all 0.5s ease',
        border: `2px solid ${isDead ? '#555' : '#fff'}`
      }} />
      <style>{`
        @keyframes pulse {
          0% { transform: scale(0.95); opacity: 0.8; }
          100% { transform: scale(1.05); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export const Dashboard = ({ history, state, config }) => {
  const [viewMode, setViewMode] = useState('global');

  // Dynamic Phase Space Data based on Diet
  const phaseSpaceData = useMemo(() => {
    return history.map(h => {
      let xVal = 0;
      if (config.apexTarget === 'Species 1') {
        xVal = h.astro;
      } else if (config.apexTarget === 'Species 2') {
        xVal = h.tau;
      } else {
        xVal = h.astro + h.tau;
      }
      return { x: xVal, y: h.apex };
    });
  }, [history, config.apexTarget]);

  const psXName = config.apexTarget === 'Species 1' ? config.species1Name 
                : config.apexTarget === 'Species 2' ? config.species2Name 
                : 'Combined Prey';

  const nutrientData = history.map(h => {
    const K = config.energyInput * 20;
    return { time: h.time, available: Math.max(0, K - h.astro) };
  });

  const driftData = useMemo(() => {
    const buckets = Array.from({ length: 10 }, (_, i) => ({ name: `${i*10}%`, count: 0 }));
    const mean = state.resistance;
    const stdDev = Math.max(5, 30 - (mean * 0.2)); 
    for(let i=0; i<100; i++) {
      let u = 0, v = 0;
      while(u === 0) u = Math.random();
      while(v === 0) v = Math.random();
      let num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
      num = num / 10.0 + 0.5; 
      let val = Math.max(0, Math.min(100, (num * 100 * (stdDev/15)) + mean - (stdDev/2)));
      let bucketIdx = Math.min(9, Math.floor(val / 10));
      buckets[bucketIdx].count += 1;
    }
    return buckets;
  }, [state.resistance, state.time]);

  const heatmapGrid = useMemo(() => {
    let grid = [];
    for (let i = 0; i < 64; i++) {
       const row = Math.floor(i / 8);
       const col = i % 8;
       const distFromCenter = Math.sqrt(Math.pow(row - 3.5, 2) + Math.pow(col - 3.5, 2));

       const aRand = Math.random();
       const tRand = Math.random() * 1.5;
       const zRand = Math.random() * 2.5;

       const aScore = state.astro * aRand;
       const tScore = state.tau * tRand;
       const zScore = state.apex * zRand;

       let color = 'transparent';
       let alpha = 0.05;

       if (aScore === 0 && tScore === 0 && zScore === 0) {
         // Empty
       } else if (aScore >= tScore && aScore >= zScore) {
         color = ASTRO_COLOR; alpha = Math.min(1.0, state.astro / 100);
       } else if (tScore >= aScore && tScore >= zScore) {
         color = TAU_COLOR; alpha = Math.min(1.0, state.tau / 20);
       } else {
         color = APEX_COLOR; alpha = Math.min(1.0, state.apex / 5);
       }

       grid.push({ color, alpha: Math.max(0.05, alpha - (distFromCenter * 0.05)) });
    }
    return grid;
  }, [state.astro, state.tau, state.apex]);

  const [maxA, maxT, maxZ] = useMemo(() => {
    let a=1, t=1, z=1;
    history.forEach(h => {
      if(h.astro > a) a = h.astro;
      if(h.tau > t) t = h.tau;
      if(h.apex > z) z = h.apex;
    });
    return [a, t, z];
  }, [history]);

  const efficiencyData = [
    { name: config.species1Name, value: (state.astro / maxA) * 100, fill: ASTRO_COLOR },
    { name: config.species2Name, value: (state.tau / maxT) * 100, fill: TAU_COLOR },
    { name: config.species3Name, value: (state.apex / maxZ) * 100, fill: APEX_COLOR }
  ];

  const formatPop = (tickItem) => `${tickItem} Org`;
  const formatPercent = (tickItem) => `${tickItem}%`;

  // Trend calculations
  const trendA = history.length > 1 ? state.astro - history[history.length-2].astro : 0;
  const trendT = history.length > 1 ? state.tau - history[history.length-2].tau : 0;
  const trendZ = history.length > 1 ? state.apex - history[history.length-2].apex : 0;

  const getTrendIcon = (trend) => {
    if (trend > 0.1) return <span style={{color: '#4ade80'}}>▲ Growing</span>;
    if (trend < -0.1) return <span style={{color: '#ef4444'}}>▼ Declining</span>;
    return <span style={{color: '#8a9bb2'}}>■ Stable</span>;
  };

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
      
      {/* View Toggle */}
      <div className="lab-panel" style={{display: 'flex', justifyContent: 'center', gap: '1rem', padding: '0.5rem'}}>
        <button 
          className={`neon-btn ${viewMode === 'global' ? 'active' : ''}`} 
          onClick={() => setViewMode('global')}
        >
          Global Ecosystem
        </button>
        <button 
          className={`neon-btn ${viewMode === 'organism' ? 'active' : ''}`} 
          onClick={() => setViewMode('organism')}
        >
          Per-Organism View
        </button>
      </div>

      {viewMode === 'global' && (
        <div className="main-dashboard">
          
          <div className="lab-panel">
            <h3 className="lab-panel-title">Population Timeline</h3>
            <div style={{height: '200px'}}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} {...commonChartProps}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
                  <XAxis dataKey="time" {...commonAxisProps} tickFormatter={(v) => `Gen ${v}`} />
                  <YAxis {...commonAxisProps} tickFormatter={formatPop} width={50} />
                  <Tooltip formatter={(value) => [value, 'Pop']} contentStyle={{backgroundColor: '#1a2235', borderColor: GRID_COLOR}} />
                  <Line type="monotone" name={config.species1Name} dataKey="astro" stroke={ASTRO_COLOR} strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" name={config.species2Name} dataKey="tau" stroke={TAU_COLOR} strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" name={config.species3Name} dataKey="apex" stroke={APEX_COLOR} strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lab-panel">
            <h3 className="lab-panel-title">Phase Space ({psXName} vs {config.species3Name})</h3>
            <div style={{height: '200px'}}>
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart {...commonChartProps}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
                  <XAxis type="number" dataKey="x" name={psXName} {...commonAxisProps} tickFormatter={formatPop} />
                  <YAxis type="number" dataKey="y" name={config.species3Name} {...commonAxisProps} tickFormatter={formatPop} width={50} />
                  <Tooltip cursor={{strokeDasharray: '3 3'}} contentStyle={{backgroundColor: '#1a2235', borderColor: GRID_COLOR}} />
                  <Scatter name="Tracker" data={phaseSpaceData} fill={TAU_COLOR} line={{stroke: APEX_COLOR, strokeWidth: 1}} isAnimationActive={false} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lab-panel">
            <h3 className="lab-panel-title">Nutrient Depletion</h3>
            <div style={{height: '200px'}}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={nutrientData} {...commonChartProps}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
                  <XAxis dataKey="time" {...commonAxisProps} tickFormatter={(v) => `Gen ${v}`} />
                  <YAxis {...commonAxisProps} tickFormatter={(v) => `${v} J`} width={50}/>
                  <Tooltip contentStyle={{backgroundColor: '#1a2235', borderColor: GRID_COLOR}} />
                  <Area name="Env. Calories" type="monotone" dataKey="available" stroke="#00f3ff" fillOpacity={0.3} fill="#00f3ff" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lab-panel">
            <h3 className="lab-panel-title">Genetic Drift</h3>
            <div style={{height: '200px'}}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={driftData} {...commonChartProps}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
                  <XAxis dataKey="name" {...commonAxisProps} />
                  <YAxis {...commonAxisProps} tickFormatter={formatPop} width={50}/>
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.1)'}} contentStyle={{backgroundColor: '#1a2235', borderColor: GRID_COLOR}} />
                  <Bar name="Org Frequency" dataKey="count" fill={TAU_COLOR} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lab-panel">
            <h3 className="lab-panel-title">Ecosystem Hotspots</h3>
            <div style={{height: '200px', display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '2px', padding: '10px'}}>
              {heatmapGrid.map((cell, idx) => (
                <div key={idx} style={{
                  backgroundColor: cell.color,
                  opacity: cell.alpha,
                  borderRadius: '2px',
                  transition: 'opacity 0.2s',
                  boxShadow: `0 0 ${cell.alpha * 10}px ${cell.color}`
                }} />
              ))}
            </div>
          </div>

          <div className="lab-panel">
            <h3 className="lab-panel-title">Efficiency Index (Fitness)</h3>
            <div style={{height: '200px'}}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={efficiencyData} layout="vertical" {...commonChartProps}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
                  <XAxis type="number" domain={[0, 100]} {...commonAxisProps} tickFormatter={formatPercent} />
                  <YAxis dataKey="name" type="category" {...commonAxisProps} width={70} />
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.1)'}} contentStyle={{backgroundColor: '#1a2235', borderColor: GRID_COLOR}} formatter={(h) => `${h.toFixed(1)} %`} />
                  <Bar dataKey="value" isAnimationActive={false}>
                    {efficiencyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'organism' && (
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem'}}>
          
          <div className="lab-panel" style={{borderColor: ASTRO_COLOR, boxShadow: `0 0 10px ${ASTRO_COLOR}44`}}>
            <h3 className="lab-panel-title" style={{color: ASTRO_COLOR, borderBottomColor: ASTRO_COLOR}}>Species 1: {config.species1Name}</h3>
            <OrganismVisual color={ASTRO_COLOR} population={state.astro} />
            <div style={{fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.8rem'}}>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Status:</span> <strong>{getTrendIcon(trendA)}</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Live Population:</span> <strong style={{color: ASTRO_COLOR}}>{state.astro.toFixed(1)} Org</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Peak Population:</span> <strong>{maxA.toFixed(1)} Org</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Ideal Temp Drift:</span> <strong>{state.astroIdealTemp.toFixed(1)} °C</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Ideal Pressure Drift:</span> <strong>{state.astroIdealPressure.toFixed(2)} atm</strong></div>
              <div style={{marginTop: '1rem', height: '100px'}}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={history} margin={{top: 5, right: 0, left: 0, bottom: 0}}>
                    <Line type="monotone" dataKey="astro" stroke={ASTRO_COLOR} strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="lab-panel" style={{borderColor: TAU_COLOR, boxShadow: `0 0 10px ${TAU_COLOR}44`}}>
            <h3 className="lab-panel-title" style={{color: TAU_COLOR, borderBottomColor: TAU_COLOR}}>Species 2: {config.species2Name}</h3>
            <OrganismVisual color={TAU_COLOR} population={state.tau} />
            <div style={{fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.8rem'}}>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Status:</span> <strong>{getTrendIcon(trendT)}</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Live Population:</span> <strong style={{color: TAU_COLOR}}>{state.tau.toFixed(1)} Org</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Peak Population:</span> <strong>{maxT.toFixed(1)} Org</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Toxin Resistance:</span> <strong>{state.resistance} %</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Ideal Temp Drift:</span> <strong>{state.tauIdealTemp.toFixed(1)} °C</strong></div>
              <div style={{marginTop: '1rem', height: '100px'}}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={history} margin={{top: 5, right: 0, left: 0, bottom: 0}}>
                    <Line type="monotone" dataKey="tau" stroke={TAU_COLOR} strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="lab-panel" style={{borderColor: APEX_COLOR, boxShadow: `0 0 10px ${APEX_COLOR}44`}}>
            <h3 className="lab-panel-title" style={{color: APEX_COLOR, borderBottomColor: APEX_COLOR}}>Species 3: {config.species3Name}</h3>
            <OrganismVisual color={APEX_COLOR} population={state.apex} />
            <div style={{fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.8rem'}}>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Status:</span> <strong>{getTrendIcon(trendZ)}</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Live Population:</span> <strong style={{color: APEX_COLOR}}>{state.apex.toFixed(1)} Org</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Peak Population:</span> <strong>{maxZ.toFixed(1)} Org</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Diet Setup:</span> <strong>{config.apexTarget === 'Both' ? 'Omnivore' : config.apexTarget === 'Species 2' ? 'Carnivore' : 'Herbivore'}</strong></div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Ideal Pressure Drift:</span> <strong>{state.apexIdealPressure.toFixed(2)} atm</strong></div>
              <div style={{marginTop: '1rem', height: '100px'}}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={history} margin={{top: 5, right: 0, left: 0, bottom: 0}}>
                    <Line type="monotone" dataKey="apex" stroke={APEX_COLOR} strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
