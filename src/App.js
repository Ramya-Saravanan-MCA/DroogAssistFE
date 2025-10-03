import React, { useState } from "react";
import Chatbot from "./Pages/Chatbot/Chatbot";
import { FiMessageCircle } from "react-icons/fi";

function App() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-purple-50 to-white flex flex-col items-center justify-center font-inter">
      <h1 className="text-5xl font-bold text-gray-800 mb-12">Welcome to Droog Assist</h1>

      {/* Chatbot */}
      {chatOpen && <Chatbot />}

      {/* Floating chat icon */}
      <button
        onClick={() => setChatOpen((prev) => !prev)}
        className="fixed bottom-6 right-6 bg-purple-600 text-white p-5 rounded-full shadow-xl hover:bg-purple-700 transition-transform transform hover:scale-110 z-50"
      >
        <FiMessageCircle size={26} />
      </button>
    </div>
  );
}

export default App;
