import React from 'react';
import { Spell } from '../types';

interface SpellCardProps {
  spell: Spell;
}

const SpellCard: React.FC<SpellCardProps> = ({ spell }) => {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-yellow-500/20 rounded-lg p-6 flex flex-col justify-between shadow-lg hover:shadow-yellow-400/20 transition-all duration-300 h-full">
      <div>
        <h3 className="text-2xl font-bold text-yellow-300">{spell.name}</h3>
        <p className="text-slate-400 mt-1 text-sm italic">({spell.pronunciation})</p>
        <p className="text-slate-300 mt-3 font-light">{spell.description}</p>
      </div>
    </div>
  );
};

export default SpellCard;
