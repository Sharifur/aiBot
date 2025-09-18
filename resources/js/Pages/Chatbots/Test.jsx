import React, { useState, useRef, useEffect } from 'react';
import ChatbotLayout from '../../Layouts/ChatbotLayout';
import { PaperAirplaneIcon, HandThumbUpIcon, HandThumbDownIcon } from '@heroicons/react/24/outline';
import { HandThumbUpIcon as HandThumbUpSolidIcon, HandThumbDownIcon as HandThumbDownSolidIcon } from '@heroicons/react/24/solid';
import ReactMarkdown from 'react-markdown';

export default function TestChatbot({ chatbot }) {
    const [messages, setMessages] = useState([
        {
            id: 1,
            content: chatbot.welcome_message,
            isBot: true,
            timestamp: new Date(),
            sources: [],
            learningDataId: null,
            feedback: null
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [feedbackInput, setFeedbackInput] = useState('');
    const [showFeedbackForm, setShowFeedbackForm] = useState(null);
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
                    session_id: `test_${Date.now()}`,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                const botMessage = {
                    id: Date.now() + 1,
                    content: data.reply,
                    isBot: true,
                    timestamp: new Date(),
                    sources: data.sources || [],
                    learningDataId: data.learning_data_id || null,
                    feedback: null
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

    const handleFeedback = async (messageId, wasHelpful) => {
        const message = messages.find(m => m.id === messageId);
        if (!message || !message.learningDataId) return;

        try {
            await fetch('/api/feedback', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    learning_data_id: message.learningDataId,
                    was_helpful: wasHelpful,
                }),
            });

            setMessages(prev => prev.map(m =>
                m.id === messageId
                    ? { ...m, feedback: wasHelpful ? 'helpful' : 'not_helpful' }
                    : m
            ));
        } catch (error) {
            console.error('Failed to submit feedback:', error);
        }
    };

    const handleCorrection = async (messageId, correction) => {
        const message = messages.find(m => m.id === messageId);
        if (!message || !message.learningDataId) return;

        try {
            await fetch('/api/correction', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    learning_data_id: message.learningDataId,
                    correction: correction,
                }),
            });

            setShowFeedbackForm(null);
            setFeedbackInput('');
        } catch (error) {
            console.error('Failed to submit correction:', error);
        }
    };




    return (
        <ChatbotLayout chatbot={chatbot} title={`Test - ${chatbot.name}`}>
            <div className="flex-1 flex flex-col bg-gradient-to-br from-purple-50 via-white to-pink-50 overflow-hidden">
                {/* Fixed Header */}
                <div className="flex-shrink-0 text-center py-6 px-4">
                    <div className="relative inline-block mb-4">
                        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
                            <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                                    <span className="text-lg">🤖</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <h1 className="text-2xl font-bold text-gray-800 mb-1">
                        Hi there, {chatbot.appearance?.header_text || chatbot.name}
                    </h1>
                    <h2 className="text-lg text-gray-600">
                        How can I help you today?
                    </h2>
                </div>

                {/* Chat Area - Takes remaining space */}
                <div className="flex-1 flex flex-col px-4 pb-4 min-h-0">
                    <div className="flex-1 bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col min-h-0">

                        {/* Messages - Scrollable */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-0">
                            {messages.map((message) => (
                                <div key={message.id} className={`flex items-start space-x-3 ${message.isBot ? '' : 'flex-row-reverse space-x-reverse'}`}>
                                    {message.isBot && (
                                        <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                                            <span className="text-white text-xs">🤖</span>
                                        </div>
                                    )}
                                    {!message.isBot && (
                                        <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
                                            <span className="text-white text-xs">You</span>
                                        </div>
                                    )}

                                    <div className={`max-w-md ${message.isBot ? '' : 'text-right'}`}>
                                        <div className="text-xs text-gray-500 mb-1">
                                            {message.isBot ? chatbot.name : 'You'}
                                        </div>
                                        <div className={`rounded-2xl px-4 py-3 ${
                                            message.isBot
                                                ? 'bg-gray-100 text-gray-800'
                                                : 'bg-gray-800 text-white'
                                        }`}>
                                            {message.isBot ? (
                                                <div className="text-sm leading-relaxed">
                                                    <ReactMarkdown
                                                        components={{
                                                            p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                                                            strong: ({ children }) => <strong className="font-bold text-gray-900">{children}</strong>,
                                                            ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
                                                            ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
                                                            li: ({ children }) => <li className="text-gray-800">{children}</li>,
                                                            h1: ({ children }) => <h1 className="text-lg font-bold mb-2">{children}</h1>,
                                                            h2: ({ children }) => <h2 className="text-base font-bold mb-2">{children}</h2>,
                                                            h3: ({ children }) => <h3 className="text-sm font-bold mb-1">{children}</h3>,
                                                        }}
                                                    >
                                                        {message.content}
                                                    </ReactMarkdown>
                                                </div>
                                            ) : (
                                                <div className="text-sm leading-relaxed whitespace-pre-line">{message.content}</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {isLoading && (
                                <div className="flex items-start space-x-3">
                                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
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

                        {/* Input Area - Fixed at bottom */}
                        <div className="flex-shrink-0 border-t border-gray-200 p-6">
                            <form onSubmit={sendMessage} className="flex items-end space-x-4">
                                <div className="flex-1">
                                    <textarea
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                sendMessage(e);
                                            }
                                        }}
                                        placeholder="Ask me anything... (Shift+Enter for new line)"
                                        className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-colors text-sm resize-none min-h-[48px] max-h-32"
                                        disabled={isLoading}
                                        rows="1"
                                        style={{
                                            height: 'auto',
                                            minHeight: '48px'
                                        }}
                                        onInput={(e) => {
                                            e.target.style.height = 'auto';
                                            e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
                                        }}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={isLoading || !input.trim()}
                                    className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <PaperAirplaneIcon className="h-5 w-5" />
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </ChatbotLayout>
    );
}