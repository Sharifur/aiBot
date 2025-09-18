import React, { useState, useRef, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import { PaperAirplaneIcon, XMarkIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';

export default function EmbedView({ chatbot }) {
    const [messages, setMessages] = useState([
        {
            id: 1,
            content: chatbot.welcome_message || "Hello! How can I help you today?",
            isBot: true,
            timestamp: new Date(),
            sources: []
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = {
            id: Date.now(),
            content: input.trim(),
            isBot: false,
            timestamp: new Date(),
            sources: []
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    message: userMessage.content,
                    chatbot_id: chatbot.id,
                    session_id: `embed_${Date.now()}`,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                const botMessage = {
                    id: Date.now() + 1,
                    content: data.reply,
                    isBot: true,
                    timestamp: new Date(),
                    sources: data.sources || []
                };
                setMessages(prev => [...prev, botMessage]);
            } else {
                const errorMessage = {
                    id: Date.now() + 1,
                    content: data.error || 'Sorry, I encountered an error. Please try again.',
                    isBot: true,
                    timestamp: new Date(),
                    sources: []
                };
                setMessages(prev => [...prev, errorMessage]);
            }
        } catch (error) {
            const errorMessage = {
                id: Date.now() + 1,
                content: 'Sorry, I encountered a network error. Please try again.',
                isBot: true,
                timestamp: new Date(),
                sources: []
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const primaryColor = chatbot.appearance?.primary_color || '#8B5CF6';
    const backgroundColor = chatbot.appearance?.background_color || '#FFFFFF';
    const textColor = chatbot.appearance?.text_color || '#1F2937';
    const borderRadius = chatbot.appearance?.border_radius || '16';

    return (
        <>
            <Head title={`Chat with ${chatbot.name}`} />

            <div className="fixed inset-0 bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
                {/* Chat Widget (Floating Button) - Hidden when chat is open */}
                {!isOpen && (
                    <button
                        onClick={() => setIsOpen(true)}
                        className="fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center text-white font-semibold hover:scale-110 transition-all duration-300 z-50"
                        style={{
                            backgroundColor: primaryColor,
                            borderRadius: `${borderRadius}px`
                        }}
                    >
                        <ChatBubbleLeftRightIcon className="w-8 h-8" />
                    </button>
                )}

                {/* Chat Interface */}
                {isOpen && (
                    <div
                        className="fixed bottom-6 right-6 w-96 h-[600px] shadow-2xl overflow-hidden z-50 flex flex-col"
                        style={{
                            backgroundColor: backgroundColor,
                            borderRadius: `${borderRadius}px`
                        }}
                    >
                        {/* Header */}
                        <div
                            className="p-4 text-white flex items-center justify-between"
                            style={{ backgroundColor: primaryColor }}
                        >
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                    <span className="text-xl">🤖</span>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-sm">
                                        {chatbot.appearance?.header_text || chatbot.name}
                                    </h3>
                                    <p className="text-xs opacity-90">
                                        {chatbot.appearance?.header_subtitle || 'AI Assistant'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-8 h-8 rounded-full bg-white bg-opacity-20 flex items-center justify-center hover:bg-opacity-30 transition-colors"
                            >
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((message) => (
                                <div key={message.id} className={`flex items-start space-x-3 ${message.isBot ? '' : 'flex-row-reverse space-x-reverse'}`}>
                                    {message.isBot && (
                                        <div
                                            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                                            style={{ backgroundColor: primaryColor }}
                                        >
                                            <span className="text-white text-xs">🤖</span>
                                        </div>
                                    )}
                                    {!message.isBot && (
                                        <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                                            <span className="text-white text-xs">👤</span>
                                        </div>
                                    )}

                                    <div className={`max-w-xs ${message.isBot ? '' : 'text-right'}`}>
                                        <div className={`rounded-2xl px-4 py-3 ${
                                            message.isBot
                                                ? 'bg-gray-100'
                                                : 'text-white'
                                        }`}
                                        style={message.isBot ?
                                            { color: textColor } :
                                            { backgroundColor: primaryColor }
                                        }>
                                            <p className="text-sm leading-relaxed">{message.content}</p>

                                            {message.sources && message.sources.length > 0 && (
                                                <div className="mt-3 pt-3 border-t border-gray-200">
                                                    <p className="text-xs font-medium text-gray-500 mb-2">Sources:</p>
                                                    <div className="space-y-1">
                                                        {message.sources.map((source, index) => (
                                                            <div key={index} className="text-xs text-gray-600 bg-white rounded px-2 py-1">
                                                                <span className="font-medium">{source.title}</span>
                                                                {source.url && (
                                                                    <span className="text-gray-500"> • {source.type}</span>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {isLoading && (
                                <div className="flex items-start space-x-3">
                                    <div
                                        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                                        style={{ backgroundColor: primaryColor }}
                                    >
                                        <span className="text-white text-xs">🤖</span>
                                    </div>
                                    <div className="bg-gray-100 rounded-2xl px-4 py-3">
                                        <div className="flex space-x-1">
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 border-t border-gray-200">
                            <form onSubmit={sendMessage} className="flex items-center space-x-3">
                                <div className="flex-1">
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        placeholder="Do you have question?"
                                        className="w-full px-4 py-3 bg-gray-50 border-0 rounded-full focus:ring-2 focus:bg-white transition-colors text-sm"
                                        style={{
                                            focusRingColor: primaryColor,
                                            '--tw-ring-color': primaryColor
                                        }}
                                        disabled={isLoading}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={isLoading || !input.trim()}
                                    className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    <PaperAirplaneIcon className="h-5 w-5" />
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Floating Action Buttons (when chat is open) */}
                {isOpen && (
                    <div className="fixed bottom-6 left-6 flex flex-col space-y-3 z-40">
                        <button
                            className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white"
                            style={{ backgroundColor: primaryColor }}
                        >
                            <ChatBubbleLeftRightIcon className="w-6 h-6" />
                        </button>
                        <button
                            className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white"
                            style={{ backgroundColor: primaryColor }}
                        >
                            <XMarkIcon className="w-6 h-6" />
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}