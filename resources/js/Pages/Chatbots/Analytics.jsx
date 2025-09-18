import React from 'react';
import ChatbotLayout from '../../Layouts/ChatbotLayout';
import { ChatBubbleLeftRightIcon, UserIcon, CalendarIcon, ClockIcon } from '@heroicons/react/24/outline';

export default function ChatbotAnalytics({ chatbot, conversations, analytics }) {
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const stats = [
        {
            name: 'Total Conversations',
            value: analytics.total_conversations || 0,
            icon: ChatBubbleLeftRightIcon,
            color: 'text-blue-600 bg-blue-100'
        },
        {
            name: 'This Week',
            value: analytics.conversations_this_week || 0,
            icon: CalendarIcon,
            color: 'text-green-600 bg-green-100'
        },
        {
            name: 'This Month',
            value: analytics.conversations_this_month || 0,
            icon: CalendarIcon,
            color: 'text-purple-600 bg-purple-100'
        },
        {
            name: 'Daily Average',
            value: Math.round(analytics.avg_daily_conversations || 0),
            icon: ClockIcon,
            color: 'text-orange-600 bg-orange-100'
        }
    ];

    return (
        <ChatbotLayout chatbot={chatbot} title={`Analytics - ${chatbot.name}`}>
            <div className="px-4 py-6 sm:px-0">
                <div className="sm:flex sm:items-center">
                    <div className="sm:flex-auto">
                        <h1 className="text-base font-semibold leading-6 text-gray-900">
                            Analytics for {chatbot.name}
                        </h1>
                        <p className="mt-2 text-sm text-gray-700">
                            Monitor your chatbot's performance and user interactions.
                        </p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;
                        return (
                            <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
                                <div className="p-5">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <div className={`w-8 h-8 rounded-md flex items-center justify-center ${stat.color}`}>
                                                <Icon className="h-5 w-5" />
                                            </div>
                                        </div>
                                        <div className="ml-5 w-0 flex-1">
                                            <dl>
                                                <dt className="text-sm font-medium text-gray-500 truncate">
                                                    {stat.name}
                                                </dt>
                                                <dd className="text-lg font-medium text-gray-900">
                                                    {stat.value}
                                                </dd>
                                            </dl>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Recent Conversations */}
                <div className="mt-8">
                    <div className="sm:flex sm:items-center">
                        <div className="sm:flex-auto">
                            <h2 className="text-base font-semibold leading-6 text-gray-900">
                                Recent Conversations
                            </h2>
                            <p className="mt-2 text-sm text-gray-700">
                                Latest chat sessions with your chatbot.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 bg-white shadow overflow-hidden sm:rounded-md">
                        {conversations.data && conversations.data.length > 0 ? (
                            <ul className="divide-y divide-gray-200">
                                {conversations.data.map((conversation) => (
                                    <li key={conversation.id} className="px-6 py-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0">
                                                    <UserIcon className="h-6 w-6 text-gray-400" />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        Session #{conversation.session_id?.slice(-8) || 'Unknown'}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        {conversation.messages_count || 0} messages
                                                        {conversation.ip_address && ` • IP: ${conversation.ip_address}`}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {formatDate(conversation.created_at)}
                                            </div>
                                        </div>
                                        {conversation.last_message && (
                                            <div className="mt-2 ml-10">
                                                <p className="text-sm text-gray-600 truncate">
                                                    Last message: "{conversation.last_message}"
                                                </p>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center py-12">
                                <ChatBubbleLeftRightIcon className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-semibold text-gray-900">No conversations yet</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Start testing your chatbot to see analytics data.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Pagination */}
                    {conversations.links && conversations.links.length > 3 && (
                        <div className="mt-6 flex justify-center">
                            <nav className="flex space-x-2">
                                {conversations.links.map((link, index) => (
                                    <button
                                        key={index}
                                        className={`px-3 py-2 text-sm font-medium rounded-md ${
                                            link.active
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                                        } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        disabled={!link.url}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </nav>
                        </div>
                    )}
                </div>

                {/* Usage Tips */}
                <div className="mt-8 bg-blue-50 border border-blue-200 rounded-md p-4">
                    <h3 className="text-sm font-medium text-blue-900">Analytics Tips</h3>
                    <div className="mt-2 text-sm text-blue-700">
                        <ul className="list-disc list-inside space-y-1">
                            <li>Monitor conversation trends to understand user behavior</li>
                            <li>Check daily averages to identify peak usage times</li>
                            <li>Review recent conversations to improve your knowledge base</li>
                            <li>Track growth over time to measure chatbot adoption</li>
                        </ul>
                    </div>
                </div>
            </div>
        </ChatbotLayout>
    );
}