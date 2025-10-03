import React, { useEffect, useState } from "react";
import {
  FiCpu,
  FiHardDrive,
  FiActivity,
  FiDatabase,
  FiBox,
  FiPercent,
  FiClock,
} from "react-icons/fi";

const iconMap = {
  cpu: <FiCpu className="text-blue-500 w-5 h-5" />,
  memory: <FiDatabase className="text-green-500 w-5 h-5" />,
  disk: <FiHardDrive className="text-purple-500 w-5 h-5" />,
  usage: <FiActivity className="text-red-500 w-5 h-5" />,
  percent: <FiPercent className="text-yellow-500 w-5 h-5" />,
  time: <FiClock className="text-gray-500 w-5 h-5" />,
  default: <FiBox className="text-gray-400 w-5 h-5" />,
};

const SystemMetrics = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const flattenMetrics = (data) => {
    const flat = {};
    Object.entries(data).forEach(([key, value]) => {
      if (typeof value === "object" && value !== null) {
        Object.entries(value).forEach(([subKey, subValue]) => {
          flat[subKey] = subValue;
        });
      } else {
        flat[key] = value;
      }
    });
    return flat;
  };

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await fetch(
          `${process.env.REACT_APP_API_URL}/analytics/system`
        );
        if (!response.ok) throw new Error("Failed to fetch system metrics");
        const data = await response.json();
        setMetrics(flattenMetrics(data));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) return <p className="p-6 text-gray-600">Loading metrics...</p>;
  if (error) return <p className="p-6 text-red-500">Error: {error}</p>;
  if (!metrics) return null;

  const metricsArray = Object.entries(metrics).map(([key, value]) => {
    const formattedKey = key
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const formattedValue =
      typeof value === "number"
        ? key.includes("percent")
          ? `${value}%`
          : key.includes("gb")
          ? `${value} GB`
          : key.includes("mhz")
          ? `${value} MHz`
          : value
        : String(value);

    const iconKey =
      Object.keys(iconMap).find((i) => key.toLowerCase().includes(i)) ||
      "default";

    return { metric: formattedKey, value: formattedValue, icon: iconMap[iconKey] };
  });

  return (
    <div className="p-4 sm:p-6 bg-gray-100 min-h-screen">
      <div className="bg-white shadow-lg rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <FiActivity className="text-blue-600" /> System Metrics
        </h2>

        {/* Desktop Table */}
        <div className="overflow-x-auto hidden sm:block">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-700 text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left font-semibold border-b">Metric</th>
                <th className="px-4 py-3 text-left font-semibold border-b">Value</th>
              </tr>
            </thead>
            <tbody>
              {metricsArray.map((item, index) => (
                <tr
                  key={index}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3 text-gray-800 border-b flex items-center gap-3">
                    {item.icon}
                    <span className="font-medium">{item.metric}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-700 border-b font-semibold">
                    {item.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Grid */}
        <div className="grid grid-cols-1 gap-4 sm:hidden mt-6">
          {metricsArray.map((item, index) => (
            <div
              key={index}
              className="bg-gray-50 p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition"
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <p className="text-sm font-medium text-gray-600">{item.metric}</p>
              </div>
              <p className="text-base font-semibold text-gray-900">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SystemMetrics;
