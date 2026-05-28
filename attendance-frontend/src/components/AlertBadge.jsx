import React from 'react';
import { AlertTriangle } from 'lucide-react';

const AlertBadge = ({ text }) => {
  return (
    <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning-orange/10 text-warning-orange border border-warning-orange/20">
      <AlertTriangle size={12} className="mr-1.5" />
      {text}
    </div>
  );
};

export default AlertBadge;
