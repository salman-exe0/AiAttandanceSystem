import React from 'react';

const StatCard = ({ title, value, icon, color }) => {
  const colorMap = {
    blue: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.2)]',
    green: 'border-green-500/30 text-green-400 bg-green-500/10 shadow-[0_0_15px_rgba(34,197,94,0.2)]',
    orange: 'border-orange-500/30 text-orange-400 bg-orange-500/10 shadow-[0_0_15px_rgba(249,115,22,0.2)]',
    red: 'border-red-500/30 text-red-400 bg-red-500/10 shadow-[0_0_15px_rgba(239,68,68,0.2)]',
    indigo: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
  };

  const iconColorMap = {
    blue: 'text-cyan-400',
    green: 'text-green-400',
    orange: 'text-orange-400',
    red: 'text-red-400',
    indigo: 'text-indigo-400'
  };

  const themeClass = colorMap[color] || colorMap.blue;
  const iconColorClass = iconColorMap[color] || iconColorMap.blue;

  // Clone icon to apply correct color
  const StyledIcon = React.cloneElement(icon, { className: `${iconColorClass} ${icon.props.className || ''}` });

  return (
    <div className={`p-6 rounded-2xl bg-[#161b22]/70 backdrop-blur-xl border border-gray-700 shadow-[0_0_20px_rgba(0,0,0,0.5)] flex items-center justify-between transition-transform duration-300 hover:scale-105 hover:border-gray-500 cursor-default clickable`}>
      <div>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{title}</p>
        <h3 className="text-3xl font-extrabold text-white">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl border ${themeClass}`}>
        {StyledIcon}
      </div>
    </div>
  );
};

export default StatCard;
