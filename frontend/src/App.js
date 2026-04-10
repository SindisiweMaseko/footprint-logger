import React, { useEffect, useState } from 'react';
import LogActivity from './components/LogActivity';
import Dashboard from './components/Dashboard';

export default function App() {
  const [leaves, setLeaves] = useState([]);
  const [emissions, setEmissions] = useState(0);
  const [previewSavings, setPreviewSavings] = useState(0);
  const [isEcoMode, setIsEcoMode] = useState(false); // Defaults to bright mode!

  // Listen for real-time data from the Dashboard and Calculator
  useEffect(() => {
    const handleEmissions = (e) => setEmissions(e.detail);
    const handlePreview = (e) => setPreviewSavings(e.detail);

    window.addEventListener('emissionsUpdated', handleEmissions);
    window.addEventListener('calculatorPreview', handlePreview);

    return () => {
      window.removeEventListener('emissionsUpdated', handleEmissions);
      window.removeEventListener('calculatorPreview', handlePreview);
    };
  }, []);

  // Generate falling leaves
  useEffect(() => {
    const leafArray = Array.from({ length: 15 }).map((_, i) => ({
      id: i, left: `${Math.random() * 100}vw`, animationDuration: `${Math.random() * 10 + 10}s`,
      animationDelay: `${Math.random() * 5}s`, size: `${Math.random() * 1.5 + 1}rem`
    }));
    setLeaves(leafArray);
  }, []);

  // 🌿 VISUAL LOGIC: Calculate Forest Health
  // The higher the net emissions, the more gray the forest becomes. 
  const netEmissions = Math.max(0, emissions - previewSavings);
  const damagePct = Math.min(100, (netEmissions / 50) * 100); // 50kg makes it fully gray

  return (
    <div style={{ minHeight: '100vh', padding: '60px 20px', fontFamily: "'Nunito', 'Segoe UI', sans-serif", position: 'relative' }}>
      
      {/* 🎬 DYNAMIC BACKGROUND LAYER */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: -1,
        backgroundImage: 'url("https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2000&auto=format&fit=crop")',
        backgroundSize: 'cover', backgroundPosition: 'center',
        // The Eco-Mode filter and the Real-Time Health filter!
        filter: `grayscale(${damagePct}%) ${isEcoMode ? 'brightness(0.3) sepia(0.5)' : 'brightness(1)'}`,
        transition: 'filter 0.5s ease-out'
      }} />

      {/* 🍃 FALLING LEAVES */}
      <style>
        {`@keyframes falling { 0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; } 10% { opacity: 0.9; } 90% { opacity: 0.9; } 100% { transform: translateY(110vh) rotate(360deg); opacity: 0; } }`}
      </style>
      {leaves.map((leaf) => (
        <div key={leaf.id} style={{
          position: 'fixed', top: '-10vh', left: leaf.left, fontSize: leaf.size,
          animation: `falling ${leaf.animationDuration} linear ${leaf.animationDelay} infinite`,
          zIndex: 0, pointerEvents: 'none', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
        }}>🍃</div>
      ))}

      {/* 🌙 ECO-MODE TOGGLE */}
      <button 
        onClick={() => setIsEcoMode(!isEcoMode)}
        style={{
          position: 'absolute', top: '15px', right: '20px', zIndex: 10, padding: '10px 20px', 
          backgroundColor: isEcoMode ? '#ffffff' : '#2e7d32', color: isEcoMode ? '#2e7d32' : '#ffffff', 
          border: 'none', borderRadius: '25px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
        }}
      >
        {isEcoMode ? '☀️ Turn Off Eco-Mode' : '🌙 Enable Eco-Mode'}
      </button>

      {/* 🧊 MAIN GLASS CONTAINER */}
      <div style={{ 
        maxWidth: '850px', margin: 'auto', 
        backgroundColor: isEcoMode ? 'rgba(20, 30, 20, 0.75)' : 'rgba(255, 255, 255, 0.85)', 
        backdropFilter: 'blur(15px)', WebkitBackdropFilter: 'blur(15px)', 
        padding: '40px', borderRadius: '30px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
        border: '2px solid rgba(255,255,255,0.4)', position: 'relative', zIndex: 1,
        transition: 'background-color 0.5s ease'
      }}>
        
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ color: isEcoMode ? '#a5d6a7' : '#2e7d32', fontSize: '3.2rem', margin: '0 0 5px 0', fontWeight: '900' }}>
            🌍 Footprint Logger 🌱
          </h1>
          <p style={{ color: isEcoMode ? '#e8f5e9' : '#555', fontSize: '1.2rem', margin: 0, fontWeight: 'bold' }}>
            {isEcoMode ? 'Eco-Mode Active: Saving energy.' : 'Track your habits. Save the planet! ✨'}
          </p>
        </div>

        <LogActivity />
        <Dashboard />
        
      </div>
    </div>
  );
}