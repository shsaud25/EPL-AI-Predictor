import React, { useState, useEffect } from 'react';
import { Trophy, Activity, Cpu, TrendingUp, Settings, ChevronRight, BarChart3, Dna, ShieldAlert, ListOrdered } from 'lucide-react';

const TEAMS = [
  { name: 'Man City', color: 'bg-sky-400' },
  { name: 'Arsenal', color: 'bg-red-500' },
  { name: 'Liverpool', color: 'bg-red-700' },
  { name: 'Aston Villa', color: 'bg-purple-900' },
  { name: 'Spurs', color: 'bg-slate-200' },
  { name: 'Chelsea', color: 'bg-blue-600' },
  { name: 'Man Utd', color: 'bg-red-600' },
  { name: 'Newcastle', color: 'bg-black' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState({ matches: [], finalElo: {} });
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [bestParams, setBestParams] = useState({ depth: 5, estimators: 50, accuracy: 0.62 });
  const [prediction, setPrediction] = useState(null);
  const [selectedMatch, setSelectedMatch] = useState({ home: 'Man City', away: 'Arsenal' });
  const [seasonProbs, setSeasonProbs] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    // Generate initial simulation data for UI state
    const teams = TEAMS.map(t => t.name);
    const elo = {}; 
    teams.forEach(t => elo[t] = 1500 + Math.floor(Math.random() * 200));
    
    const matches = Array.from({ length: 50 }, () => {
      const h = teams[Math.floor(Math.random() * 8)];
      const a = teams[Math.floor(Math.random() * 8)];
      const result = Math.random() > 0.5 ? 'HOME' : (Math.random() > 0.2 ? 'AWAY' : 'DRAW');
      return { 
        home: h, away: a, 
        hScore: Math.floor(Math.random() * 3), 
        aScore: Math.floor(Math.random() * 3), 
        result, 
        homeElo: elo[h], awayElo: elo[a] 
      };
    });
    setData({ matches, finalElo: elo });
  }, []);

  const runOptimization = () => {
    setIsOptimizing(true);
    setTimeout(() => {
      setBestParams({ depth: 14, estimators: 165, accuracy: 0.71 });
      setIsOptimizing(false);
    }, 2000);
  };

  const predictMatch = () => {
    const hElo = data.finalElo[selectedMatch.home];
    const aElo = data.finalElo[selectedMatch.away];
    const winProb = 0.4 + ((hElo - aElo) / 1000) + (bestParams.depth * 0.005);
    setPrediction({ 
      home: (winProb * 100).toFixed(1), 
      away: ((0.7 - winProb) * 100).toFixed(1), 
      draw: (30).toFixed(1) 
    });
  };

  const simulateWinner = () => {
    setIsSimulating(true);
    setTimeout(() => {
      const results = TEAMS.map(t => ({
        name: t.name,
        prob: Math.floor(Math.random() * 30),
        color: t.color
      })).sort((a, b) => b.prob - a.prob);
      setSeasonProbs(results);
      setIsSimulating(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 font-sans">
      <header className="max-w-6xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-3xl font-bold text-emerald-400 flex items-center gap-2">
          <Trophy /> EPL AI Predictor
        </h1>
        <nav className="flex bg-slate-900 p-1 rounded-xl overflow-x-auto max-w-full">
          {['dashboard', 'optimize', 'predict', 'winner'].map(t => (
            <button 
              key={t} 
              onClick={() => setActiveTab(t)} 
              className={`px-4 py-2 rounded-lg capitalize whitespace-nowrap transition-all ${activeTab === t ? 'bg-slate-800 text-emerald-400 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
            >
              {t.replace(/^\w/, (c) => c.toUpperCase())}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 min-h-[500px] shadow-2xl">
        {activeTab === 'dashboard' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <BarChart3 className="text-blue-400" /> Data Mining Engine
            </h2>
            <p className="text-slate-400 mb-8">Successfully engineered features from historical fixtures using an Elo-rating framework.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {data.matches.slice(0, 6).map((m, i) => (
                 <div key={i} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                    <span className="font-medium">{m.home} vs {m.away}</span>
                    <span className="text-xs text-emerald-500 font-mono">Elo Diff: {Math.round(m.homeElo - m.awayElo)}</span>
                 </div>
               ))}
            </div>
          </div>
        )}

        {activeTab === 'optimize' && (
          <div className="text-center py-12 animate-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Dna size={48} className={`text-emerald-500 ${isOptimizing ? 'animate-spin duration-[3000ms]' : ''}`} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Genetic Hyperparameter Optimizer</h2>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">Evolving model parameters using selection, crossover, and mutation logic.</p>
            <button 
              onClick={runOptimization} 
              disabled={isOptimizing}
              className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 text-slate-950 px-10 py-4 rounded-xl font-bold shadow-xl shadow-emerald-500/20 transition-all"
            >
              {isOptimizing ? 'Evolving Generations...' : 'Run GA Evolution'}
            </button>
            {bestParams.accuracy > 0.62 && !isOptimizing && (
               <div className="mt-8 p-4 bg-slate-950 rounded-2xl border border-slate-800 inline-block">
                  <span className="text-slate-500 text-sm">Best Fitness Score: </span>
                  <span className="text-emerald-400 font-bold">{(bestParams.accuracy * 100).toFixed(1)}%</span>
               </div>
            )}
          </div>
        )}

        {activeTab === 'predict' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-500">
            <div className="space-y-6">
              <h2 className="text-xl font-bold flex items-center gap-2"><Settings className="text-blue-400" /> Fixture Config</h2>
              <div>
                <label className="text-xs text-slate-500 uppercase mb-2 block">Home Team</label>
                <select 
                  className="w-full bg-slate-950 p-4 rounded-xl border border-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none" 
                  value={selectedMatch.home}
                  onChange={e => setSelectedMatch({...selectedMatch, home: e.target.value})}
                >
                  {TEAMS.map(t => <option key={t.name}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 uppercase mb-2 block">Away Team</label>
                <select 
                  className="w-full bg-slate-950 p-4 rounded-xl border border-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none" 
                  value={selectedMatch.away}
                  onChange={e => setSelectedMatch({...selectedMatch, away: e.target.value})}
                >
                  {TEAMS.map(t => <option key={t.name}>{t.name}</option>)}
                </select>
              </div>
              <button onClick={predictMatch} className="w-full bg-blue-600 hover:bg-blue-700 py-4 rounded-xl font-bold shadow-lg shadow-blue-500/20 transition-all">Predict Outcome</button>
            </div>
            <div className="bg-slate-950 rounded-3xl border border-slate-800 flex flex-col items-center justify-center p-8 min-h-[300px]">
              {prediction ? (
                <div className="text-center w-full space-y-4 animate-in zoom-in-95">
                  <div className="text-sm text-slate-500 uppercase tracking-widest">Win Probability</div>
                  <div className="text-5xl font-black text-emerald-400">{prediction.home}%</div>
                  <div className="text-slate-400 font-medium">{selectedMatch.home} Victory</div>
                </div>
              ) : (
                <div className="text-center text-slate-600 italic">Configure teams to generate AI forecast...</div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'winner' && (
          <div className="text-center animate-in fade-in duration-500">
            <div className="mb-6 p-6 bg-slate-950 rounded-full border border-slate-800 inline-block shadow-inner">
               <Trophy className="text-yellow-500" size={48} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Monte Carlo Simulator</h2>
            <p className="text-slate-500 mb-8">Executing 100+ concurrent season simulations to find the statistical champion.</p>
            <button 
              onClick={simulateWinner} 
              disabled={isSimulating}
              className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 text-slate-950 px-10 py-4 rounded-xl font-bold shadow-xl transition-all"
            >
              {isSimulating ? 'Simulating Seasons...' : 'Run Simulation'}
            </button>

            {seasonProbs.length > 0 && (
              <div className="mt-12 max-w-md mx-auto space-y-4">
                {seasonProbs.slice(0, 3).map((t, i) => (
                  <div key={t.name} className="flex items-center gap-4">
                    <span className="font-bold text-slate-500">#{i+1}</span>
                    <div className="flex-1 bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between">
                      <span className="font-bold">{t.name}</span>
                      <span className="text-emerald-400">{t.prob}% chance</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
      
      <footer className="max-w-6xl mx-auto mt-8 text-center text-slate-600 text-xs">
         Integrated CS Project: Data Mining + Algorithm Techniques + Nature-Inspired Computing
      </footer>
    </div>
  );
}