import { motion } from 'framer-motion';
import { Users, Activity, MessageCircle, ArrowUpRight } from 'lucide-react';
import clsx from 'clsx';

const StatCard = ({ title, value, change, icon: Icon, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay }}
        className="p-6 rounded-2xl bg-surface/40 backdrop-blur-md border border-white/5 hover:border-white/10 transition-colors shadow-lg"
    >
        <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-accent/10 rounded-xl">
                <Icon className="text-accent" size={24} />
            </div>
            <span className={clsx("text-xs font-medium px-2 py-1 rounded-lg",
                change.startsWith('+') ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
            )}>
                {change}
            </span>
        </div>
        <h3 className="text-text-secondary text-sm font-medium">{title}</h3>
        <p className="text-2xl font-bold text-white mt-1">{value}</p>
    </motion.div>
);

const Dashboard = () => {
    return (
        <div className="p-8 h-full overflow-y-auto">
            <header className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1>
                    <p className="text-text-secondary mt-2">Welcome back, here's what's happening today.</p>
                </div>
                <button className="px-4 py-2 bg-accent hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition-colors shadow-lg shadow-blue-500/20">
                    New Campaign
                </button>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard title="Total Users" value="12,453" change="+12%" icon={Users} delay={0.1} />
                <StatCard title="Active Chats" value="482" change="+5%" icon={MessageCircle} delay={0.2} />
                <StatCard title="Response Rate" value="98.5%" change="+2%" icon={Activity} delay={0.3} />
                <StatCard title="Engagement" value="24.8%" change="-1%" icon={ArrowUpRight} delay={0.4} />
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Recent Activity */}
                <div className="col-span-2 rounded-3xl bg-surface/30 backdrop-blur-md border border-white/5 p-6 h-96">
                    <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
                    <div className="h-full flex items-center justify-center text-text-secondary">
                        <p>Chart Visualization Placeholder</p>
                    </div>
                </div>

                {/* System Status */}
                <div className="rounded-3xl bg-surface/30 backdrop-blur-md border border-white/5 p-6 h-96">
                    <h3 className="text-lg font-semibold text-white mb-4">System Health</h3>
                    <div className="space-y-4">
                        {['Database', 'API Gateway', 'WhatsApp Client'].map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                                <span className="text-sm font-medium text-text-primary">{item}</span>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                    <span className="text-xs text-green-400">Operational</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
