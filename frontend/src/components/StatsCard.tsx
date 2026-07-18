import React from "react";

interface Props {
  label: string;
  value: number | string;
  accent?: string;
}

const StatsCard: React.FC<Props> = ({ label, value, accent = "border-primary-500" }) => (
  <div className={`rounded-xl border-l-4 ${accent} bg-white p-5 shadow-sm`}>
    <p className="text-sm font-medium text-gray-500">{label}</p>
    <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
  </div>
);

export default StatsCard;
