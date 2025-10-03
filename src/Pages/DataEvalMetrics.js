import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from "chart.js";
import { FiFileText, FiLayers, FiHash } from "react-icons/fi";

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const DataEvalMetrics = ({ query, sessionId }) => {
  const [data, setData] = useState(null);
  const [chunkSummary, setChunkSummary] = useState(null);
  const [chatResponse, setChatResponse] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resDocs = await fetch(`${process.env.REACT_APP_API_URL}/knowledge-base`);
        if (!resDocs.ok) throw new Error(`Failed with status ${resDocs.status}`);
        const docsData = await resDocs.json();
        setData(docsData);

        const resChunks = await fetch(`${process.env.REACT_APP_API_URL}/documents/chunks?limit=1`);
        if (!resChunks.ok) throw new Error(`Failed with status ${resChunks.status}`);
        const chunkData = await resChunks.json();
        setChunkSummary(chunkData.summary);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchChat = async () => {
      if (!query || !sessionId) return;
      setLoadingChat(true);
      try {
        const resChat = await fetch(`${process.env.REACT_APP_API_URL}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId, query }),
        });
        if (!resChat.ok) {
          const text = await resChat.text();
          throw new Error(`Chat fetch failed: ${resChat.status} - ${text}`);
        }
        const chatData = await resChat.json();
        setChatResponse(chatData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingChat(false);
      }
    };
    fetchChat();
  }, [query, sessionId]);

  if (loadingData)
    return <div className="p-6 text-center text-gray-400 animate-pulse">Loading knowledge base...</div>;
  if (error) return <div className="p-6 text-center text-red-500 font-medium">⚠️ {error}</div>;
  if (data?.status === "empty")
    return <div className="p-6 text-center text-gray-400">Knowledge base is empty.</div>;

  const relevantChunks = chatResponse?.retrieved_chunks ?? [];
  const docLabels = data.documents.map((doc) => doc.doc_id);
  const chunkCounts = data.documents.map((doc) => doc.chunk_count);

  const pastelColors = ["#fbeaff", "#f3e6ff", "#e9d7ff", "#dfc8ff", "#d6baff"];
  const cardBgLight = "#ffffff"; 
  const cardBorder = "#e5e7eb";  
  const cardShadow = "shadow-sm";
  const cardRadius = "rounded-xl";

  const barData = {
    labels: docLabels,
    datasets: [
      {
        label: "Chunks per Document",
        data: chunkCounts,
        backgroundColor: pastelColors,
        borderColor: "#c4b5fd",
        borderWidth: 1,
        borderRadius: 6, // rounded corners for bars
        hoverBackgroundColor: pastelColors.map(c => c + "cc"), // soft hover
        hoverBorderColor: "#b692f6", // soft hover border
      },
    ],
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6">
      <h2 className="text-2xl font-bold text-gray-700 flex items-center gap-2">📊 Data Evaluation Metrics</h2>

      {/* Knowledge Base Summary */}
      <div className={`${cardRadius} ${cardShadow} p-4 md:p-6 border`} style={{ backgroundColor: cardBgLight, borderColor: cardBorder }}>
        <h3 className="text-lg font-semibold mb-4 text-gray-600">Knowledge Base Summary</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg flex flex-col items-center bg-[#fdf4ff]">
            <FiLayers className="text-3xl mb-2 text-purple-500" />
            <p className="text-2xl font-bold text-gray-700">{data.total_chunks}</p>
            <p className="text-gray-500">Total Chunks</p>
          </div>
          <div className="p-4 rounded-lg flex flex-col items-center bg-[#f7e8ff]">
            <FiFileText className="text-3xl mb-2 text-purple-500" />
            <p className="text-2xl font-bold text-gray-700">{data.total_documents}</p>
            <p className="text-gray-500">Total Documents</p>
          </div>
        </div>
      </div>

      {/* Document Charts */}
      <div className={`${cardRadius} ${cardShadow} p-4 md:p-6 border`} style={{ backgroundColor: cardBgLight, borderColor: cardBorder }}>
        <h3 className="text-lg font-semibold mb-4 text-gray-600">Documents Overview</h3>
        <div className="w-full overflow-x-auto">
          <Bar
            data={barData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: {
                  backgroundColor: "#f3f3f3",
                  titleColor: "#333",
                  bodyColor: "#555",
                  borderColor: "#ddd",
                  borderWidth: 1,
                  padding: 8,
                  mode: "index",
                  intersect: false,
                },
              },
              interaction: {
                mode: "nearest",
                intersect: false,
              },
              scales: {
                y: {
                  beginAtZero: true,
                  grid: { color: "#f0f0f0" },
                },
                x: {
                  grid: { color: "#f0f0f0" },
                },
              },
            }}
            height={250}
          />
        </div>
      </div>

      {/* Chunk Summary */}
      {chunkSummary && (
        <div className={`${cardRadius} ${cardShadow} p-4 md:p-6 border`} style={{ backgroundColor: cardBgLight, borderColor: cardBorder }}>
          <h3 className="text-lg font-semibold mb-4 text-gray-600">Overall Chunk Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-700">
            <div><FiHash className="inline mr-2 text-purple-500" />Total Chunks: {chunkSummary.total_chunks}</div>
            <div>📄 Unique Documents: {chunkSummary.unique_documents ?? "-"}</div>
            <div>📏 Average Length: {chunkSummary.avg_length}</div>
            <div>🔹 Chunk Size: {chunkSummary.chunk_size}</div>
            <div>↔️ Chunk Overlap: {chunkSummary.chunk_overlap}</div>
            <div>📊 Overlap Ratio: {chunkSummary.chunk_overlap_ratio}</div>
            <div>⬆️ Max Length: {chunkSummary.max_length}</div>
            <div>⬇️ Min Length: {chunkSummary.min_length}</div>
          </div>
        </div>
      )}

      {/* Retrieved Chunks */}
      {relevantChunks.length > 0 && (
        <div className={`${cardRadius} ${cardShadow} p-4 md:p-6 border`} style={{ backgroundColor: cardBgLight, borderColor: cardBorder }}>
          <h3 className="text-lg font-semibold mb-4 text-gray-600">Retrieved Chunks</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {relevantChunks.map((chunk, idx) => (
              <div
                key={chunk.chunk_id}
                className="p-3 border rounded-lg shadow-sm"
                style={{ backgroundColor: pastelColors[idx % pastelColors.length] }}
              >
                <p className="text-sm font-semibold text-purple-600">Chunk ID: {chunk.chunk_id}</p>
                <p className="text-sm text-gray-700">Doc ID: {chunk.doc_id}</p>
                <p className="text-gray-600 mt-2">{chunk.text}</p>
                <p className="text-sm mt-1 font-semibold text-purple-500">Score: {chunk.final_score?.toFixed(4)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DataEvalMetrics;
