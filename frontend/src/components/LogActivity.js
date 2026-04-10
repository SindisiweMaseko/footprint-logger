import React, { useState } from 'react';

const CO2_VALUES = {
  car_travel: 0.2, meat_meal: 2.5, electricity: 0.5 
};

export default function LogActivity() {
  const [activity, setActivity] = useState('car_travel');
  const [quantity, setQuantity] = useState(1);

  const handleSave = async () => {
    const categoryMap = { car_travel: 'transport', meat_meal: 'food', electricity: 'energy' };
    const co2Total = CO2_VALUES[activity] * quantity;
    const newEntry = { userId: 'user123', category: categoryMap[activity], activityName: activity, co2Value: co2Total };

    const localLogs = JSON.parse(localStorage.getItem('logs') || '[]');
    localLogs.push(newEntry);
    localStorage.setItem('logs', JSON.stringify(localLogs));

    try {
      await fetch('http://localhost:5000/api/logs', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newEntry)
      });
      window.dispatchEvent(new Event('activityLogged')); // Auto-sync signal
    } catch (error) {
      console.error("Error saving", error);
    }
  };

  return (
    <div style={{ 
      padding: '25px', backgroundColor: '#f1f8e9', borderRadius: '20px', 
      marginBottom: '30px', border: '2px dashed #81c784', textAlign: 'center'
    }}>
      <h2 style={{ color: '#388e3c', marginTop: 0, fontSize: '1.6rem' }}>📝 Quick Log</h2>
      
      <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
        <select value={activity} onChange={(e) => setActivity(e.target.value)} 
          style={{ padding: '12px', fontSize: '16px', borderRadius: '12px', border: '1px solid #ccc', outline: 'none', cursor: 'pointer' }}>
          <option value="car_travel">🚗 Car Travel (km)</option>
          <option value="meat_meal">🥩 Meat Meal (servings)</option>
          <option value="electricity">⚡ Electricity (kWh)</option>
        </select>
        
        <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} 
          style={{ padding: '12px', fontSize: '16px', width: '80px', borderRadius: '12px', border: '1px solid #ccc', textAlign: 'center', outline: 'none' }} />
        
        <button onClick={handleSave} 
          style={{ 
            padding: '12px 25px', backgroundColor: '#4caf50', color: 'white', border: 'none', 
            borderRadius: '25px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer',
            boxShadow: '0 4px 6px rgba(76, 175, 80, 0.3)', transition: 'transform 0.1s'
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          ✨ Log Impact
        </button>
      </div>
    </div>
  );
}