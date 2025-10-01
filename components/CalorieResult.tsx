import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { CalorieInfo } from '../types';

interface CalorieResultProps {
  data: CalorieInfo;
}

const MacroItem: React.FC<{ label: string; grams: number; calories: number; color: string }> = ({ label, grams, calories, color }) => (
    <div className="flex justify-between items-center py-3 border-b border-slate-200 last:border-b-0">
        <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${color}`}></div>
            <span className="font-semibold text-slate-700">{label}</span>
        </div>
        <div className="text-right">
            <p className="font-bold text-slate-800">{grams.toFixed(1)}g</p>
            <p className="text-sm text-slate-500">{calories.toFixed(0)} kcal</p>
        </div>
    </div>
);


const CalorieResult: React.FC<CalorieResultProps> = ({ data }) => {
  const { foodName, totalCalories, macros } = data;
  
  const chartData = [
    { name: 'Proteína', value: macros.protein.grams },
    { name: 'Carbohidratos', value: macros.carbohydrates.grams },
    { name: 'Grasa', value: macros.fat.grams },
  ];

  const COLORS = ['#38bdf8', '#fbbf24', '#f87171']; // sky-400, amber-400, red-400

  return (
    <div className="w-full bg-white p-6 rounded-lg shadow-sm animate-fade-in">
        <h2 className="text-2xl font-bold text-center text-slate-800 capitalize mb-2">{foodName}</h2>
        <div className="text-center mb-6">
            <p className="text-5xl font-extrabold text-primary-dark">{totalCalories.toFixed(0)}</p>
            <p className="text-slate-500 font-medium">Calorías Estimadas</p>
        </div>
        
        <div className="w-full h-52 mb-4">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `${value.toFixed(1)}g`} />
                    <Legend iconType="circle" />
                </PieChart>
            </ResponsiveContainer>
        </div>

        <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-700 mt-6 mb-2 border-b pb-2">Macronutrientes</h3>
            <MacroItem label="Proteína" grams={macros.protein.grams} calories={macros.protein.calories} color="bg-sky-400"/>
            <MacroItem label="Carbohidratos" grams={macros.carbohydrates.grams} calories={macros.carbohydrates.calories} color="bg-amber-400"/>
            <MacroItem label="Grasa" grams={macros.fat.grams} calories={macros.fat.calories} color="bg-red-400"/>
        </div>
        
        <p className="text-xs text-center text-slate-400 mt-6">
            *Los valores son estimaciones y pueden no ser 100% precisos.
        </p>
    </div>
  );
};

export default CalorieResult;