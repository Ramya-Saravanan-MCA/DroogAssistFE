import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiClock, FiMessageCircle, FiChevronDown, FiChevronRight } from "react-icons/fi";

const BufferMetrics = ({ sessionId }) => {
  const [latestTurn, setLatestTurn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState({
    session: true,
    timestamp: false,
    query: false,
    answer: false,
  });

  useEffect(() => {
    if (!sessionId) return;

    const fetchSessionHistory = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${process.env.REACT_APP_API_URL}/sessions/history/${sessionId}`);
        if (!res.ok) throw new Error(`Failed to fetch session history (${res.status})`);
        const data = await res.json();
        const lastTurn =
          Array.isArray(data?.buffer) && data.buffer.length > 0
            ? data.buffer[data.buffer.length - 1]
            : null;
        setLatestTurn(lastTurn);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSessionHistory();
  }, [sessionId]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen text-gray-600 text-lg">
        Loading latest chat...
      </div>
    );

  if (error)
    return (
      <div className="flex justify-center items-center h-screen text-red-500 text-lg">
        Error: {error}
      </div>
    );

  if (!latestTurn)
    return (
      <div className="flex justify-center items-center h-screen text-gray-600 text-lg">
        No chat history found.
      </div>
    );

  const toggle = (field) => {
    setExpanded((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const sections = [
    { key: "session", label: "Session ID", icon: null, value: latestTurn.session_id, color: "bg-indigo-50", textColor: "text-indigo-900" },
    { key: "timestamp", label: "Timestamp", icon: <FiClock />, value: new Date(latestTurn.timestamp).toLocaleString(), color: "bg-yellow-50", textColor: "text-yellow-900" },
    { key: "query", label: "Latest Intent Query", icon: <FiMessageCircle />, value: latestTurn.user_query, color: "bg-green-50", textColor: "text-green-900" },
    { key: "answer", label: "Latest Answer", icon: <FiMessageCircle />, value: latestTurn.bot_response, color: "bg-blue-50", textColor: "text-blue-900" },
  ];

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 px-4">
      <motion.div
        className="bg-white shadow-xl rounded-2xl p-6 w-full max-w-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h3 className="text-3xl font-bold mb-6 text-center text-gray-800">Latest Session Turn</h3>

        {sections.map(({ key, label, icon, value, color, textColor }) => (
          <div key={key} className={`mb-4 rounded-xl shadow-inner overflow-hidden ${color}`}>
            <div
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-opacity-80"
              onClick={() => toggle(key)}
            >
              <div className="flex items-center gap-3 text-lg font-semibold text-gray-800">
                {icon && <span className="text-xl">{icon}</span>}
                {label}
              </div>
              <div className="text-xl">{expanded[key] ? <FiChevronDown /> : <FiChevronRight />}</div>
            </div>

            <AnimatePresence>
              {expanded[key] && (
                <motion.div
                  className={`p-4 bg-white text-base font-medium rounded-b-lg ${textColor}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {value}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default BufferMetrics;
