import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Minus, Maximize2, Loader2 } from 'lucide-react';
import chatData from '../data/chatData.json';
import { GoogleGenAI } from '@google/genai';

// Initialize the Gemini Client
// WARNING: Putting API keys in frontend code is not recommended for production.
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'model', content: 'Hello! I am the VenbaPack Assistant, powered by Gemini AI. Ask me anything about our products, contact info, or manufacturing details!' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const messagesEndRef = useRef(null);

    // Auto-scroll to bottom of messages
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen, isMinimized]);

    // Handle Closing and resetting chat
    const handleClose = (e) => {
        if (e) e.stopPropagation();
        setIsOpen(false);
        setIsMinimized(false);
        setMessages([
            { role: 'model', content: 'Hello! I am the VenbaPack Assistant, powered by Gemini AI. Ask me anything about our products, contact info, or manufacturing details!' }
        ]);
        setInputValue('');
        setIsGenerating(false);
    };

    // The function to call Gemini
    const callGemini = async (userText) => {
        setIsGenerating(true);
        try {
            // Build the system instructions using the JSON data
            const systemInstruction = `You are an intelligent routing assistant for VenbaPack Industries.

You will receive:
1. A list of company knowledge data in JSON format.
2. A user question.

Your task:

Step 1:
Check whether the user question matches any of the company JSON entries using:
- keywords
- meaning similarity
- related intent

Step 2:
If the question clearly relates to any company JSON entry,
THEN:
- Respond ONLY with the corresponding "answer" field from the matched JSON.
- Do not modify or rephrase it.
- Do not add extra explanation.

Step 3:
If the question does NOT match any company JSON entry,
THEN:
- Ignore the company JSON.
- Respond normally as a general helpful AI assistant.

Important Rules:
- Greetings like "hi", "hello", "hey" should be treated as normal conversation and answered normally.
- Programming questions or unrelated topics should be answered normally.
- Only use company JSON answers when there is a clear and strong match.
- Do not force a match.
- Do not mention JSON or internal logic in your response.

Here is the company knowledge data in JSON format:
${JSON.stringify(chatData)}`;

            // Format previous history for Gemini SDK
            const history = messages.map(msg => ({
                role: msg.role === 'model' ? 'model' : 'user',
                parts: [{ text: msg.content }]
            }));

            // Add the new user message to history
            history.push({
                role: 'user',
                parts: [{ text: userText }]
            });

            // Call the Gemini 2.5 Flash model
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: history,
                config: {
                    systemInstruction: systemInstruction,
                    temperature: 0.2 // Keep answers relatively deterministic and factual based on the JSON
                }
            });

            const replyText = response.text || "I am currently experiencing technical difficulties. Please try again later.";
            setMessages(prev => [...prev, { role: 'model', content: replyText }]);

        } catch (error) {
            console.error("Gemini API Error:", error);
            setMessages(prev => [...prev, { role: 'model', content: "The VenbaPack AI assistant is currently unavailable. For immediate support, please reach out to us directly. Phone: +91 63740 41209 Email: getpack@venbapack.com, Our team will respond promptly during business hours." }]);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        const trimmedInput = inputValue.trim();
        if (!trimmedInput || isGenerating) return;

        // Add user message to UI immediately
        setMessages(prev => [...prev, { role: 'user', content: trimmedInput }]);
        setInputValue('');

        // Trigger Gemini API
        await callGemini(trimmedInput);
    };

    // When fully closed, just show the floating button
    if (!isOpen) {
        return (
            <button
                onClick={() => { setIsOpen(true); setIsMinimized(false); }}
                className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full shadow-2xl shadow-blue-500/30 flex items-center justify-center transition-transform hover:scale-105 z-[9999]"
                aria-label="Open Chat"
            >
                <MessageSquare className="w-6 h-6" />
                {/* Gemini Sparkle Indicator */}
                <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-yellow-400 rounded-full border-2 border-white animate-pulse" />
            </button>
        );
    }

    // When minimized, show a small bar
    if (isMinimized) {
        return (
            <div className="fixed bottom-6 right-6 w-72 bg-white rounded-t-xl rounded-b-lg shadow-2xl border border-slate-200 z-[9999] overflow-hidden flex items-center justify-between p-3 cursor-pointer"
                onClick={() => setIsMinimized(false)}>
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                        <MessageSquare className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-slate-800 text-sm">VenbaPack AI</span>
                </div>
                <div className="flex items-center gap-1">
                    <button onClick={(e) => { e.stopPropagation(); setIsMinimized(false); }} className="p-1 text-slate-400 hover:text-blue-600">
                        <Maximize2 className="w-4 h-4" />
                    </button>
                    <button onClick={handleClose} className="p-1 text-slate-400 hover:text-red-500">
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>
        );
    }

    // Fully Open Chat Window
    return (
        <div className="fixed bottom-6 right-6 w-[350px] sm:w-[380px] h-[500px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 z-[9999] flex flex-col overflow-hidden">

            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <MessageSquare className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-base leading-tight">VenbaPack Assistant</h3>
                        <p className="text-white/80 text-xs flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span> Powered by Venbapack
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button onClick={() => setIsMinimized(true)} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
                        <Minus className="w-5 h-5" />
                    </button>
                    <button onClick={handleClose} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors hover:text-red-300">
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 relative">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div
                            className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm ${msg.role === 'user'
                                ? 'bg-blue-600 text-white rounded-tr-sm'
                                : 'bg-white border border-slate-100 text-slate-700 rounded-tl-sm'
                                }`}
                        >
                            {/* Simple text formatting to handle basic newlines */}
                            {msg.content.split('\n').map((line, i) => (
                                <React.Fragment key={i}>
                                    {line}
                                    {i !== msg.content.split('\n').length - 1 && <br />}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                ))}

                {/* Generating / Typing Indicator */}
                {isGenerating && (
                    <div className="flex justify-start">
                        <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-sm px-4 py-3.5 shadow-sm flex items-center gap-2">
                            <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                            <span className="text-xs text-slate-500 font-medium">Gemini is thinking...</span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-slate-100 shrink-0">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Ask me anything..."
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:opacity-50 disabled:bg-slate-100"
                        disabled={isGenerating}
                    />
                    <button
                        type="submit"
                        disabled={!inputValue.trim() || isGenerating}
                        className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0 shadow-md shadow-indigo-500/20"
                    >
                        <Send className="w-4 h-4 ml-0.5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chatbot;
