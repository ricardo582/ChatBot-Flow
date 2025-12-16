import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Save, Cpu, Key, AlertCircle, CheckCircle } from 'lucide-react';
import clsx from 'clsx';

const AIConfig = () => {
    const [settings, setSettings] = useState({
        openai_key: '',
        openai_model: 'gpt-4o-mini',
        system_prompt: '',
        ai_active: false,
        ai_start_time: null
    });
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null); // 'success', 'error'

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const res = await api.get('/settings');
            setSettings({
                openai_key: res.data.openai_key || '',
                openai_model: res.data.openai_model || 'gpt-4o-mini',
                system_prompt: res.data.system_prompt || '',
                ai_active: res.data.ai_active || false,
                ai_start_time: res.data.ai_start_time || null,
                max_tokens: res.data.max_tokens || 1000
            });
        } catch (error) {
            console.error("Failed to load settings", error);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus(null);
        try {
            await api.post('/settings', settings);
            setStatus('success');
            setTimeout(() => setStatus(null), 3000);
        } catch (error) {
            setStatus('error');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 h-full overflow-y-auto">
            <h1 className="text-3xl font-bold text-white mb-2">Inteligência Artificial</h1>
            <p className="text-text-secondary mb-8">Configure o cérebro do seu bot (OpenAI).</p>

            <div className="max-w-2xl">
                <form onSubmit={handleSave} className="space-y-6">

                    {/* Prompt Section */}
                    <div className="bg-surface/30 backdrop-blur-md border border-white/5 rounded-2xl p-6">
                        <div className="flex items-center gap-3 mb-4 text-white">
                            <Cpu className="text-purple-400" />
                            <h2 className="text-lg font-semibold">Personalidade e Regras</h2>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-text-secondary">Instruções do Sistema (System Prompt)</label>
                            <textarea
                                value={settings.system_prompt}
                                onChange={(e) => setSettings({ ...settings, system_prompt: e.target.value })}
                                className="w-full h-48 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent resize-none custom-scrollbar"
                                placeholder="Você é um assistente..."
                            />
                            <p className="text-xs text-white/40">Defina aqui o comportamento, tom de voz e regras do bot.</p>
                        </div>
                    </div>

                    {/* Status Toggle */}
                    <div className="bg-surface/30 backdrop-blur-md border border-white/5 rounded-2xl p-6">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className={clsx("w-3 h-3 rounded-full animate-pulse", settings.ai_active ? "bg-green-500" : "bg-red-500")} />
                                <div>
                                    <h2 className="text-lg font-semibold text-white">Estado da IA</h2>
                                    <p className="text-sm text-text-secondary">
                                        {settings.ai_active ? "A IA está ativa e respondendo novas mensagens." : "A IA está desativada. Nenhuma mensagem será respondida."}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    const newState = !settings.ai_active;
                                    setSettings(prev => ({
                                        ...prev,
                                        ai_active: newState,
                                        ai_start_time: newState ? Math.floor(Date.now() / 1000) : prev.ai_start_time
                                    }));
                                }}
                                className={clsx(
                                    "px-6 py-3 rounded-xl font-bold transition-all",
                                    settings.ai_active
                                        ? "bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
                                        : "bg-green-500 text-white hover:bg-green-400 shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                                )}
                            >
                                {settings.ai_active ? "Parar IA" : "Iniciar IA"}
                            </button>
                        </div>
                    </div>

                    {/* Model Section */}
                    <div className="bg-surface/30 backdrop-blur-md border border-white/5 rounded-2xl p-6">
                        <div className="flex items-center gap-3 mb-4 text-white">
                            <Cpu className="text-accent" />
                            <h2 className="text-lg font-semibold">Modelo de IA</h2>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm text-text-secondary">Nome do Modelo</label>
                                <input
                                    type="text"
                                    value={settings.openai_model}
                                    onChange={(e) => setSettings({ ...settings, openai_model: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent"
                                    placeholder="gpt-4o-mini"
                                />
                                <p className="text-xs text-white/40">Ex: gpt-4o-mini, gemini-pro</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-text-secondary">Max Tokens</label>
                                <input
                                    type="number"
                                    value={settings.max_tokens || 1000}
                                    onChange={(e) => setSettings({ ...settings, max_tokens: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent"
                                    placeholder="1000"
                                />
                                <p className="text-xs text-white/40">Limite de tamanho da resposta</p>
                            </div>
                        </div>
                    </div>

                    {/* API Key Section */}
                    <div className="bg-surface/30 backdrop-blur-md border border-white/5 rounded-2xl p-6">
                        <div className="flex items-center gap-3 mb-4 text-white">
                            <Key className="text-amber-400" />
                            <h2 className="text-lg font-semibold">Credenciais</h2>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-text-secondary">OpenAI API Key (sk-...)</label>
                            <input
                                type="password"
                                value={settings.openai_key}
                                onChange={(e) => setSettings({ ...settings, openai_key: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent font-mono"
                                placeholder="sk-..."
                            />
                        </div>
                    </div>

                    {/* Action */}
                    <div className="flex items-center gap-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-accent hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all disabled:opacity-50"
                        >
                            {loading ? <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full" /> : <Save size={20} />}
                            Salvar Configuração
                        </button>

                        {status === 'success' && (
                            <span className="text-green-400 flex items-center gap-2 text-sm"><CheckCircle size={16} /> Salvo com sucesso!</span>
                        )}
                        {status === 'error' && (
                            <span className="text-red-400 flex items-center gap-2 text-sm"><AlertCircle size={16} /> Erro ao salvar.</span>
                        )}
                    </div>

                </form>
            </div>
        </div>
    );
};

export default AIConfig;
