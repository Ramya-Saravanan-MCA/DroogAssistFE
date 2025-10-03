  import React, { useState, useRef, useEffect } from "react";
  import { FiSend, FiCreditCard } from "react-icons/fi";
  import { FaPiggyBank } from "react-icons/fa";
  import { HiSparkles } from "react-icons/hi2";
  import { motion } from "framer-motion";

  const ChatUI = ({ sessionId, messages, setMessages }) => {
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef(null);

    useEffect(() => {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const renderBotMessage = (text) => {
      if (!text) return null;
      const lines = text.split("\n");
      const elements = [];
      let listBuffer = [];

      const parseBold = (str) => {
        const parts = str.split(/(\*\*[^*]+\*\*)/g);
        return parts.map((part, i) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={i}>{part.slice(2, -2)}</strong>;
          }
          return part;
        });
      };

      lines.forEach((line, idx) => {
        line = line.trim();
        if (!line) return;
        if (line.startsWith("* ")) {
          listBuffer.push(line.slice(2));
        } else {
          if (listBuffer.length) {
            elements.push(
              <ul key={`ul-${idx}`} className="list-disc pl-5 space-y-1">
                {listBuffer.map((item, i) => (
                  <li key={i}>{parseBold(item)}</li>
                ))}
              </ul>
            );
            listBuffer = [];
          }
          elements.push(
            <p key={`p-${idx}`} className="mb-1">
              {parseBold(line)}
            </p>
          );
        }
      });

      if (listBuffer.length) {
        elements.push(
          <ul key="ul-last" className="list-disc pl-5 space-y-1">
            {listBuffer.map((item, i) => (
              <li key={i}>{parseBold(item)}</li>
            ))}
          </ul>
        );
      }

      return elements;
    };

    const typeBotMessage = (fullText) => {
      let words = fullText.split(" ");
      let currentText = "";
      let index = 0;

      const typingInterval = setInterval(() => {
        if (index < words.length) {
          currentText += (index === 0 ? "" : " ") + words[index];
          setMessages((prev) => {
            const lastMessage = prev[prev.length - 1];
            if (lastMessage?.isTyping) {
              return [...prev.slice(0, -1), { ...lastMessage, text: currentText }];
            }
            return prev;
          });
          index++;
        } else {
          setMessages((prev) => prev.map((m) => ({ ...m, isTyping: false })));
          clearInterval(typingInterval);
        }
      }, 250);
    };

    const sendMessage = async () => {
      if (!query.trim()) return;

      const userMessage = {
        role: "user",
        text: query,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setQuery("");
      setLoading(true);

      const typingMessage = {
        role: "bot",
        text: "",
        timestamp: new Date(),
        isTyping: true,
        showDots: true,
      };
      setMessages((prev) => [...prev, typingMessage]);

      try {
        // Proper API call
        const res = await fetch(`${process.env.REACT_APP_API_URL}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId, query: userMessage.text }),
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const data = await res.json();
        const botText = data.answer || "Could you ask something else I can help you with?";

        setMessages((prev) => prev.map((m) => ({ ...m, showDots: false })));
        typeBotMessage(botText);

      } catch (err) {
        console.error("Chat error:", err);
        setMessages((prev) =>
          prev.filter((m) => !m.isTyping).concat({
            role: "bot",
            text: "Failed to reach backend. Please try again later.",
            timestamp: new Date(),
          })
        );
      } finally {
        setLoading(false);
      }
    };

    const dotVariants = {
      bounce: {
        y: [0, -6, 0],
        transition: { duration: 0.8, repeat: Infinity, ease: "easeInOut" },
      },
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#fafafa] to-[#f5f5f5] p-3 sm:p-6">
        <div className="w-full max-w-3xl h-[85vh] flex flex-col backdrop-blur-2xl bg-white/5 rounded-2xl shadow-2xl overflow-hidden border border-white/20">

          {/* Header */}
          <div className="bg-[#e9d8fd]/80 backdrop-blur-xl border-b border-white/30 p-5 flex flex-col items-center">
            <h2 className="text-2xl font-extrabold tracking-wide text-black drop-shadow-lg">
              Droog Assist
            </h2>
            {/* <div className="flex flex-wrap justify-center gap-3 mt-2">
              <div className="flex items-center gap-2 bg-white/40 text-black px-4 py-1 rounded-full shadow-md font-medium text-sm border border-white/40 backdrop-blur-md">
                <FaPiggyBank className="text-black" />
                <span className="font-bold">Session:</span>
                <span>{sessionId}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/40 text-black px-4 py-1 rounded-full shadow-md font-medium text-sm border border-white/40 backdrop-blur-md">
                <FiCreditCard className="text-black" />
                <span className="font-bold">Turn:</span>
                <span className="font-bold">
                  {messages.filter((m) => m.role === "bot" && !m.isTyping).length}
                </span>
              </div>
            </div> */}
          </div>

          {/* Chat Window */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex items-end ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {m.role === "bot" && (
                  <HiSparkles className="mr-2 text-2xl text-black" />
                )}
                <div
                  className={`max-w-[85%] sm:max-w-[70%] px-4 py-2 rounded-2xl shadow-lg text-sm leading-relaxed backdrop-blur-xl bg-white/10 border border-white/30 ${
                    m.role === "user"
                      ? "text-black rounded-br-none"
                      : "text-black rounded-bl-none"
                  }`}
                >
                  {m.showDots ? (
                    <div className="flex space-x-1 justify-center items-center">
                      {[0, 1, 2].map((d) => (
                        <motion.span
                          key={d}
                          className="text-2xl text-black"
                          variants={dotVariants}
                          animate="bounce"
                          transition={{ delay: d * 0.25 }}
                        >
                          •
                        </motion.span>
                      ))}
                    </div>
                  ) : (
                    renderBotMessage(m.text)
                  )}
                </div>
                {m.role === "user" && (
                  <div className="ml-2 w-8 h-8 flex items-center justify-center rounded-full bg-[#e9d8fd] text-black font-bold shadow-md">
                    U
                  </div>
                )}
              </div>
            ))}
            <div ref={chatEndRef}></div>
          </div>

          {/* Input */}
          <div className="p-4 bg-[#e9d8fd]/80 border-t border-white/20 flex gap-2 flex-wrap backdrop-blur-lg">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type your message..."
              className="flex-grow min-w-[200px] px-4 py-2 rounded-full border border-white/30 backdrop-blur-xl bg-white/30 text-sm font-bold text-black placeholder-black/50 focus:outline-none focus:ring-2 focus:ring-black"
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading}
              className="px-4 py-2 rounded-full bg-white/40 text-black font-bold hover:bg-white/50 disabled:bg-gray-400 flex items-center justify-center shadow-lg backdrop-blur-md"
            >
              <FiSend className="ml-1" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  export default ChatUI;


