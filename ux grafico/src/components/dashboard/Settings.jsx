import { useEffect, useState } from 'react';
import { useSocket } from '../../hooks/useSocket';
import { Loader2, CheckCircle, WifiOff } from 'lucide-react';
import clsx from 'clsx';
import api from '../../services/api';

const Settings = () => {
    const { socket, isConnected } = useSocket();
    const [qrCode, setQrCode] = useState(null);
    const [botStatus, setBotStatus] = useState('CHECKING'); // CHECKING, DISCONNECTED, CONNECTED

    useEffect(() => {
        // Check initial status
        api.get('/status').then(res => {
            if (res.data.status === 'CONNECTED') {
                setBotStatus('CONNECTED');
            } else {
                setBotStatus('DISCONNECTED');
                if (res.data.qr) setQrCode(res.data.qr);
            }
        }).catch(() => setBotStatus('DISCONNECTED'));

        if (!socket) return;

        socket.on('qr', (url) => {
            setQrCode(url);
            setBotStatus('DISCONNECTED');
        });

        socket.on('ready', () => {
            setBotStatus('CONNECTED');
            setQrCode(null);
        });

        return () => {
            socket.off('qr');
            socket.off('ready');
        };
    }, [socket]);

    return (
        <div className="p-8 h-full flex flex-col items-center justify-center">
            <h1 className="text-3xl font-bold text-white mb-8">Conectar WhatsApp</h1>

            <div className="bg-surface/30 backdrop-blur-md border border-white/5 rounded-3xl p-8 w-full max-w-md flex flex-col items-center text-center shadow-xl">

                {/* Status Indicator */}
                <div className={clsx("mb-6 p-4 rounded-full bg-white/5 border border-white/10",
                    botStatus === 'CONNECTED' ? "text-green-400" : "text-amber-400"
                )}>
                    {botStatus === 'CONNECTED' ? <CheckCircle size={48} /> :
                        botStatus === 'CHECKING' ? <Loader2 size={48} className="animate-spin" /> :
                            <WifiOff size={48} />
                    }
                </div>

                <h2 className="text-xl font-semibold text-white mb-2">
                    {botStatus === 'CONNECTED' ? "Bot Connected" :
                        botStatus === 'CHECKING' ? "Checking status..." : "Waiting for Connection"}
                </h2>

                <p className="text-text-secondary mb-6 text-sm">
                    {botStatus === 'CONNECTED'
                        ? "Your WhatsApp session is active and running."
                        : "Scan the QR code below with your WhatsApp to connect."}
                </p>

                {/* QR Code Container */}
                {botStatus === 'DISCONNECTED' && (
                    <div className="bg-white p-4 rounded-xl shadow-inner mb-4">
                        {qrCode ? (
                            <img src={qrCode} alt="WhatsApp QR Code" className="w-56 h-56 object-contain" />
                        ) : (
                            <div className="w-56 h-56 flex items-center justify-center text-gray-400">
                                <Loader2 className="animate-spin mr-2" /> Generating QR...
                            </div>
                        )}
                    </div>
                )}

                {botStatus === 'CONNECTED' && (
                    <button className="px-6 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-xl transition-colors text-sm font-medium border border-red-500/10">
                        Logout Session
                    </button>
                )}
            </div>
        </div>
    );
};

export default Settings;
