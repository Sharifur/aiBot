import React, { useState } from 'react';
import ChatbotLayout from '../../Layouts/ChatbotLayout';
import { MagnifyingGlassIcon, PhoneIcon, UserIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

export default function ChatbotConversations({ chatbot, conversations }) {
    const [selectedConversation, setSelectedConversation] = useState(conversations.data[0] || null);
    const [searchTerm, setSearchTerm] = useState('');

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    };

    const getInitials = (name) => {
        return name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U';
    };

    const filteredConversations = conversations.data.filter(conv =>
        conv.session_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conv.ip_address?.includes(searchTerm) ||
        conv.messages?.some(msg => msg.content?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <ChatbotLayout chatbot={chatbot} title={`Conversations - ${chatbot.name}`}>
            <div className="h-screen flex bg-gray-50">
                {/* Left Sidebar - Conversation List */}
                <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
                    {/* Search Bar */}
                    <div className="p-4 border-b border-gray-200">
                        <div className="relative">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-gray-100 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors text-sm"
                            />
                        </div>
                    </div>

                    {/* Conversation List */}
                    <div className="flex-1 overflow-y-auto">
                        {filteredConversations.map((conversation) => {
                            const lastMessage = conversation.messages?.[conversation.messages.length - 1];
                            const userMessage = conversation.messages?.find(msg => !msg.is_bot);
                            const userName = userMessage?.content?.split(' ')[0] || 'User';

                            return (
                                <div
                                    key={conversation.id}
                                    onClick={() => setSelectedConversation(conversation)}
                                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                                        selectedConversation?.id === conversation.id ? 'bg-blue-50 border-blue-200' : ''
                                    }`}
                                >
                                    <div className="flex items-center space-x-3">
                                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                                            <span className="text-white font-semibold text-sm">
                                                {getInitials(userName)}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <h3 className="font-semibold text-gray-900 truncate">
                                                    {userName}
                                                </h3>
                                                <span className="text-xs text-gray-500">
                                                    {formatTime(conversation.created_at)}
                                                </span>
                                            </div>
                                            <div className="flex items-center text-sm text-gray-500 mt-1">
                                                <PhoneIcon className="h-4 w-4 mr-1" />
                                                <span>{conversation.ip_address || 'Unknown IP'}</span>
                                            </div>
                                            {lastMessage && (
                                                <p className="text-sm text-gray-600 truncate mt-1">
                                                    {lastMessage.content}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {filteredConversations.length === 0 && (
                            <div className="p-8 text-center text-gray-500">
                                <UserIcon className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                                <p>No conversations found</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col">
                    {selectedConversation ? (
                        <>
                            {/* Chat Header */}
                            <div className="bg-white border-b border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                            <span className="text-white font-semibold text-sm">
                                                {getInitials(selectedConversation.messages?.find(msg => !msg.is_bot)?.content?.split(' ')[0] || 'User')}
                                            </span>
                                        </div>
                                        <div>
                                            <h2 className="font-semibold text-gray-900">
                                                {selectedConversation.messages?.find(msg => !msg.is_bot)?.content?.split(' ')[0] || 'User'}
                                            </h2>
                                            <div className="flex items-center text-sm text-gray-500">
                                                <PhoneIcon className="h-4 w-4 mr-1" />
                                                <span>{selectedConversation.ip_address || 'Unknown IP'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Chat Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                                {selectedConversation.messages?.map((message) => (
                                    <div key={message.id} className={`flex ${message.is_bot ? 'justify-start' : 'justify-end'}`}>
                                        <div className="flex items-start space-x-3 max-w-xs lg:max-w-md">
                                            {message.is_bot && (
                                                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                                                    <span className="text-white text-xs">🤖</span>
                                                </div>
                                            )}

                                            <div className={`rounded-2xl px-4 py-3 ${
                                                message.is_bot
                                                    ? 'bg-white text-gray-800 shadow-sm'
                                                    : 'bg-blue-500 text-white'
                                            }`}>
                                                <p className="text-sm leading-relaxed">{message.content}</p>
                                                <div className="flex items-center justify-between mt-2">
                                                    <span className="text-xs opacity-70">
                                                        {formatTime(message.created_at)}
                                                    </span>
                                                    {!message.is_bot && (
                                                        <span className="text-xs opacity-70">via SMS</span>
                                                    )}
                                                </div>

                                                {message.sources && message.sources.length > 0 && (
                                                    <div className="mt-3 pt-3 border-t border-gray-200">
                                                        <p className="text-xs font-medium text-gray-500 mb-2">Sources:</p>
                                                        <div className="space-y-1">
                                                            {message.sources.map((source, index) => (
                                                                <div key={index} className="text-xs text-gray-600 bg-gray-100 rounded px-2 py-1">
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

                                            {!message.is_bot && (
                                                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                                                    <span className="text-white text-xs">
                                                        {getInitials(selectedConversation.messages?.find(msg => !msg.is_bot)?.content?.split(' ')[0] || 'User')}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {selectedConversation.messages?.length === 0 && (
                                    <div className="text-center text-gray-500 py-8">
                                        <p>No messages in this conversation</p>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        /* No Conversation Selected */
                        <div className="flex-1 flex items-center justify-center bg-gray-50">
                            <div className="text-center text-gray-500">
                                <UserIcon className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No conversation selected</h3>
                                <p>Select a conversation from the list to view the chat history</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Sidebar - Contact Info */}
                {selectedConversation && (
                    <div className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
                        {/* General Info */}
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">General info</h3>
                                <ChevronUpIcon className="h-5 w-5 text-gray-400" />
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center space-x-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                        <span className="text-white font-semibold">
                                            {getInitials(selectedConversation.messages?.find(msg => !msg.is_bot)?.content?.split(' ')[0] || 'User')}
                                        </span>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-900">
                                            {selectedConversation.messages?.find(msg => !msg.is_bot)?.content?.split(' ')[0] || 'User'}
                                        </h4>
                                        <p className="text-sm text-gray-500">
                                            {selectedConversation.ip_address || 'Unknown IP'}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <h5 className="text-sm font-medium text-gray-900 mb-1">Email</h5>
                                    <p className="text-sm text-gray-600">
                                        user@example.com
                                    </p>
                                </div>

                                <div>
                                    <h5 className="text-sm font-medium text-gray-900 mb-1">Date Created</h5>
                                    <p className="text-sm text-gray-600">
                                        {formatDate(selectedConversation.created_at)} • {formatTime(selectedConversation.created_at)}
                                    </p>
                                </div>

                                <div>
                                    <h5 className="text-sm font-medium text-gray-900 mb-1">Status</h5>
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        Active User
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Notes Section */}
                        <div className="border-t border-gray-200 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">Notes</h3>
                                <ChevronUpIcon className="h-5 w-5 text-gray-400" />
                            </div>

                            <div className="space-y-3">
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-sm text-gray-700 mb-2">
                                        Customer interested in premium features. Provided demo access.
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {formatDate(selectedConversation.created_at)}
                                    </p>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-sm text-gray-700 mb-2">
                                        Follow up scheduled for next week.
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {formatDate(selectedConversation.created_at)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Additional Info */}
                        <div className="border-t border-gray-200 p-6">
                            <div className="space-y-4">
                                <div>
                                    <button className="flex items-center justify-between w-full text-left">
                                        <span className="text-lg font-semibold text-gray-900">Additional Info</span>
                                        <ChevronUpIcon className="h-5 w-5 text-gray-400 transform rotate-180" />
                                    </button>
                                </div>

                                <div>
                                    <button className="flex items-center justify-between w-full text-left">
                                        <span className="text-lg font-semibold text-gray-900">Shared Files</span>
                                        <ChevronUpIcon className="h-5 w-5 text-gray-400 transform rotate-180" />
                                    </button>
                                </div>

                                <div>
                                    <button className="flex items-center justify-between w-full text-left">
                                        <span className="text-lg font-semibold text-gray-900">Shared Links</span>
                                        <ChevronUpIcon className="h-5 w-5 text-gray-400 transform rotate-180" />
                                    </button>
                                </div>

                                <div>
                                    <button className="flex items-center justify-between w-full text-left">
                                        <span className="text-lg font-semibold text-gray-900">Documentations</span>
                                        <ChevronUpIcon className="h-5 w-5 text-gray-400 transform rotate-180" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </ChatbotLayout>
    );
}