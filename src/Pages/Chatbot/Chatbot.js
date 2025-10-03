import React, { useState, useRef, useEffect } from "react";
import { HiSparkles } from "react-icons/hi2";
import { FiSend } from "react-icons/fi";
import { motion } from "framer-motion";
import { v4 as uuidv4 } from "uuid";

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);
  const [sessionInitializing, setSessionInitializing] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    // Verify backend is accessible on component mount
    const checkBackend = async () => {
      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL}/`);
        if (res.ok) {
          const data = await res.json();
          console.log("✅ Backend connected:", data.msg);
          setBackendConnected(true);
        } else {
          throw new Error("Backend unreachable");
        }
      } catch (err) {
        console.error("❌ Cannot connect to backend:", err);
        alert("Cannot connect to backend. Check if server is running on port 8000");
      }
    };

    checkBackend();
  }, []);

  // Create session immediately when component mounts
  useEffect(() => {
    if (backendConnected && !sessionId && !sessionInitializing) {
      createNewSession();
    }
  }, [backendConnected, sessionId, sessionInitializing]);

  // Function to create a new session
  const createNewSession = async () => {
    if (sessionInitializing || sessionId) return; // Prevent multiple initializations
    
    setSessionInitializing(true);
    
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          llm_model: "groq",
          retrieval_mode: "hybrid",
          top_k_dense: 10,
          top_k_sparse: 10,
          rrf_k: 60,
          top_k_final: 10,
          doc_filter: null,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      console.log("✅ New backend session created:", data.session_id);

      setSessionId(data.session_id);
      setSessionReady(true);
    } catch (err) {
      console.error("❌ Failed to create backend session:", err);
      alert("Failed to initialize chat session. Please try again.");
    } finally {
      setSessionInitializing(false);
    }
  };

  const botReply = (text, typingId) => {
    // Process markdown formatting
    const formattedText = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')  // **text** -> <strong>text</strong>
      .replace(/\*(.*?)\*/g, '<em>$1</em>')              // *text* -> <em>text</em>
      .replace(/\n/g, '<br />');                         // \n -> <br />
    
    setMessages(prev =>
      prev.map(m =>
        m.role === "bot" && m.id === typingId
          ? { ...m, text: formattedText, isTyping: false }
          : m
      )
    );
  };

  const sendMessage = async () => {
    if (!query.trim() || !sessionReady || loading) return;

    console.log("🟢 Sending message:", query);
    console.log("📌 Using session:", sessionId);

    const userMessage = { role: "user", text: query };
    setMessages(prev => [...prev, userMessage]);

    setQuery("");
    setLoading(true);

    const botTypingId = uuidv4();
    setMessages(prev => [...prev, { role: "bot", text: "", isTyping: true, id: botTypingId }]);

    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          session_id: sessionId, 
          query: userMessage.text 
        }),
      });
      
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      console.log("🤖 Bot response:", data);

      // Process markdown formatting for the response
      const formattedResponse = data.answer
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')  // **text** -> <strong>text</strong>
        .replace(/\*(.*?)\*/g, '<em>$1</em>')              // *text* -> <em>text</em>
        .replace(/\n/g, '<br />');                         // \n -> <br />

      // Simulate typing effect word by word
      const words = formattedResponse.split(/(\s+)/); // Split by whitespace but keep spaces
      let currentText = '';
      let index = 0;

      const typeWord = () => {
        if (index < words.length) {
          currentText += words[index];
          setMessages(prev =>
            prev.map(m =>
              m.role === "bot" && m.id === botTypingId
                ? { ...m, text: currentText, isTyping: true }
                : m
            )
          );
          index++;
          setTimeout(typeWord, 50); // Adjust typing speed (50ms per word)
        } else {
          setMessages(prev =>
            prev.map(m =>
              m.role === "bot" && m.id === botTypingId
                ? { ...m, isTyping: false }
                : m
            )
          );
        }
      };

      typeWord();
    } catch (err) {
      console.error("❌ Chat request failed:", err);
      botReply("Failed to reach backend. Check if server is running.", botTypingId);
    } finally {
      setLoading(false);
    }
  };

  const dotVariants = {
    bounce: { 
      y: [0, -6, 0], 
      transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" } 
    },
  };

  if (!backendConnected) {
    return (
      <div className="fixed bottom-24 right-6 w-[380px] h-[540px] flex flex-col rounded-3xl shadow-2xl border border-gray-300 overflow-hidden z-50 bg-gradient-to-b from-gray-50 to-gray-100 backdrop-blur-xl">
        <div className="bg-gradient-to-r from-purple-600 to-purple-400 text-white p-4 font-bold flex justify-between items-center rounded-t-3xl shadow-lg">
          DroogAssist
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center text-red-500">
            <div className="text-2xl mb-2">❌</div>
            <div>Cannot connect to backend</div>
            <div className="text-sm mt-2">Check if server is running on port 8000</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-24 right-6 w-[380px] h-[540px] flex flex-col rounded-3xl shadow-2xl border border-gray-300 overflow-hidden z-50 bg-gradient-to-b from-gray-50 to-gray-100 backdrop-blur-xl">
      <div className="bg-gradient-to-r from-purple-600 to-purple-400 text-white p-4 font-bold flex justify-between items-center rounded-t-3xl shadow-lg">
        DroogAssist
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && !sessionReady && !sessionInitializing && (
          <div className="text-center text-gray-500 mt-10">
            Initializing session...
          </div>
        )}

        {sessionInitializing && (
          <div className="text-center text-gray-500 mt-10">
            Creating new session...
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex items-end ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {m.role === "bot" && (
              <div className="w-10 h-10 flex items-center justify-center rounded-full shadow-md mr-2">
                <HiSparkles className="text-black text-2xl" />
              </div>
            )}

            <div className={`max-w-[75%] px-4 py-2 rounded-2xl shadow-md text-sm leading-relaxed border border-gray-300
              ${m.role === "user" ? "rounded-br-none ml-0 mr-2 bg-purple-500 text-white" : "rounded-bl-none ml-2 bg-white"}`}>
              {m.isTyping ? (
                <div className="flex space-x-1 justify-center items-center">
                  {[0, 1, 2].map(d => (
                    <motion.span
                      key={d}
                      className="text-xl text-gray-700"
                      variants={dotVariants}
                      animate="bounce"
                      transition={{ delay: d * 0.2 }}
                    >
                      •
                    </motion.span>
                  ))}
                </div>
              ) : (
                <div 
                  className="whitespace-pre-wrap"
                  dangerouslySetInnerHTML={{ __html: m.text }}
                />
              )}
            </div>

            {m.role === "user" && (
              <div className="w-10 h-10 flex items-center justify-center rounded-full shadow-md ml-2 bg-purple-500">
                <span className="font-bold text-white">U</span>
              </div>
            )}
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 border-t border-gray-300 flex gap-2 backdrop-blur-md bg-white/20">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={sessionInitializing ? "Creating session..." : sessionReady ? "Type your message..." : "Initializing..."}
          disabled={!backendConnected || sessionInitializing || !sessionReady}
          className="flex-grow min-w-[200px] px-4 py-2 rounded-full border border-gray-300 bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-md"
          onKeyDown={e => e.key === "Enter" && sendMessage()}
        />

        <button
          onClick={sendMessage}
          disabled={loading || !sessionReady || sessionInitializing}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-purple-500 text-white hover:from-purple-700 hover:to-purple-600 disabled:bg-gray-400 flex items-center justify-center shadow-md"
        >
          <FiSend size={20} />
        </button>
      </div>
    </div>
  );
};

export default Chatbot;