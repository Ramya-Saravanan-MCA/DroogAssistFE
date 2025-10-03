import React, { useState, useEffect } from "react";
import ChatInterface from "./ChatUi";

const ChatOnlyWrapper = () => {
  const [sessionId, setSessionId] = useState(null);

  useEffect(() => {
    const createSession = async () => {
      const payload = {
        document_name: "Loan document",
        llm_model: "groq",
        retrieval_mode: "hybrid",
        top_k_dense: 10,
        top_k_sparse: 10,
        rrf_k: 60,
        top_k_final: 10,
      };

      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL}/sessions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (data.session_id) {
          setSessionId(data.session_id);
        } else {
          console.error("Session creation failed:", data);
        }
      } catch (err) {
        console.error("Error creating session:", err);
      }
    };

    createSession();
  }, []);

  if (!sessionId) return <div className="text-center mt-10">Loading chat...</div>;

  // hideSessionTurn hides the session/turn badges in ChatInterface
  return <ChatInterface sessionId={sessionId} hideSessionTurn />;
};

export default ChatOnlyWrapper;
