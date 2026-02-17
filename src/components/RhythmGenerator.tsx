import React, { useMemo, useState } from 'react';

export type RhythmType = 
  | 'Normal Sinus Rhythm' 
  | 'Sinus Bradycardia' 
  | 'Sinus Tachycardia' 
  | 'Atrial Fibrillation' 
  | 'Atrial Flutter'
  | 'Supraventricular Tachycardia (SVT)'
  | 'Ventricular Tachycardia' 
  | 'Ventricular Fibrillation' 
  | 'Asystole'
  | 'Premature Ventricular Contractions (PVCs)'
  | '3rd Degree AV Block';

interface RhythmStripProps {
  rhythmType: string;
  imagePath?: string; // Optional path to static image
  className?: string;
}

// === WAVEFORM GENERATORS (Fallback Logic) ===
const getPWave = (t: number) => {
  const duration = 0.08; 
  if (t < 0 || t > duration) return 0;
  return 0.15 * Math.sin((Math.PI * t) / duration);
};

const getQRS = (t: number) => {
  const width = 0.08; 
  if (t < 0 || t > width) return 0;
  if (t < 0.02) return -0.1 * Math.sin((Math.PI * t) / 0.02);
  if (t >= 0.02 && t < 0.05) return 1.5 * Math.sin((Math.PI * (t - 0.02)) / 0.03);
  if (t >= 0.05 && t < 0.08) return -0.3 * Math.sin((Math.PI * (t - 0.05)) / 0.03);
  return 0;
};

const getWideQRS = (t: number) => {
  const width = 0.14; 
  if (t < 0 || t > width) return 0;
  return 1.2 * Math.sin((Math.PI * t) / width);
};

const getTWave = (t: number, inverted = false) => {
  const duration = 0.16; 
  if (t < 0 || t > duration) return 0;
  const val = 0.25 * Math.sin((Math.PI * t) / duration);
  return inverted ? -val : val;
};

const getFlutterWave = (t: number) => {
  const cycle = 0.2; 
  const localT = t % cycle;
  return -0.25 * (localT / cycle); 
};

const getAfibBaseline = (t: number) => {
  return (
    0.05 * Math.sin(2 * Math.PI * 6 * t) +  
    0.03 * Math.sin(2 * Math.PI * 10 * t + 1) + 
    0.02 * Math.sin(2 * Math.PI * 20 * t + 2)   
  );
};

const generateECGTrace = (rhythmType: string, seconds = 6, sampleRate = 500) => {
  const totalSamples = seconds * sampleRate;
  const voltage = new Float32Array(totalSamples).fill(0);
  
  const addWave = (startSample: number, waveFn: (t: number) => number) => {
    const maxDurationSamples = 0.5 * sampleRate;
    for (let i = 0; i < maxDurationSamples; i++) {
      if (startSample + i >= totalSamples) break;
      const t = i / sampleRate;
      const val = waveFn(t);
      if (val !== 0) voltage[startSample + i] += val;
    }
  };

  if (rhythmType === 'Atrial Fibrillation') {
    for (let i = 0; i < totalSamples; i++) voltage[i] += getAfibBaseline(i / sampleRate);
  } else if (rhythmType === 'Atrial Flutter') {
    for (let i = 0; i < totalSamples; i++) voltage[i] += getFlutterWave(i / sampleRate); 
  } else if (rhythmType === 'Ventricular Fibrillation') {
    for (let i = 0; i < totalSamples; i++) {
      const t = i / sampleRate;
      voltage[i] += Math.sin(t * 15) * 0.5 + Math.sin(t * 7) * 0.3 + (Math.random() - 0.5) * 0.2;
    }
    return voltage;
  } else if (rhythmType === 'Asystole') {
    return voltage;
  }

  let currentSample = 0;
  let nextSample = 0;
  let rate = 75;
  let regularity = 1.0; 
  let pWave = true;
  let wideQRS = false;
  let pvcChance = 0.0;
  let isBlock = false;

  switch (rhythmType) {
    case 'Sinus Bradycardia': rate = 45; break;
    case 'Sinus Tachycardia': rate = 120; break;
    case 'Supraventricular Tachycardia (SVT)': rate = 180; pWave = false; break;
    case 'Ventricular Tachycardia': rate = 160; wideQRS = true; pWave = false; break;
    case 'Atrial Fibrillation': rate = 100; regularity = 0.0; pWave = false; break;
    case 'Atrial Flutter': rate = 75; regularity = 1.0; pWave = false; break;
    case 'Premature Ventricular Contractions (PVCs)': rate = 80; pvcChance = 0.25; break;
    case '3rd Degree AV Block': rate = 35; isBlock = true; wideQRS = true; pWave = true; break;
  }

  const baseInterval = (60 / rate) * sampleRate;

  if (isBlock) {
    const pInterval = (60 / 75) * sampleRate;
    for (let s = 0; s < totalSamples; s += pInterval) addWave(s, getPWave);
    for (let s = 20; s < totalSamples; s += baseInterval) {
      addWave(s, getWideQRS);
      addWave(s + Math.floor(0.2 * sampleRate), (t) => getTWave(t, true));
    }
    return voltage;
  }

  while (nextSample < totalSamples) {
    currentSample = nextSample;
    let interval = baseInterval;
    if (regularity === 0.0) {
      const variance = (Math.random() - 0.5) * 1.0; 
      interval = baseInterval * (1 + variance); 
      const minInt = (60 / 180) * sampleRate;
      const maxInt = (60 / 50) * sampleRate;
      interval = Math.max(minInt, Math.min(interval, maxInt));
    }

    let isPVC = false;
    if (pvcChance > 0 && Math.random() < pvcChance && currentSample > sampleRate) {
      isPVC = true;
      currentSample -= Math.floor(baseInterval * 0.4); 
      interval += baseInterval * 0.5;
    }

    if (pWave && !isPVC) addWave(currentSample, getPWave);

    const prDelay = Math.floor(0.16 * sampleRate);
    const qrsStart = pWave && !isPVC ? currentSample + prDelay : currentSample;

    if (qrsStart < totalSamples) {
      if (wideQRS || isPVC) {
        addWave(qrsStart, getWideQRS);
        addWave(qrsStart + Math.floor(0.2 * sampleRate), (t) => getTWave(t, true));
      } else {
        addWave(qrsStart, getQRS);
        addWave(qrsStart + Math.floor(0.24 * sampleRate), getTWave);
      }
    }
    nextSample = currentSample + interval;
  }
  return voltage;
};

// --- COMPONENT ---

export const RhythmStrip: React.FC<RhythmStripProps> = ({ rhythmType, imagePath, className = '' }) => {
  const width = 800;
  const height = 200;
  const [imageError, setImageError] = useState(false);
  
  const pathData = useMemo(() => {
    if (imagePath && !imageError) return ''; // Don't calculate if using image
    
    const data = generateECGTrace(rhythmType, 6, 200);
    const points: string[] = [];
    const stepX = width / data.length;
    const baseline = height / 2;
    const ampScale = 30;

    for (let i = 0; i < data.length; i++) {
        const x = i * stepX;
        const y = baseline - (data[i] * ampScale);
        points.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return `M ${points.join(' L ')}`;
  }, [rhythmType, imagePath, imageError]);

  return (
    <div className={`bg-pink-50 border border-pink-200 rounded-lg overflow-hidden relative ${className}`}>
      {/* Background Grid */}
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full absolute top-0 left-0 opacity-40 pointer-events-none z-0">
        <defs>
            <pattern id="smallGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="red" strokeWidth="0.5"/>
            </pattern>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                <rect width="50" height="50" fill="url(#smallGrid)"/>
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="red" strokeWidth="1"/>
            </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* Render Image OR Generator */}
      {imagePath && !imageError ? (
        <img 
          src={imagePath} 
          alt={rhythmType} 
          className="w-full h-full object-cover relative z-10 mix-blend-multiply opacity-90"
          onError={() => setImageError(true)}
        />
      ) : (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full relative z-10" preserveAspectRatio="none">
          <path d={pathData} fill="none" stroke="black" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      
      <div className="absolute bottom-1 right-2 text-[10px] text-red-800 font-mono opacity-60 z-20">
        25mm/s {imagePath && !imageError ? '(Reference Image)' : '(Simulation)'}
      </div>
    </div>
  );
};