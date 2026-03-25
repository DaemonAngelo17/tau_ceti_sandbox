import { useState, useEffect, useRef } from 'react';

export const useSimulation = () => {
  const [config, setConfig] = useState({
    // Atmosphere Forge
    toxinLevel: 50, // 0-100 %
    energyInput: 80, // 0-100 
    temperature: 50, // 0-100
    pressure: 1.0, // 0.1 - 10.0 atm

    // Life-Form Architect: Species 1 (Producer)
    species1Name: 'Astrophage',
    species1Custom: false,
    startAstro: 100,
    nutrientReq: 'IR Radiation', 
    growthModel: 'logistic', 
    astroGrowthBase: 0.15,
    energyDensity: 1.0,

    // Life-Form Architect: Species 2 (Primary Consumer)
    species2Name: 'Taumoeba',
    species2Custom: false,
    startTau: 10,
    predationEfficiency: 0.08,
    envSensitivityType: 'Nitrogen Toxicity', 
    mutationRate: 2.0, 

    // Life-Form Architect: Species 3 (Apex Predator)
    species3Name: 'Xeno-Mite',
    species3Custom: false,
    startApex: 2,
    apexTarget: 'Species 2', 
    metabolicCost: 0.08,
    apexPredationEfficiency: 0.06
  });

  const getInitialPopulations = (c) => ({
    astro: c.startAstro,
    tau: c.startTau,
    apex: c.startApex,
    resistance: 0, 
    astroIdealTemp: 50, 
    tauIdealTemp: 50,
    apexIdealTemp: 50,
    astroIdealPressure: 1.0,
    tauIdealPressure: 1.0,
    apexIdealPressure: 1.0,
    time: 0
  });

  const [state, setState] = useState(getInitialPopulations(config));
  const [history, setHistory] = useState([getInitialPopulations(config)]);
  const [isRunning, setIsRunning] = useState(false);
  const [tickRate, setTickRate] = useState(50); 

  const stateRef = useRef(state);
  const configRef = useRef(config);
  stateRef.current = state;
  configRef.current = config;

  const tick = () => {
    const s = stateRef.current;
    const c = configRef.current;
    
    const tempMult = 0.5 + (c.temperature / 100) * 1.5;
    const K = Math.max(10, c.energyInput * 20); 

    // Adaptation to temperature
    const tempDevA = Math.abs(c.temperature - s.astroIdealTemp);
    const tempDevT = Math.abs(c.temperature - s.tauIdealTemp);
    const tempDevZ = Math.abs(c.temperature - s.apexIdealTemp);

    const tempPenaltyA = Math.max(0, (tempDevA - 10) * 0.005);
    const tempPenaltyT = Math.max(0, (tempDevT - 10) * 0.005);
    const tempPenaltyZ = Math.max(0, (tempDevZ - 10) * 0.005);

    const adaptA = (c.temperature - s.astroIdealTemp) * 0.02;
    const adaptT = (c.temperature - s.tauIdealTemp) * (c.mutationRate * 0.02);
    const adaptZ = (c.temperature - s.apexIdealTemp) * 0.01;
    
    // Adaptation to pressure
    const pressDevA = Math.abs(c.pressure - s.astroIdealPressure);
    const pressDevT = Math.abs(c.pressure - s.tauIdealPressure);
    const pressDevZ = Math.abs(c.pressure - s.apexIdealPressure);
    
    const pressPenaltyA = Math.max(0, (pressDevA - 1.0) * 0.05); // 1 atm allowance
    const pressPenaltyT = Math.max(0, (pressDevT - 1.0) * 0.05);
    const pressPenaltyZ = Math.max(0, (pressDevZ - 1.0) * 0.05);

    const adaptPressA = (c.pressure - s.astroIdealPressure) * 0.02;
    const adaptPressT = (c.pressure - s.tauIdealPressure) * (c.mutationRate * 0.01);
    const adaptPressZ = (c.pressure - s.apexIdealPressure) * 0.01;

    let dA = 0; 
    let dT = 0; 
    let dX = 0; 

    // 1. Astrophage Growth
    // Penalties reduce growth rate
    const actualGrowth = Math.max(0, c.astroGrowthBase - tempPenaltyA - pressPenaltyA);
    if (c.growthModel === 'logistic') {
      dA = (actualGrowth * tempMult) * s.astro * (1 - s.astro / K);
    } else {
      dA = (actualGrowth * tempMult) * s.astro * 0.1;
    }

    // 2. Taumoeba Predation & Growth
    const eatenAByT = c.predationEfficiency * s.astro * s.tau * tempMult * 0.01;
    dA -= eatenAByT;
    
    const toxinDamage = Math.max(0, (c.toxinLevel - s.resistance) * 0.005);
    dT = (eatenAByT * c.energyDensity * 0.5) - (toxinDamage * s.tau * tempMult) - (tempPenaltyT * s.tau) - (pressPenaltyT * s.tau) - (0.05 * tempMult * s.tau); 
    
    let newRes = s.resistance;
    if (c.toxinLevel > 0 && s.tau > 0) {
       newRes = s.resistance + (c.mutationRate * 0.2 * Math.max(0, c.toxinLevel - s.resistance) / 100) * tempMult;
    }

    // 3. Apex Predator Predation & Growth
    const metabolicDeath = c.metabolicCost * tempMult * s.apex + (tempPenaltyZ * s.apex) + (pressPenaltyZ * s.apex);
    dX = -metabolicDeath;

    let eatenAByX = 0;
    let eatenTByX = 0;
    
    if (c.apexTarget === 'Species 1' || c.apexTarget === 'Both') {
      eatenAByX = c.apexPredationEfficiency * s.astro * s.apex * tempMult * 0.01;
      dA -= eatenAByX;
      dX += eatenAByX * 0.2; 
    }
    if (c.apexTarget === 'Species 2' || c.apexTarget === 'Both') {
      eatenTByX = c.apexPredationEfficiency * s.tau * s.apex * tempMult * 0.01;
      dT -= eatenTByX;
      dX += eatenTByX * 0.8; 
    }

    const nextA = Math.max(0, s.astro + dA);
    const nextT = Math.max(0, s.tau + dT);
    const nextZ = Math.max(0, s.apex + dX);
    
    const newState = {
      astro: Number(nextA.toFixed(2)),
      tau: Number(nextT.toFixed(2)),
      apex: Number(nextZ.toFixed(2)),
      resistance: Number(Math.min(100, newRes).toFixed(2)),
      astroIdealTemp: s.astroIdealTemp + adaptA,
      tauIdealTemp: s.tauIdealTemp + adaptT,
      apexIdealTemp: s.apexIdealTemp + adaptZ,
      astroIdealPressure: s.astroIdealPressure + adaptPressA,
      tauIdealPressure: s.tauIdealPressure + adaptPressT,
      apexIdealPressure: s.apexIdealPressure + adaptPressZ,
      time: s.time + 1
    };
    
    setState(newState);
    
    setHistory(prev => {
      const nextHist = [...prev, newState];
      if (nextHist.length > 200) return nextHist.slice(nextHist.length - 200);
      return nextHist;
    });
  };

  useEffect(() => {
    let interval;
    if (isRunning) {
       interval = setInterval(tick, tickRate);
    }
    return () => clearInterval(interval);
  }, [isRunning, tickRate]);

  const reset = () => {
    const freshStart = getInitialPopulations(configRef.current);
    setState(freshStart);
    setHistory([freshStart]);
    setIsRunning(false);
  };

  const updateConfig = (key, val) => {
    setConfig(c => ({...c, [key]: val}));
  };

  const batchUpdateConfig = (updates) => {
    setConfig(c => ({...c, ...updates}));
  };

  return {
    state, history, config, updateConfig, batchUpdateConfig,
    isRunning, toggleRun: () => setIsRunning(!isRunning),
    reset, tickRate, setTickRate, tick
  };
};
