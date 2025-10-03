import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { FiMenu, FiX, FiBarChart2, FiDatabase, FiCpu, FiBox, FiList, FiActivity, FiArrowLeft, FiDollarSign } from "react-icons/fi";

const ChatuiSidebar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: "Retrieval Metrics", path: "/retrieval-metrics", icon: <FiBarChart2 size={20} /> },
    { name: "Data Evaluation Metrics", path: "/data-metrics", icon: <FiDatabase size={20} /> },
    { name: "System Metrics", path: "/system-metrics", icon: <FiCpu size={20} /> },
    { name: "Buffer Tab", path: "/buffer", icon: <FiBox size={20} /> },
    { name: "Items Tab", path: "/items", icon: <FiList size={20} /> },
    { name: "Cost Evaluation", path: "/cost-evaluation", icon: <FiDollarSign size={20} /> }, // new item
  ];

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Mobile toggle button */}
      <button
        className="sm:hidden fixed top-4 left-4 z-50 p-3 rounded-md bg-[#EADCF8]/90 text-black shadow-md hover:bg-[#EADCF8] transition backdrop-blur-sm"
        onClick={toggleSidebar}
      >
        {isOpen ? <FiX size={26} /> : <FiMenu size={26} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 w-64 bg-white/90 backdrop-blur-xl text-black flex flex-col shadow-lg transform transition-transform duration-300 z-40
          ${isOpen ? "translate-x-0" : "-translate-x-full"} sm:translate-x-0 sm:relative sm:shadow-none min-h-screen border border-[#EADCF8]/50 rounded-r-2xl`}
      >
        {/* Header */}
        <div className="p-6 text-3xl font-semibold border-b border-[#EADCF8]/60 tracking-wide flex items-center gap-2 bg-[#EADCF8]/40 backdrop-blur-md rounded-b-xl">
          <FiActivity size={26} />
          Dashboard
        </div>

        {/* Back button */}
        <div className="p-4 border-b border-[#EADCF8]/50">
          <Link
            to="/chat-ui"
            className="flex items-center justify-center gap-2 w-full bg-[#EADCF8]/50 hover:bg-[#EADCF8]/70 px-4 py-3 rounded-lg text-black font-semibold shadow-sm text-lg transition backdrop-blur-sm"
            onClick={toggleSidebar}
          >
            <FiArrowLeft size={20} />
            Back to Chat
          </Link>
        </div>

        {/* Menu */}
        <nav className="flex-1 overflow-y-auto mt-2">
          {menuItems.map((item, idx) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={idx}
                to={item.path}
                onClick={toggleSidebar}
                className={`flex items-center gap-3 px-5 py-3 text-base font-medium rounded-md mx-3 mb-2 transition backdrop-blur-sm
                  ${isActive
                    ? "bg-[#EADCF8]/60 text-black shadow-md"
                    : "text-black/70 hover:bg-[#EADCF8]/30 hover:text-black"
                  }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="sm:hidden fixed inset-0 w-screen h-screen bg-black bg-opacity-20 z-30 transition-opacity"
          onClick={toggleSidebar}
        />
      )}
    </>
  );
};

export default ChatuiSidebar;
