// ================================
//  Chatbot WhatsApp API Server
// ================================

import pkg from "whatsapp-web.js";
const { Client, LocalAuth } = pkg;
import qrcodeTerminal from "qrcode-terminal";
import QRCode from "qrcode";
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

// Init Express & Socket.io
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*", // Allow all origins for Electron/Dev
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

// -----------------------------------
// SISTEMA DE DETECÇÃO INTELIGENTE (Mantido)
// -----------------------------------
// -----------------------------------
// CONFIGURAÇÃO AI (OpenAI + Gemini)
// -----------------------------------
import dotenv from 'dotenv';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

import fs from 'fs';
import path from 'path';

// Carregar configurações dinâmicas
const SETTINGS_FILE = 'settings.json';

function getSettings() {
    if (fs.existsSync(SETTINGS_FILE)) {
        try {
            return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
        } catch (e) {
            console.error("⚠️ settings.json inválido ou corrompido. Usando configuração padrão.");
            return {};
        }
    }
    return {};
}

function saveSettings(data) {
    const current = getSettings();
    const newSettings = { ...current, ...data };
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(newSettings, null, 2));
    return newSettings;
}

// Prompt Padrão (Fallback)
const DEFAULT_SYSTEM_PROMPT = `
Você é um assistente virtual útil e amigável.
Responda de forma clara, educada e completa.
Se o usuário perguntar sobre produtos (Skate/Vans), aja como um vendedor especialista.
Caso contrário, converse naturalmente sobre o assunto abordado.
`;

// Função para falar com a IA (Híbrida)
async function processarComIA(mensagem, contatoNome) {
    const settings = getSettings();
    const apiKey = settings.openai_key || process.env.OPENAI_API_KEY;
    const model = settings.openai_model || process.env.OPENAI_MODEL || "gpt-4o-mini";
    const systemPrompt = settings.system_prompt || DEFAULT_SYSTEM_PROMPT;
    const maxTokens = parseInt(settings.max_tokens) || 1000; // Default 1000

    // INSTRUÇÃO DINÂMICA DE TAMANHO + COMPORTAMENTO
    // Isso ajuda a IA a "planejar" o tamanho da resposta para não ser cortada e garante que ela responda a pergunta
    const tokenInstruction = `
    
[SISTEMA - REGRAS TÉCNICAS E DE COMPORTAMENTO]
1. O limite máximo de tokens é ${maxTokens}. Planeje sua resposta para caber RIGOROSAMENTE aqui. Não corte a frase.
2. IMPORTANTE: Se o System Prompt pedir para você usar uma saudação específica (ex: "chame de cachorro"), você deve fazer a saudação E LOGO EM SEGUIDA responder o que o usuário perguntou.
   NÃO fale apenas a saudação. O objetivo principal é responder o usuário, mantendo a persona definida.
   Exemplo correto: "E aí cachorro! A guerra começou em 1939..."
   Exemplo errado: "E aí cachorro!" (e parar por aí).
`;

    const finalSystemPrompt = systemPrompt + tokenInstruction;

    if (!apiKey) {
        console.error("❌ Erro: Nenhuma API Key configurada.");
        return "Estou em manutenção (sem cérebro configurado).";
    }

    try {
        // LÓGICA GOOGLE GEMINI
        if (model.toLowerCase().includes("gemini")) {
            const genAI = new GoogleGenerativeAI(apiKey);
            // Mapeia nomes comuns para o modelo real se necessário, ou usa o que vier
            // ex: 'gemini' -> 'gemini-pro'
            // O modelo 'gemini-1.5-flash' deu erro de 404, então vamos usar 'gemini-pro' como fallback mais seguro
            const modelName = model.includes("-") ? model : "gemini-pro";

            const aiModel = genAI.getGenerativeModel({
                model: modelName,
                systemInstruction: finalSystemPrompt
            });

            const chat = aiModel.startChat({
                history: [],
                generationConfig: {
                    maxOutputTokens: maxTokens,
                },
            });

            const result = await chat.sendMessage(`Cliente (${contatoNome}): ${mensagem}`);
            return result.response.text();
        }

        // LÓGICA OPENAI (Padrão)
        else {
            const dynamicAI = new OpenAI({ apiKey });
            const completion = await dynamicAI.chat.completions.create({
                model: model,
                messages: [
                    { role: "system", content: finalSystemPrompt },
                    { role: "user", content: `Cliente (${contatoNome}): ${mensagem}` }
                ],
                max_tokens: maxTokens,
            });
            return completion.choices[0].message.content;
        }

    } catch (error) {
        // Melhoria no Log de Erros
        console.error("\n❌ ERRO CRÍTICO NA IA:");
        console.error("📅 Data:", new Date().toISOString());
        console.error("🐛 Mensagem:", error.message);

        if (error.response) {
            console.error("📥 Response Data:", JSON.stringify(error.response.data || error.response, null, 2));
        }

        // Tenta logar propriedades escondidas do erro (para Gemini/Axios)
        try {
            console.error("🔍 Detalhes JSON:", JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
        } catch (e) { /* ignore circular structure */ }

        // Diagnóstico para o usuário
        if (error.message?.includes("SAFETY") || error.message?.includes("blocked")) {
            return "🚫 A IA bloqueou esta resposta por motivos de segurança (Filtro de Conteúdo).";
        }

        if (error.message?.includes("429")) {
            return "⏳ Estou recebendo muitas mensagens. Tente novamente em alguns segundos.";
        }

        // Retorna erro técnico simplificado para ajudar no debug
        return `⚠️ Erro na IA: ${error.message?.substring(0, 100) || "Erro desconhecido"}. Verifique o terminal para mais detalhes.`;
    }
}

// -----------------------------------
// WA CLIENT (Mensagens)
// -----------------------------------

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: ['--no-sandbox']
    }
});

let qrCodeData = null;
let clientReady = false;

client.on("qr", qr => {
    console.log("🔹 EVENT: QR RECEIVED", qr.substring(0, 20) + "...");
    qrCodeData = qr;
    qrcodeTerminal.generate(qr, { small: true });

    // Generate Buffer/DataURL for Frontend
    QRCode.toDataURL(qr, (err, url) => {
        if (!err) {
            console.log("🔹 QR Code converted to DataURL");
            io.emit('qr', url);
        } else {
            console.error("❌ Error generating QR DataURL:", err);
        }
    });
});

client.on("ready", () => {
    console.log("✅ EVENT: CLIENT READY");
    console.log("🤖 Chatbot conectado e pronto!");
    clientReady = true;
    qrCodeData = null;
    io.emit('ready', { status: 'CONNECTED', user: client.info.wid });
});

client.on("auth_failure", msg => {
    console.error("❌ EVENT: AUTH FAILURE", msg);
});

client.on("disconnected", (reason) => {
    console.log("⚠️ EVENT: DISCONNECTED", reason);
    clientReady = false;
    io.emit('disconnected', reason);
});

// ESCUTAR MENSAGENS ENVIADAS (pelo Bot ou pelo Celular)
client.on("message_create", async msg => {
    // Só queremos processar as mensagens enviadas POR NÓS (fromMe)
    // As recebidas (from others) já são tratadas no evento 'message'
    if (!msg.fromMe) return;

    // Emite para o Frontend atualizar a tela
    io.emit('message', {
        id: msg.id.id,
        body: msg.body,
        from: msg.from, // Note: for outgoing, 'from' is usually my ID, 'to' is the chat ID
        to: msg.to,
        fromMe: true,
        timestamp: msg.timestamp,
        // Não precisamos de sender info detalhado para msg nossa
    });

    console.log(`📤 Mensagem Enviada: ${msg.body}`);
});

client.on("message", async msg => {
    const texto = msg.body;
    const chat = await msg.getChat();

    let contact = {};
    try {
        contact = await msg.getContact();
    } catch (e) {
        console.error("Error getting contact:", e.message);
        contact = { pushname: "Unknown", number: "Unknown" };
    }

    const nomeContato = contact.pushname || contact.name || "Cliente";

    // Log e Emissão para Frontend (Mantido)
    const mediaUrl = contact.getProfilePicUrl ? await contact.getProfilePicUrl().catch(() => null) : null;

    io.emit('message', {
        id: msg.id.id,
        body: msg.body,
        from: msg.from,
        sender: {
            name: nomeContato,
            avatar: mediaUrl
        },
        timestamp: msg.timestamp
    });

    console.log(`📩 Mensagem de ${nomeContato}: ${texto}`);

    if (msg.fromMe) return; // Ignore own messages

    // --- NOVA LÓGICA COM IA ---
    // Delay simulado para parecer humano (digitando...)
    chat.sendStateTyping();

    // Processa com GPT
    const respostaIA = await processarComIA(texto, nomeContato);

    // Envia resposta
    setTimeout(async () => {
        await msg.reply(respostaIA);
        chat.clearState();
    }, 2000); // 2 segundos de delay
});

// -----------------------------------
// API ROUTES
// -----------------------------------

// Get current status
app.get('/api/status', async (req, res) => {
    if (clientReady) {
        res.json({ status: 'CONNECTED', info: client.info });
    } else {
        res.json({ status: 'DISCONNECTED', qr: qrCodeData });
    }
});

// Get recent chats
app.get('/api/chats', async (req, res) => {
    console.log("📥 API: /api/chats requested");
    if (!clientReady) {
        console.log("❌ Client not ready");
        return res.status(503).json({ error: 'Client not ready' });
    }
    try {
        const chats = await client.getChats();
        console.log(`✅ Found ${chats.length} chats`);
        const formatted = await Promise.all(chats.map(async chat => {
            let contact = {};
            try {
                contact = await chat.getContact();
            } catch (err) {
                // Ignore contact fetch error
            }
            return {
                id: chat.id._serialized,
                name: chat.name || contact.pushname || contact.number || "Unknown",
                unreadCount: chat.unreadCount,
                lastMessage: chat.lastMessage ? chat.lastMessage.body : '',
                timestamp: chat.timestamp,
                avatar: contact.getProfilePicUrl ? await contact.getProfilePicUrl().catch(() => null) : null
            }
        }));
        res.json(formatted.slice(0, 20)); // Limit to 20 for now
    } catch (e) {
        console.error("❌ Error fetching chats:", e);
        res.status(500).json({ error: e.message });
    }
});

// Get messages for a specific chat
app.get('/api/chats/:id/messages', async (req, res) => {
    if (!clientReady) return res.status(503).json({ error: 'Client not ready' });
    const { id } = req.params;
    const { limit = 20 } = req.query;
    try {
        const chat = await client.getChatById(id);
        const messages = await chat.fetchMessages({ limit: Number(limit) });
        const formatted = messages.map(msg => ({
            id: msg.id.id,
            body: msg.body,
            fromMe: msg.fromMe,
            timestamp: msg.timestamp,
            ack: msg.ack
        }));
        res.json(formatted);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// -----------------------------------
// SETTINGS API
// -----------------------------------
app.get('/api/settings', (req, res) => {
    res.json(getSettings());
});

app.post('/api/settings', (req, res) => {
    const updated = saveSettings(req.body);
    res.json({ success: true, settings: updated });
});

app.post('/api/send', async (req, res) => {
    if (!clientReady) return res.status(503).json({ error: 'Client not ready' });
    const { chatId, message } = req.body;
    try {
        await client.sendMessage(chatId, message);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

client.initialize();

const PORT = 3001;
httpServer.listen(PORT, () => {
    console.log(`🚀 API Server running on http://localhost:${PORT}`);
});
