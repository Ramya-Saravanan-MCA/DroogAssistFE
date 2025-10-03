import React, { useEffect, useState } from "react";
import { FiActivity, FiClock, FiDatabase, FiList, FiBox, FiBarChart2 } from "react-icons/fi";

const RetrievalMetrics = ({ sessionId, messages = [] }) => {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    if (!sessionId) return;
    const fetchMetrics = async () => {
      try {
        const res = await fetch(
          `${process.env.REACT_APP_API_URL}/analytics/sessions/${sessionId}/metrics`
        );
        if (!res.ok) throw new Error("Failed to fetch metrics");
        const data = await res.json();
        setMetrics(data);
      } catch (err) {
        console.error("Error fetching metrics:", err);
      }
    };
    fetchMetrics();
  }, [sessionId, messages]);

  if (!metrics)
    return <div className="text-gray-500 p-6 text-center">Loading metrics...</div>;

  const { latest_query, average_metrics, intent_distribution, rag_usage } = metrics;

  const componentLabels = {
    intent_routing_time: "Intent Routing",
    embedding_time: "Embedding",
    dense_search_time: "Dense Search",
    sparse_search_time: "Sparse Search",
    fusion_time: "Fusion",
    retrieval_time: "Retrieval",
    generation_time: "Generation",
    total_time: "Total",
  };

  const formatValue = (v) => (typeof v === "number" ? v.toFixed(2) : "—");

  const Card = ({ title, icon, children }) => (
    <div className="bg-white rounded-xl shadow-md p-5 space-y-3 flex-1 min-w-[250px]">
      <div className="flex items-center gap-2 text-purple-700 font-semibold text-lg">
        {icon}
        <span>{title}</span>
      </div>
      {children}
    </div>
  );

  const SmallBox = ({ label, value }) => (
    <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 flex flex-col items-center justify-center w-28 h-20">
      <span className="text-gray-700 text-xs">{label}</span>
      <span className="text-purple-700 font-bold text-lg">{value}</span>
    </div>
  );

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-bold text-purple-700 flex items-center gap-2 mb-4">
        <FiBarChart2 size={24} /> Retrieval Metrics
      </h2>

      {/* Session Info + Latest Query in one row */}
      <div className="flex flex-wrap gap-4 justify-start">
        {/* Session Info */}
        <Card title="Session Info" icon={<FiDatabase />} className="flex-none">
          <p className="text-sm text-gray-600">
            <strong>Session ID:</strong> {sessionId}
          </p>
          <p className="text-sm text-gray-600">
            <strong>Total Queries:</strong> {metrics.total_queries ?? "—"}
          </p>
          <p className="text-sm text-gray-600">
            <strong>Throughput (QPS):</strong> {metrics.throughput_qps ?? "—"}
          </p>
        </Card>

        {/* Latest Query */}
        {latest_query && (
          <Card title="Latest Query" icon={<FiActivity />} className="flex-none">
            <p className="text-sm text-gray-600">
              <strong>Intent Labels:</strong>{" "}
              {latest_query.intent_labels?.length
                ? latest_query.intent_labels.join(", ")
                : "—"}
            </p>
            <p className="text-sm text-gray-600">
              <strong>Intent Confidence:</strong>{" "}
              {formatValue(latest_query.intent_confidence)}
            </p>
            <p className="text-sm text-gray-600">
              <strong>Retrieval Strength:</strong>{" "}
              {formatValue(latest_query.retrieval_strength)}
            </p>
            <p className="text-sm text-gray-600">
              <strong>RAG Used:</strong> {latest_query.used_rag ? "Yes" : "No"}
            </p>
          </Card>
        )}
      </div>

      {/* Latest Query Timing */}
      {latest_query?.timing && (
        <Card title="Latest Query Timing (ms)" icon={<FiClock />}>
          <div className="flex flex-wrap gap-3 justify-start">
            {Object.entries(latest_query.timing).map(([key, value]) => (
              <SmallBox
                key={key}
                label={componentLabels[key] || key}
                value={formatValue(value)}
              />
            ))}
          </div>
        </Card>
      )}

      {/* Average Metrics */}
      {average_metrics && Object.keys(average_metrics).length > 0 && (
        <Card title="Average Timing (All Queries)" icon={<FiClock />}>
          <div className="flex flex-wrap gap-3 justify-start">
            {Object.entries(average_metrics).map(([key, value]) => (
              <SmallBox
                key={key}
                label={componentLabels[key] || key}
                value={formatValue(value)}
              />
            ))}
          </div>
        </Card>
      )}

      {/* Intent Distribution + RAG Usage in one row */}
      <div className="flex flex-wrap gap-4 justify-start">
        {/* Intent Distribution */}
        {intent_distribution && Object.keys(intent_distribution).length > 0 && (
          <Card title="Intent Distribution" icon={<FiList />} className="flex-1 min-w-[300px]">
            <div className="space-y-2">
              {Object.entries(intent_distribution).map(([intent, pct]) => (
                <div key={intent}>
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>{intent}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 w-full bg-gray-200 rounded-full">
                    <div
                      className="h-2 bg-purple-600 rounded-full"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* RAG Usage */}
        {rag_usage && (
          <Card title="RAG Usage" icon={<FiBox />} className="flex-1 min-w-[300px]">
            <p className="text-sm text-gray-600">
              <strong>Total RAG Queries:</strong> {rag_usage.total_rag_queries ?? "—"}
            </p>
            <p className="text-sm text-gray-600">
              <strong>RAG Percentage:</strong> {rag_usage.rag_percentage ?? "—"}%
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default RetrievalMetrics;
