import React from "react";
import { motion } from "framer-motion";

const ChatInput = ({ value, setValue, onEnter }) => {
  return (
    <motion.input
      key="initialInput"
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={onEnter}
      placeholder="Say hi to DroogAssist..."
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="absolute bottom-24 right-6 w-80 rounded-full px-6 py-3 border-2 border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-lg text-lg placeholder-gray-500 font-medium"
    />
  );
};

export default ChatInput;
