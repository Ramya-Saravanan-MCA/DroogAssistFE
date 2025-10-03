import React, { useEffect, useState } from "react";
import { FiChevronRight, FiChevronDown } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

const ItemMetrics = ({ sessionId }) => {
  const [turns, setTurns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedSessions, setExpandedSessions] = useState({});
  const [expandedTurns, setExpandedTurns] = useState({});
  const [expandedSubSection, setExpandedSubSection] = useState({}); // store one per turn

  useEffect(() => {
    if (!sessionId) return;
    const fetchSessionHistory = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${process.env.REACT_APP_API_URL}/sessions/history/${sessionId}`
        );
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

  const formatLatency = (ms) => (ms != null ? (ms / 1000).toFixed(3) : "—");
  const getTotalLatencyColor = (ms) =>
    ms / 1000 >= 2
      ? "bg-red-200 text-red-900 font-semibold"
      : "bg-gray-200 text-gray-800";

  if (loading) return <div className="p-8 text-gray-600 text-center text-lg">Loading item metrics...</div>;
  if (error) return <div className="p-8 text-red-500 text-center text-lg">Error: {error}</div>;
  if (!turns.length) return <div className="p-8 text-gray-600 text-center text-lg">No item metrics found.</div>;

  const sessions = turns.reduce((acc, turn) => {
    if (!acc[turn.session_id]) acc[turn.session_id] = [];
    acc[turn.session_id].push(turn);
    return acc;
  }, {});

  const CollapsibleSection = ({ title, id, turnId, children }) => {
    const isOpen = expandedSubSection[turnId] === id;
    return (
      <div className="mb-4 border rounded-lg bg-white overflow-hidden">
        <div
          className="flex items-center justify-between p-4 cursor-pointer bg-gray-100 hover:bg-gray-200"
          onClick={() =>
            setExpandedSubSection((prev) => ({
              ...prev,
              [turnId]: isOpen ? null : id, // toggle: close if already open
            }))
          }
        >
          <div className="flex items-center gap-2 font-semibold text-gray-800">
            {isOpen ? <FiChevronDown /> : <FiChevronRight />}
            {title}
          </div>
        </div>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              className="p-4 border-t"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="p-8 bg-gradient-to-b from-gray-50 to-gray-100 min-h-screen flex justify-center">
      <div className="w-full max-w-[90%]">
        <h3 className="text-4xl font-bold text-gray-800 mb-8 text-center">Item Metrics</h3>

        {Object.entries(sessions).map(([sessionId, sessionTurns]) => (
          <motion.div
            key={sessionId}
            className="mb-6 border rounded-2xl shadow-lg overflow-hidden bg-white"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div
              className="flex items-center justify-between p-6 cursor-pointer bg-indigo-50 hover:bg-indigo-100"
              onClick={() =>
                setExpandedSessions((prev) => ({
                  ...prev,
                  [sessionId]: !prev[sessionId],
                }))
              }
            >
              <div className="flex items-center gap-3 font-semibold text-indigo-800 text-xl">
                {expandedSessions[sessionId] ? <FiChevronDown /> : <FiChevronRight />}
                Session: {sessionId}
              </div>
              <span className="text-base text-indigo-600 font-medium">{sessionTurns.length} turns</span>
            </div>

            <AnimatePresence>
              {expandedSessions[sessionId] && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {sessionTurns.map((turn) => (
                    <motion.div key={turn.turn_id} className="border-t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
                      <div
                        className="flex items-center justify-between p-5 cursor-pointer hover:bg-indigo-50 bg-indigo-50"
                        onClick={() =>
                          setExpandedTurns((prev) => ({
                            ...prev,
                            [turn.turn_id]: !prev[turn.turn_id],
                          }))
                        }
                      >
                        <div className="flex items-center gap-3 text-indigo-700 text-lg font-medium">
                          {expandedTurns[turn.turn_id] ? <FiChevronDown /> : <FiChevronRight />}
                          Turn {turn.turn_id}
                        </div>
                        <span className="text-sm text-indigo-500">{turn.timestamp}</span>
                      </div>

                      <AnimatePresence>
                        {expandedTurns[turn.turn_id] && (
                          <motion.div className="p-6 bg-indigo-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                            
                            <CollapsibleSection title="Conversation" id="conv" turnId={turn.turn_id}>
                              <p><span className="font-semibold">User Query:</span> {turn.user_query}</p>
                              <p><span className="font-semibold">Bot Response:</span> {turn.bot_response}</p>
                              <p><span className="font-semibold">Summary:</span> {turn.summary}</p>
                            </CollapsibleSection>

                            <CollapsibleSection title="Details" id="details" turnId={turn.turn_id}>
                              <p><span className="font-semibold">Intent:</span> {turn.intent_labels} ({turn.intent_confidence})</p>
                              <p><span className="font-semibold">Slots:</span> {turn.slots}</p>
                              <p><span className="font-semibold">Retrieval:</span> {turn.retrieval_type} ({turn.retrieval_strength})</p>
                            </CollapsibleSection>

                            <CollapsibleSection title="Retrieval Metrics" id="retrieval" turnId={turn.turn_id}>
                              <p>Top-k Dense: {turn.top_k_dense ?? "—"}</p>
                              <p>Top-k Sparse: {turn.top_k_sparse ?? "—"}</p>
                              <p>Top-k Combined: {turn.top_k_combined ?? "—"}</p>
                            </CollapsibleSection>

                            <CollapsibleSection title="LLM Metrics" id="llm" turnId={turn.turn_id}>
                              <p>Model: {turn.llm_model ?? "—"}</p>
                              <p>Main Input Tokens: {turn.main_input_tokens ?? "—"}</p>
                              <p>Main Output Tokens: {turn.main_output_tokens ?? "—"}</p>
                              <p>Main Total Tokens: {turn.main_total_tokens ?? "—"}</p>
                            </CollapsibleSection>

                            <CollapsibleSection title="Summarizer Metrics" id="summarizer" turnId={turn.turn_id}>
                              <p>Input Tokens: {turn.summarizer_input_tokens ?? "—"}</p>
                              <p>Output Tokens: {turn.summarizer_output_tokens ?? "—"}</p>
                              <p>Total Tokens: {turn.summarizer_total_tokens ?? "—"}</p>
                            </CollapsibleSection>

                            <CollapsibleSection title="Router Metrics" id="router" turnId={turn.turn_id}>
                              <p>Input Tokens: {turn.router_input_tokens ?? "—"}</p>
                              <p>Output Tokens: {turn.router_output_tokens ?? "—"}</p>
                              <p>Total Tokens: {turn.router_total_tokens ?? "—"}</p>
                            </CollapsibleSection>

                            <CollapsibleSection title="Cost Metrics" id="cost" turnId={turn.turn_id}>
                              <p>Router Cost: ${turn.router_cost ?? "—"}</p>
                              <p>Summarizer Cost: ${turn.summarizer_cost ?? "—"}</p>
                              <p>Main LLM Cost: ${turn.main_llm_cost ?? "—"}</p>
                              <p className="font-bold text-indigo-700">Total Turn Cost: ${turn.total_turn_cost ?? "—"}</p>
                            </CollapsibleSection>

                            <CollapsibleSection title="Latencies" id="lat" turnId={turn.turn_id}>
                              <p>Embedding: {formatLatency(turn.embedding_latency_ms)} s</p>
                              <p>Dense Retrieval: {formatLatency(turn.dense_retrieval_latency_ms)} s</p>
                              <p>Sparse Retrieval: {formatLatency(turn.sparse_retrieval_latency_ms)} s</p>
                              <p>LLM: {formatLatency(turn.llm_latency_ms)} s</p>
                              <p className={`font-semibold rounded px-2 inline-block ${getTotalLatencyColor(turn.total_latency_ms)}`}>
                                Total: {formatLatency(turn.total_latency_ms)} s
                              </p>
                            </CollapsibleSection>

                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ItemMetrics;
