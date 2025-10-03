import React, { useEffect, useState } from "react";
import { FiChevronDown, FiChevronRight } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

const CostEvaluation = ({ sessionId }) => {
  const [turns, setTurns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedTurn, setExpandedTurn] = useState(null);

  useEffect(() => {
    if (!sessionId) return;
    const fetchSessionHistory = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${process.env.REACT_APP_API_URL}/sessions/history/${sessionId}`);
        if (!res.ok) throw new Error(`Failed to fetch session history (${res.status})`);
        const data = await res.json();
        setTurns(Array.isArray(data?.items) ? data.items : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSessionHistory();
  }, [sessionId]);

  if (loading) return <div className="p-8 text-gray-600 text-center text-lg">Loading cost evaluation...</div>;
  if (error) return <div className="p-8 text-red-500 text-center text-lg">Error: {error}</div>;
  if (!turns.length) return <div className="p-8 text-gray-600 text-center text-lg">No cost data found.</div>;

  const renderMetricsSection = (title, metrics) => (
    <div className="mb-4">
      <h5 className="text-indigo-700 font-semibold mb-2">{title}</h5>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-gray-700 text-sm">
        {Object.entries(metrics).map(([key, value]) => (
          <div
            key={key}
            className="bg-gray-100 rounded-md px-3 py-2 shadow-sm flex flex-col"
          >
            <span className="font-medium">{key.replace(/_/g, " ")}</span>
            <span className="text-indigo-800 font-semibold">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h3 className="text-3xl font-bold text-gray-800 mb-8 text-center">Cost Evaluation</h3>

      <div className="space-y-4">
        {turns.map((turn) => (
          <div key={turn.turn_id} className="bg-white rounded-2xl shadow-md overflow-hidden">
            {/* Turn header */}
            <div
              className="flex items-center justify-between p-4 cursor-pointer bg-indigo-50 hover:bg-indigo-100"
              onClick={() => setExpandedTurn(expandedTurn === turn.turn_id ? null : turn.turn_id)}
            >
              <div className="flex items-center gap-2 font-semibold text-indigo-800">
                {expandedTurn === turn.turn_id ? <FiChevronDown /> : <FiChevronRight />}
                Turn {turn.turn_id}
              </div>
              <span className="font-medium text-indigo-600">Total: ${turn.total_turn_cost}</span>
            </div>

            {/* Expandable content */}
            <AnimatePresence>
              {expandedTurn === turn.turn_id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="p-4"
                >
                  {renderMetricsSection("Router Metrics", {
                    router_input_tokens: turn.router_input_tokens,
                    router_output_tokens: turn.router_output_tokens,
                    router_total_tokens: turn.router_total_tokens,
                    router_cost: turn.router_cost,
                  })}

                  {renderMetricsSection("Summarizer Metrics", {
                    summarizer_input_tokens: turn.summarizer_input_tokens,
                    summarizer_output_tokens: turn.summarizer_output_tokens,
                    summarizer_total_tokens: turn.summarizer_total_tokens,
                    summarizer_cost: turn.summarizer_cost,
                  })}

                  {renderMetricsSection("Main LLM Metrics", {
                    main_input_tokens: turn.main_input_tokens,
                    main_output_tokens: turn.main_output_tokens,
                    main_total_tokens: turn.main_total_tokens,
                    main_llm_cost: turn.main_llm_cost,
                  })}

                  {renderMetricsSection("Turn Summary", {
                    total_turn_cost: turn.total_turn_cost,
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CostEvaluation;
