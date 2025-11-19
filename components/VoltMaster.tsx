import React, { useState, useMemo, useEffect } from 'react';
import { 
  Activity, Zap, BookOpen, Calculator, ArrowRight, TrendingUp, 
  Cpu, Triangle, Ruler, AlertTriangle, Save, RefreshCw 
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  ReferenceLine, AreaChart, Area 
} from 'recharts';

// --- TYPES & INTERFACES ---
type ModuleId = 'GRID_ANALYST' | 'POWER_PLANT' | 'KNOWLEDGE_CORE' | 'PRODUCTIVITY';

// --- UTILITY FUNCTIONS ---
const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

// Complex Number Helper for Transmission Lines
class Complex {
  constructor(public r: number, public i: number) {}
  add(c: Complex) { return new Complex(this.r + c.r, this.i + c.i); }
  sub(c: Complex) { return new Complex(this.r - c.r, this.i - c.i); }
  mul(c: Complex) { return new Complex(this.r * c.r - this.i * c.i, this.r * c.i + this.i * c.r); }
  div(c: Complex) {
    const den = c.r * c.r + c.i * c.i;
    return new Complex((this.r * c.r + this.i * c.i) / den, (this.i * c.r - this.r * c.i) / den);
  }
  mag() { return Math.sqrt(this.r * this.r + this.i * this.i); }
  ang() { return toDeg(Math.atan2(this.i, this.r)); }
  static fromPolar(mag: number, angDeg: number) {
    return new Complex(mag * Math.cos(toRad(angDeg)), mag * Math.sin(toRad(angDeg)));
  }
}

// --- SUB-COMPONENTS ---

/**
 * GRID ANALYST: Phasors & Harmonics
 */
const GridAnalyst = () => {
  const [phasors, setPhasors] = useState({
    va: { mag: 1.0, ang: 0 },
    vb: { mag: 1.0, ang: -120 },
    vc: { mag: 1.0, ang: 120 },
  });

  const [harmonics, setHarmonics] = useState({ h1: 100, h3: 0, h5: 0, h7: 0 });

  // Phasor SVG Calculation
  const renderPhasor = (mag: number, ang: number, color: string, label: string) => {
    const scale = 80;
    const cx = 150, cy = 150;
    const x2 = cx + mag * scale * Math.cos(toRad(ang));
    const y2 = cy - mag * scale * Math.sin(toRad(ang)); // SVG y is down
    return (
      <g>
        <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={color} strokeWidth="3" markerEnd={`url(#arrow-${label})`} />
        <text x={x2 + 10} y={y2} fill={color} fontSize="12" fontWeight="bold">{label}</text>
      </g>
    );
  };

  // Harmonics Data Gen
  const waveformData = useMemo(() => {
    const data = [];
    let sumSq = 0;
    // Calculate THD reference (H1 is fundamental)
    const rmsFundamental = harmonics.h1 / Math.sqrt(2);
    
    for (let t = 0; t <= 360; t += 5) {
      const rad = toRad(t);
      const v = 
        harmonics.h1 * Math.sin(rad) +
        harmonics.h3 * Math.sin(3 * rad) +
        harmonics.h5 * Math.sin(5 * rad) +
        harmonics.h7 * Math.sin(7 * rad);
      data.push({ t, v });
    }
    
    const distortion = Math.sqrt(harmonics.h3**2 + harmonics.h5**2 + harmonics.h7**2);
    const thd = harmonics.h1 > 0 ? (distortion / harmonics.h1) * 100 : 0;

    return { data, thd: thd.toFixed(2) };
  }, [harmonics]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in duration-500">
      {/* Phasor Diagram */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6 shadow-xl backdrop-blur-sm">
        <h3 className="text-cyan-400 font-mono text-lg mb-4 flex items-center gap-2"><Activity size={18}/> Phasor Monitor</h3>
        <div className="flex flex-col sm:flex-row items-center gap-8">
          <svg width="300" height="300" className="bg-slate-950 rounded-full border border-slate-800 shadow-inner">
            <defs>
              {['Va','Vb','Vc'].map(l => (
                <marker key={l} id={`arrow-${l}`} markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L9,3 z" fill={l==='Va'?'#ef4444':l==='Vb'?'#fbbf24':'#3b82f6'} />
                </marker>
              ))}
            </defs>
            <circle cx="150" cy="150" r="2" fill="white" />
            <circle cx="150" cy="150" r="80" stroke="#334155" strokeDasharray="4 4" fill="none" />
            {renderPhasor(phasors.va.mag, phasors.va.ang, '#ef4444', 'Va')}
            {renderPhasor(phasors.vb.mag, phasors.vb.ang, '#fbbf24', 'Vb')}
            {renderPhasor(phasors.vc.mag, phasors.vc.ang, '#3b82f6', 'Vc')}
          </svg>
          <div className="space-y-3 w-full">
            {Object.entries(phasors).map(([key, rawVal]) => {
              // Cast to known type to fix TS error
              const val = rawVal as { mag: number; ang: number };
              return (
              <div key={key} className="flex items-center gap-2 text-sm">
                <span className={`font-bold w-6 ${key === 'va' ? 'text-red-500' : key === 'vb' ? 'text-amber-400' : 'text-blue-500'}`}>
                  {key.toUpperCase()}
                </span>
                <input 
                  type="range" min="-180" max="180" value={val.ang} 
                  onChange={(e) => setPhasors(p => ({...p, [key]: {...p[key as keyof typeof phasors], ang: Number(e.target.value)}}))}
                  className="flex-1 accent-cyan-500 h-1 bg-slate-700 rounded appearance-none"
                />
                <span className="w-10 font-mono text-right">{val.ang}°</span>
              </div>
              );
            })}
            <div className="mt-4 p-2 bg-slate-800 rounded text-xs font-mono text-slate-400">
              Mag Unbalance: {Math.max(phasors.va.mag, phasors.vb.mag, phasors.vc.mag) - Math.min(phasors.va.mag, phasors.vb.mag, phasors.vc.mag) > 0.1 ? 'DETECTED' : 'NONE'}
            </div>
          </div>
        </div>
      </div>

      {/* Harmonics Synthesizer */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6 shadow-xl backdrop-blur-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-cyan-400 font-mono text-lg flex items-center gap-2"><TrendingUp size={18}/> Harmonics Lab</h3>
          <span className={`font-mono text-sm px-2 py-1 rounded ${Number(waveformData.thd) > 5 ? 'bg-red-900/50 text-red-400' : 'bg-green-900/50 text-green-400'}`}>
            THD: {waveformData.thd}%
          </span>
        </div>
        
        <div className="h-48 w-full mb-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={waveformData.data}>
              <defs>
                <linearGradient id="colorV" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="t" hide />
              <YAxis hide domain={['auto', 'auto']} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
              <Area type="monotone" dataKey="v" stroke="#06b6d4" fillOpacity={1} fill="url(#colorV)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[1, 3, 5, 7].map(h => (
            <div key={h} className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>{h === 1 ? 'Fundamental' : `${h}th Harmonic`}</span>
                <span>{harmonics[`h${h}` as keyof typeof harmonics]}%</span>
              </div>
              <input 
                type="range" min="0" max={h===1 ? 100 : 50} 
                value={harmonics[`h${h}` as keyof typeof harmonics]}
                onChange={(e) => setHarmonics(prev => ({...prev, [`h${h}`]: Number(e.target.value)}))}
                className="w-full accent-cyan-500 h-1 bg-slate-700 rounded appearance-none"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * POWER PLANT: T-Lines, PFC, Motors
 */
const PowerPlant = () => {
  // T-Line State
  const [lineParams, setLineParams] = useState({ len: 100, r: 0.1, x: 0.4, v: 220 });
  
  // PFC State
  const [pfc, setPfc] = useState({ p: 100, pfOld: 0.75, pfNew: 0.95 });

  // T-Line Calc
  const lineResult = useMemo(() => {
    // Short line model for simplicity (<80km), Medium Pi for >80km
    const Z = new Complex(lineParams.r * lineParams.len, lineParams.x * lineParams.len);
    // Assuming Medium Line Pi Model for demo math
    const Y = new Complex(0, 0.000003 * lineParams.len); // Shunt admittance approx
    
    // A = 1 + ZY/2
    const ZY = Z.mul(Y);
    const A = new Complex(1 + ZY.r/2, ZY.i/2);
    
    // VR = (Vs/A - Vr) / Vr approx
    const vr = lineParams.v * 1000 / Math.sqrt(3); // Phase voltage
    const vs_mag = vr * A.mag() + (100 * 1000) * Z.mag(); // Crude approx for visual load
    const reg = ((vs_mag - vr)/vr) * 100;
    
    return { A: A.mag().toFixed(4), Z: Z.mag().toFixed(2), reg: reg.toFixed(2) };
  }, [lineParams]);

  // PFC Calc
  const pfcResult = useMemo(() => {
    const phi1 = Math.acos(pfc.pfOld);
    const phi2 = Math.acos(pfc.pfNew);
    const q1 = pfc.p * Math.tan(phi1);
    const q2 = pfc.p * Math.tan(phi2);
    const qc = q1 - q2;
    return { q1, q2, qc };
  }, [pfc]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Transmission Line */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-amber-400 font-mono text-lg mb-4 flex items-center gap-2"><Zap size={18}/> Transmission Line Modeler</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-3">
             <label className="block text-xs text-slate-400">Length (km)</label>
             <input type="number" value={lineParams.len} onChange={e => setLineParams(p=>({...p, len: +e.target.value}))} className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-1 text-sm"/>
             <label className="block text-xs text-slate-400">Resistance (Ω/km)</label>
             <input type="number" step="0.01" value={lineParams.r} onChange={e => setLineParams(p=>({...p, r: +e.target.value}))} className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-1 text-sm"/>
          </div>
          <div className="space-y-3">
             <label className="block text-xs text-slate-400">Inductance (Ω/km)</label>
             <input type="number" step="0.01" value={lineParams.x} onChange={e => setLineParams(p=>({...p, x: +e.target.value}))} className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-1 text-sm"/>
             <label className="block text-xs text-slate-400">Voltage (kV)</label>
             <input type="number" value={lineParams.v} onChange={e => setLineParams(p=>({...p, v: +e.target.value}))} className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-1 text-sm"/>
          </div>
          <div className="bg-slate-950 rounded-lg p-4 border border-slate-800 font-mono text-sm">
            <div className="text-slate-500 mb-2">ABCD Parameters</div>
            <div className="flex justify-between border-b border-slate-800 py-1"><span>|A|</span> <span className="text-cyan-400">{lineResult.A}</span></div>
            <div className="flex justify-between border-b border-slate-800 py-1"><span>|Z| total</span> <span className="text-cyan-400">{lineResult.Z} Ω</span></div>
            <div className="flex justify-between py-1"><span>Volt Reg</span> <span className={Number(lineResult.reg) > 5 ? "text-red-400" : "text-green-400"}>{lineResult.reg}%</span></div>
          </div>
        </div>
      </div>

      {/* Power Factor Correction */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-emerald-400 font-mono text-lg mb-4 flex items-center gap-2"><Triangle size={18}/> Power Factor Correction</h3>
        <div className="flex flex-col md:flex-row gap-8 items-center">
          <div className="w-full md:w-1/3 space-y-3">
            <div className="flex justify-between text-sm"><span>Load (kW)</span> <input type="number" value={pfc.p} onChange={e=>setPfc(x=>({...x, p: +e.target.value}))} className="w-20 bg-slate-800 rounded px-2 text-right"/></div>
            <div className="flex justify-between text-sm"><span>Current PF</span> <input type="number" step="0.01" max="1" value={pfc.pfOld} onChange={e=>setPfc(x=>({...x, pfOld: +e.target.value}))} className="w-20 bg-slate-800 rounded px-2 text-right"/></div>
            <div className="flex justify-between text-sm"><span>Target PF</span> <input type="number" step="0.01" max="1" value={pfc.pfNew} onChange={e=>setPfc(x=>({...x, pfNew: +e.target.value}))} className="w-20 bg-slate-800 rounded px-2 text-right"/></div>
            <div className="mt-4 p-3 bg-emerald-900/20 border border-emerald-800 rounded text-center">
              <div className="text-xs text-emerald-500">REQUIRED CAPACITOR</div>
              <div className="text-xl font-bold text-emerald-400">{pfcResult.qc.toFixed(2)} kVAR</div>
            </div>
          </div>
          {/* Visual Power Triangle */}
          <div className="flex-1 h-64 w-full bg-slate-950 rounded border border-slate-800 relative overflow-hidden flex items-end p-4">
             <svg width="100%" height="100%" viewBox="0 0 300 200" preserveAspectRatio="none">
               {/* Old Triangle */}
               <path d={`M20,180 L280,180 L280,${180 - (pfcResult.q1/pfcResult.q1 * 150)} Z`} fill="rgba(239, 68, 68, 0.2)" stroke="#ef4444" strokeWidth="2" strokeDasharray="5,5"/>
               <text x="285" y={180 - (pfcResult.q1/pfcResult.q1 * 150)} fill="#ef4444" fontSize="10">S_old</text>
               
               {/* New Triangle */}
               <path d={`M20,180 L280,180 L280,${180 - (pfcResult.q2/pfcResult.q1 * 150)} Z`} fill="rgba(16, 185, 129, 0.3)" stroke="#10b981" strokeWidth="2"/>
               <text x="285" y={180 - (pfcResult.q2/pfcResult.q1 * 150)} fill="#10b981" fontSize="10">S_new</text>
               
               {/* Capacitor Vector */}
               <line x1="280" y1={180 - (pfcResult.q1/pfcResult.q1 * 150)} x2="280" y2={180 - (pfcResult.q2/pfcResult.q1 * 150)} stroke="#06b6d4" strokeWidth="3" markerEnd="url(#arrow-cap)"/>
               <text x="290" y="100" fill="#06b6d4" fontSize="12" style={{writingMode: 'vertical-rl'}}>Q_cap</text>
             </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * KNOWLEDGE CORE: Cable Sizing & TCC
 */
const KnowledgeCore = () => {
  const [cableInput, setCableInput] = useState({ current: 100, type: 'XLPE' });
  const [tccMult, setTccMult] = useState(1);

  // Mock Database
  const getCableSize = (amps: number) => {
    if (amps < 20) return "2.5 mm²";
    if (amps < 35) return "4 mm²";
    if (amps < 50) return "6 mm²";
    if (amps < 70) return "10 mm²";
    if (amps < 100) return "16 mm²";
    if (amps < 150) return "35 mm²";
    if (amps < 200) return "50 mm²";
    if (amps < 300) return "95 mm²";
    return "Consult Manual";
  };

  // TCC Curve Gen (Inverse Time)
  // t = TMS * K / ((I/Is)^alpha - 1)
  const tccData = useMemo(() => {
    const data = [];
    for (let i = 1.1; i <= 20; i += 0.5) {
      const t = (tccMult * 0.14) / (Math.pow(i, 0.02) - 1); // IEC Standard Inverse
      if (t < 100) data.push({ current: i, time: t });
    }
    return data;
  }, [tccMult]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Smart Cable Sizer */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-purple-400 font-mono text-lg mb-4 flex items-center gap-2"><BookOpen size={18}/> NEC/IEC Smart Cable</h3>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-slate-400">Design Current (Amps)</label>
            <input 
              type="number" 
              value={cableInput.current} 
              onChange={e => setCableInput(p => ({...p, current: +e.target.value}))}
              className="w-full mt-1 bg-slate-800 border border-slate-600 rounded p-2 text-lg font-mono"
            />
          </div>
          <div className="flex gap-4">
            <button onClick={() => setCableInput(p => ({...p, type: 'PVC'}))} className={`flex-1 py-2 rounded border ${cableInput.type === 'PVC' ? 'bg-purple-900/30 border-purple-500 text-purple-300' : 'border-slate-700 text-slate-500'}`}>PVC</button>
            <button onClick={() => setCableInput(p => ({...p, type: 'XLPE'}))} className={`flex-1 py-2 rounded border ${cableInput.type === 'XLPE' ? 'bg-purple-900/30 border-purple-500 text-purple-300' : 'border-slate-700 text-slate-500'}`}>XLPE</button>
          </div>
          <div className="mt-6 p-6 bg-slate-950 border-2 border-dashed border-slate-800 rounded text-center">
            <div className="text-slate-500 text-sm uppercase tracking-widest mb-2">Recommended Size</div>
            <div className="text-3xl font-bold text-white">{getCableSize(cableInput.current)}</div>
            <div className="text-xs text-slate-600 mt-2">Based on simplified lookup tables. Verify with standards.</div>
          </div>
        </div>
      </div>

      {/* Protection Coordination */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-pink-400 font-mono text-lg mb-4 flex items-center gap-2"><AlertTriangle size={18}/> Protection Relay (TCC)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={tccData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="current" type="number" domain={['dataMin', 'dataMax']} label={{ value: 'I / Is', position: 'insideBottomRight', fill: '#94a3b8' }} />
              <YAxis type="number" domain={[0, 10]} label={{ value: 'Time (s)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} />
              <Line type="monotone" dataKey="time" stroke="#e879f9" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <span className="text-sm text-slate-400">Time Dial (TMS): {tccMult}</span>
          <input type="range" min="0.1" max="2" step="0.1" value={tccMult} onChange={e=>setTccMult(+e.target.value)} className="flex-1 accent-pink-500 h-1 bg-slate-700 rounded"/>
        </div>
      </div>
    </div>
  );
};

/**
 * PRODUCTIVITY REACTOR: Exam & Units
 */
const ProductivityReactor = () => {
  const [score, setScore] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  
  const questions = [
    { q: "What is the phase angle displacement in a balanced 3-phase system?", a: "120°", opts: ["90°", "120°", "180°"] },
    { q: "Which component blocks DC but passes AC?", a: "Capacitor", opts: ["Inductor", "Resistor", "Capacitor"] },
    { q: "In a Delta connection, Line Voltage is equal to...?", a: "Phase Voltage", opts: ["Phase Voltage", "√3 * Phase Voltage", "3 * Phase Voltage"] },
  ];

  const handleAns = (ans: string) => {
    if (ans === questions[qIdx].a) setScore(s => s + 1);
    if (qIdx < questions.length - 1) setQIdx(q => q + 1);
    else alert(`Exam Complete! Score: ${score + (ans === questions[qIdx].a ? 1 : 0)}/${questions.length}`);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10"><Cpu size={100}/></div>
        <h3 className="text-orange-400 font-mono text-lg mb-4">Unit Converter</h3>
        <div className="space-y-2 text-sm">
            <div className="flex justify-between bg-slate-800 p-3 rounded"><span>1 HP</span> <span className="text-orange-400 font-mono">0.746 kW</span></div>
            <div className="flex justify-between bg-slate-800 p-3 rounded"><span>1 Tesla</span> <span className="text-orange-400 font-mono">10,000 Gauss</span></div>
            <div className="flex justify-between bg-slate-800 p-3 rounded"><span>1 kWh</span> <span className="text-orange-400 font-mono">3.6 MJ</span></div>
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-red-400 font-mono text-lg mb-4 flex justify-between">
          <span>Exam Mode</span>
          <span className="text-xs bg-red-900/50 px-2 py-1 rounded">Q {qIdx + 1}/{questions.length}</span>
        </h3>
        <p className="mb-6 text-lg">{questions[qIdx].q}</p>
        <div className="space-y-2">
          {questions[qIdx].opts.map(opt => (
            <button key={opt} onClick={() => handleAns(opt)} className="w-full text-left p-3 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-red-400 transition-colors">
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT ---

const VoltMaster: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleId>('GRID_ANALYST');

  const renderModule = () => {
    switch (activeModule) {
      case 'GRID_ANALYST': return <GridAnalyst />;
      case 'POWER_PLANT': return <PowerPlant />;
      case 'KNOWLEDGE_CORE': return <KnowledgeCore />;
      case 'PRODUCTIVITY': return <ProductivityReactor />;
      default: return <GridAnalyst />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 overflow-hidden">
      {/* Dashboard Header */}
      <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur flex justify-between items-center">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 font-mono tracking-tighter">
          VOLTMASTER<span className="text-slate-600">9000</span>
        </h2>
        <div className="flex gap-2">
          <button className="p-2 hover:bg-slate-800 rounded text-slate-400"><Save size={18}/></button>
          <button className="p-2 hover:bg-slate-800 rounded text-slate-400"><RefreshCw size={18}/></button>
        </div>
      </div>

      {/* Module Navigation Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-slate-800 border-b border-slate-800">
        {[
          { id: 'GRID_ANALYST', icon: Activity, label: 'Grid Analyst', color: 'text-cyan-400' },
          { id: 'POWER_PLANT', icon: Zap, label: 'Power Plant', color: 'text-amber-400' },
          { id: 'KNOWLEDGE_CORE', icon: BookOpen, label: 'Knowledge Core', color: 'text-purple-400' },
          { id: 'PRODUCTIVITY', icon: Calculator, label: 'Reactor', color: 'text-red-400' },
        ].map((mod) => (
          <button
            key={mod.id}
            onClick={() => setActiveModule(mod.id as ModuleId)}
            className={`p-4 flex flex-col items-center gap-2 transition-all ${
              activeModule === mod.id 
                ? 'bg-slate-900/50 shadow-[inset_0_-2px_0_0_rgba(6,182,212,0.5)]' 
                : 'bg-slate-900 hover:bg-slate-800'
            }`}
          >
            <mod.icon className={`${activeModule === mod.id ? mod.color : 'text-slate-500'}`} size={24} />
            <span className={`text-xs font-bold uppercase tracking-wider ${activeModule === mod.id ? 'text-slate-200' : 'text-slate-500'}`}>
              {mod.label}
            </span>
          </button>
        ))}
      </div>

      {/* Module Viewport */}
      <div className="flex-1 overflow-y-auto p-6 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
        <div className="max-w-6xl mx-auto">
          {renderModule()}
        </div>
        <div className="mt-12 text-center text-xs text-slate-600 font-mono">
          SYSTEM STATUS: OPTIMAL | V3.0.1 | REACT POWER ENGINE
        </div>
      </div>
    </div>
  );
};

export default VoltMaster;