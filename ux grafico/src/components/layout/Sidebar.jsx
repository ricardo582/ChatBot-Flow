import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, MessageSquare, Settings, BarChart2, ChevronLeft, ChevronRight, Bot } from 'lucide-react';
import clsx from 'clsx';

const Sidebar = ({ activePage, onNavigate }) => {
    const [collapsed, setCollapsed] = useState(false);

    const menuItems = [
        { icon: Home, label: 'Dashboard' },
        { icon: MessageSquare, label: 'Chats' },
        { icon: Bot, label: 'IA Config' },
        { icon: BarChart2, label: 'Analytics' },
        { icon: Settings, label: 'Conectar' },
    ];

    return (
        <motion.div
            animate={{ width: collapsed ? 80 : 260 }}
            className="h-screen bg-surface/30 backdrop-blur-xl border-r border-white/5 flex flex-col relative transition-colors duration-300 shrink-0 z-50"
        >
            {/* Toggle Button */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="absolute -right-3 top-8 bg-accent p-1 rounded-full text-white shadow-lg hover:bg-blue-600 transition-colors z-50"
            >
                {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>

            {/* Logo */}
            <div className={clsx("p-6 flex items-center", collapsed ? "justify-center" : "")}>
                <div className="w-8 h-8 bg-gradient-to-tr from-blue-400 to-purple-500 rounded-lg shrink-0" />
                {!collapsed && (
                    <span className="ml-3 font-semibold text-lg text-white tracking-tight">
                        ChatBot <span className="text-accent">2.0</span>
                    </span>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-4 space-y-2">
                {menuItems.map((item, index) => (
                    <button
                        key={index}
                        onClick={() => onNavigate(item.label)}
                        className={clsx(
                            "w-full flex items-center p-3 rounded-xl transition-all duration-200 group",
                            activePage === item.label
                                ? "bg-accent/10 text-accent"
                                : "text-text-secondary hover:bg-white/5 hover:text-white",
                            collapsed ? "justify-center" : ""
                        )}
                    >
                        <item.icon size={20} className={clsx(activePage === item.label ? "text-accent" : "group-hover:text-white")} />
                        {!collapsed && (
                            <span className="ml-3 font-medium text-sm">{item.label}</span>
                        )}
                    </button>
                ))}
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-white/5">
                <div className={clsx("flex items-center", collapsed ? "justify-center" : "")}>
                    <div className="w-10 h-10 rounded-full bg-slate-700 border border-white/10" />
                    {!collapsed && (
                        <div className="ml-3">
                            <p className="text-sm font-medium text-white">Ricardo</p>
                            <p className="text-xs text-text-secondary">Admin</p>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default Sidebar;
