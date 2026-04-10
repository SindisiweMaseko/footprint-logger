import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [totals, setTotals] = useState({});
  const [highestCategory, setHighestCategory] = useState('');
  const [runningTotal, setRunningTotal] = useState(0);
  
  // NEW: Interactive Calculator State
  const [calcActivity, setCalcActivity] = useState('car_travel');
  const [calcSlider, setCalcSlider] = useState(0);

  const CALC_VALUES = {
    car_travel: { label: 'Reduce Driving (km)', rate: 0.2, max: 100, unit: 'km' },
    meat_meal: { label: 'Skip Meat (meals)', rate: 2.5, max: 21, unit: 'meals' },
    electricity: { label: 'Save Power (kWh)', rate: 0.5, max: 100, unit: 'kWh' }
  };

  const fetchInsights = () => {
    fetch('http://localhost:5000/api/insights/user123')
      .then(res => res.json())
      .then(data => {
        if (data.totals) {
          setTotals(data.totals);
          const total = Object.values(data.totals).reduce((sum, val) => sum + val, 0);
          setRunningTotal(total);
          
          // 📣 Broadcast the total to App.js to set the background health
          window.dispatchEvent(new CustomEvent('emissionsUpdated', { detail: total }));

          if (Object.keys(data.totals).length > 0) {
            const highest = Object.keys(data.totals).reduce((a, b) => data.totals[a] > data.totals[b] ? a : b);
            setHighestCategory(highest);
          }
        }
      })
      .catch(err => console.error("Could not fetch insights", err));
  };

  useEffect(() => {
    fetchInsights();
    window.addEventListener('activityLogged', fetchInsights);
    return () => window.removeEventListener('activityLogged', fetchInsights);
  }, []);

  // 🧮 REAL-TIME MATH: Calculate savings and broadcast to the background
  const potentialSavings = calcSlider * CALC_VALUES[calcActivity].rate;
  
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('calculatorPreview', { detail: potentialSavings }));
  }, [potentialSavings]);

  const chartData = Object.keys(totals).map(key => ({ name: key.toUpperCase(), value: totals[key] }));
  const COLORS = ['#4caf50', '#03a9f4', '#ffb300'];

  // 🌱 DYNAMIC GROWTH: 1 tree planted per 2kg saved
  const treesEarned = Math.floor(potentialSavings / 2);
  const treeEmojis = Array(Math.min(15, treesEarned)).fill('🌳').join('');

  return (
    <div style={{ padding: '30px', backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
      
      {/* Metrics Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid rgba(0,0,0,0.1)', paddingBottom: '15px' }}>
        <h2 style={{ color: '#333', margin: 0 }}>📊 Impact Overview</h2>
        <h3 style={{ margin: 0, color: '#555', fontWeight: 'normal' }}>
          Total: <span style={{ color: '#e53935', fontWeight: 'bold', fontSize: '1.6rem' }}>{runningTotal.toFixed(2)} kg</span>
        </h3>
      </div>
      
      {/* Visual Summary */}
      {chartData.length > 0 && (
        <div style={{ height: '250px', width: '100%', marginTop: '20px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* NEW: Interactive "What-If" Calculator */}
      <div style={{ marginTop: '25px', padding: '25px', backgroundColor: '#fff', borderRadius: '15px', border: '2px solid #4caf50', boxShadow: '0 8px 20px rgba(76, 175, 80, 0.15)' }}>
        <h4 style={{ margin: '0 0 5px 0', color: '#2e7d32', fontSize: '1.3rem' }}>🧮 Interactive "What-If" Calculator</h4>
        <p style={{ margin: '0 0 20px 0', color: '#666', fontSize: '0.95rem' }}>See how small changes heal the forest in real-time!</p>
        
        <select 
          value={calcActivity}
          onChange={(e) => { setCalcActivity(e.target.value); setCalcSlider(0); }}
          style={{ width: '100%', padding: '12px', backgroundColor: '#f1f8e9', border: '1px solid #a5d6a7', borderRadius: '8px', outline: 'none', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold', color: '#2e7d32' }}
        >
          {Object.keys(CALC_VALUES).map(key => (
            <option key={key} value={key}>{CALC_VALUES[key].label}</option>
          ))}
        </select>

        <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <input 
            type="range" 
            min="0" 
            max={CALC_VALUES[calcActivity].max} 
            value={calcSlider}
            onChange={(e) => setCalcSlider(Number(e.target.value))}
            style={{ flex: 1, cursor: 'pointer', accentColor: '#4caf50' }}
          />
          <span style={{ fontWeight: 'bold', width: '80px', color: '#333' }}>
            {calcSlider} {CALC_VALUES[calcActivity].unit}
          </span>
        </div>

        <div style={{ marginTop: '20px', textAlign: 'center', padding: '15px', backgroundColor: '#f9fbe7', borderRadius: '12px' }}>
          <h3 style={{ margin: 0, color: '#333' }}>
            Potential Savings: <span style={{ fontSize: '1.8rem', color: '#4caf50' }}>{potentialSavings.toFixed(1)} kg CO2</span>
          </h3>
          {/* Dynamic Growth / Goal display */}
          <div style={{ minHeight: '30px', marginTop: '10px', fontSize: '1.5rem', transition: 'all 0.3s' }}>
            {treeEmojis || <span style={{ fontSize: '1rem', color: '#aaa' }}>Move the slider to plant trees!</span>}
          </div>
        </div>
      </div>

    </div>
  );
}