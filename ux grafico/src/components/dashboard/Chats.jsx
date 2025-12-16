import { useEffect, useState, useRef } from 'react';
import api from '../../services/api';
import { useSocket } from '../../hooks/useSocket';
import { Search, Loader2, Send, Paperclip, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

const Chats = () => {
    const { socket } = useSocket();
    const [chats, setChats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [inputText, setInputText] = useState("");
    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetchChats();
    }, []);

    useEffect(() => {
        if (selectedChat) {
            fetchMessages(selectedChat.id);
        }
    }, [selectedChat]);

    useEffect(() => {
        if (!socket) return;

        socket.on('message', (msg) => {
            // Check if message belongs to current chat
            // msg.from (other person ID) OR msg.to (my ID, but chat ID is usually the other person)
            // Ideally backend sends chat ID. Assuming msg.from is the chat ID for incoming.

            // Simple check: if we are in a chat with 'msg.from' or if we sent it to 'msg.to'
            const isRelevant = selectedChat && (msg.from === selectedChat.id || (msg.fromMe && msg.to === selectedChat.id));

            if (isRelevant) {
                setMessages(prev => [...prev, msg]);
            }

            // Also refresh chat list order
            fetchChats();
        });

        return () => {
            socket.off('message');
        };
    }, [socket, selectedChat]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const fetchMessages = async (chatId) => {
        setLoadingMessages(true);
        try {
            const res = await api.get(`/chats/${chatId}/messages`);
            setMessages(res.data || []);
        } catch (error) {
            console.error("Failed to fetch messages", error);
        } finally {
            setLoadingMessages(false);
        }
    };

    const fetchChats = async () => {
        setLoading(true);
        try {
            console.log("Fetching chats...");
            const res = await api.get('/chats');
            console.log("Chats res:", res.data);
            setChats(res.data || []);
        } catch (error) {
            console.error("Failed to fetch chats", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!inputText.trim() || !selectedChat) return;

        const messageBody = inputText;
        setInputText(""); // Clear input immediately

        // Optimistic UI update
        const tempId = Date.now().toString();
        const newMessage = {
            id: tempId,
            body: messageBody,
            fromMe: true,
            timestamp: Math.floor(Date.now() / 1000),
            ack: 0
        };
        setMessages(prev => [...prev, newMessage]);

        try {
            await api.post('/send', {
                chatId: selectedChat.id,
                message: messageBody
            });
        } catch (error) {
            console.error("Failed to send message", error);
            // Optionally remove message or show error
        }
    };


    return (
        <div className="flex h-full">
            {/* Chat List */}
            <div className="w-80 border-r border-white/5 bg-surface/20 flex flex-col">
                <div className="p-4 border-b border-white/5">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-white">Messages</h2>
                        <button onClick={fetchChats} className="p-2 hover:bg-white/10 rounded-full transition-colors text-text-secondary hover:text-white" title="Refresh">
                            <RefreshCw size={18} />
                        </button>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-text-secondary" size={18} />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-accent"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {loading ? (
                        <div className="flex justify-center p-8"><Loader2 className="animate-spin text-accent" /></div>
                    ) : (
                        Array.isArray(chats) && chats.map(chat => (
                            <div
                                key={chat.id}
                                onClick={() => setSelectedChat(chat)}
                                className={clsx("p-4 flex items-center hover:bg-white/5 cursor-pointer transition-colors border-b border-white/5 bg-opacity-20",
                                    selectedChat?.id === chat.id ? "bg-accent/10 border-l-2 border-l-accent" : ""
                                )}
                            >
                                <div className="w-12 h-12 rounded-full bg-slate-700 overflow-hidden shrink-0">
                                    {chat.avatar ? (
                                        <img src={chat.avatar} alt={chat.name || "User"} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-xs text-white">
                                            {(chat.name || "U").substring(0, 2).toUpperCase()}
                                        </div>
                                    )}
                                </div>
                                <div className="ml-3 min-w-0 flex-1">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h3 className="text-sm font-semibold text-white truncate">{chat.name || chat.id}</h3>
                                        <span className="text-xs text-text-secondary">
                                            {chat.timestamp ? new Date(chat.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                        </span>
                                    </div>
                                    <p className="text-xs text-text-secondary truncate">{chat.lastMessage || ''}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Chat Content */}
            <div className="flex-1 flex flex-col bg-background/50 relative">
                {selectedChat ? (
                    <>
                        {/* Header */}
                        <div className="p-4 border-b border-white/5 flex items-center bg-surface/30 backdrop-blur-md">
                            <div className="w-10 h-10 rounded-full bg-slate-700 overflow-hidden">
                                {selectedChat.avatar ? (
                                    <img src={selectedChat.avatar} alt={selectedChat.name || "User"} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-xs text-white">?</div>
                                )}
                            </div>
                            <div className="ml-3">
                                <h2 className="font-bold text-white">{selectedChat.name || "Unknown Contact"}</h2>
                                <p className="text-xs text-green-400">Online</p>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                            {loadingMessages ? (
                                <div className="flex justify-center mt-10"><Loader2 className="animate-spin text-accent" /></div>
                            ) : (
                                Array.isArray(messages) && messages.map((msg, idx) => (
                                    <div
                                        key={msg.id || idx}
                                        className={clsx("flex", msg.fromMe ? "justify-end" : "justify-start")}
                                    >
                                        <div className={clsx(
                                            "max-w-[70%] p-3 rounded-2xl text-sm relative",
                                            msg.fromMe
                                                ? "bg-accent text-white rounded-br-none"
                                                : "bg-[#202c33] text-white rounded-bl-none border border-white/5"
                                        )}>
                                            <p>{msg.body || ""}</p>
                                            <span className="text-[10px] opacity-60 block text-right mt-1">
                                                {msg.timestamp ? new Date(msg.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-surface/30 border-t border-white/5 backdrop-blur-md">
                            <form onSubmit={handleSend} className="flex items-center gap-2">
                                <button type="button" className="p-2 text-text-secondary hover:text-white transition-colors">
                                    <Paperclip size={20} />
                                </button>
                                <input
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    placeholder="Type a message..."
                                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent transition-colors"
                                />
                                <button
                                    type="submit"
                                    className="p-3 bg-accent rounded-xl text-white hover:bg-blue-600 transition-transform active:scale-95 disabled:opacity-50"
                                    disabled={!inputText.trim()}
                                >
                                    <Send size={20} />
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-text-secondary opacity-50">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-4">
                            <Send size={32} />
                        </div>
                        <p>Select a conversation to start chatting</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Chats;
