import React from 'react';
import { Link } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import {
    DocumentTextIcon,
    ChatBubbleLeftRightIcon,
    Cog6ToothIcon,
    CodeBracketIcon,
    ChartBarIcon,
    EyeIcon
} from '@heroicons/react/24/outline';

export default function ShowChatbot({ chatbot, stats }) {
    return (
        <AppLayout title={chatbot.name}>
            <div className="px-4 py-6 sm:px-0">
                {/* Header */}
                <div className="md:flex md:items-center md:justify-between">
                    <div className="min-w-0 flex-1">
                        <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
                            {chatbot.name}
                        </h2>
                        <div className="mt-1 flex flex-col sm:mt-0 sm:flex-row sm:flex-wrap sm:space-x-6">
                            <div className="mt-2 flex items-center text-sm text-gray-500">
                                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                    chatbot.is_active
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-gray-100 text-gray-800'
                                }`}>
                                    {chatbot.is_active ? 'Active' : 'Inactive'}
                                </span>
                                <span className="ml-4">{chatbot.description}</span>
                            </div>
                        </div>
                    </div>
                    <div className="mt-4 flex md:ml-4 md:mt-0">
                        <Link
                            href={`/chatbots/${chatbot.id}/test`}
                            className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 mr-3"
                        >
                            <EyeIcon className="-ml-0.5 mr-1.5 h-5 w-5 text-gray-400" />
                            Test
                        </Link>
                        <Link
                            href={`/chatbots/${chatbot.id}/edit`}
                            className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                        >
                            <Cog6ToothIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                            Settings
                        </Link>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <DocumentTextIcon className="h-6 w-6 text-gray-400" />
                                </div>
                                <div className="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt className="text-sm font-medium text-gray-500 truncate">
                                            Total Sources
                                        </dt>
                                        <dd className="text-lg font-medium text-gray-900">
                                            {stats.total_sources}
                                        </dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <DocumentTextIcon className="h-6 w-6 text-green-400" />
                                </div>
                                <div className="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt className="text-sm font-medium text-gray-500 truncate">
                                            Processed Sources
                                        </dt>
                                        <dd className="text-lg font-medium text-gray-900">
                                            {stats.completed_sources}
                                        </dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <ChatBubbleLeftRightIcon className="h-6 w-6 text-blue-400" />
                                </div>
                                <div className="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt className="text-sm font-medium text-gray-500 truncate">
                                            Total Conversations
                                        </dt>
                                        <dd className="text-lg font-medium text-gray-900">
                                            {stats.total_conversations}
                                        </dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <ChatBubbleLeftRightIcon className="h-6 w-6 text-indigo-400" />
                                </div>
                                <div className="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt className="text-sm font-medium text-gray-500 truncate">
                                            Today's Conversations
                                        </dt>
                                        <dd className="text-lg font-medium text-gray-900">
                                            {stats.conversations_today}
                                        </dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mt-8">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                        <Link
                            href={`/chatbots/${chatbot.id}/sources`}
                            className="relative block w-full rounded-lg border border-gray-300 p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            <DocumentTextIcon className="mx-auto h-8 w-8 text-gray-400" />
                            <span className="mt-2 block text-sm font-medium text-gray-900">
                                Manage Sources
                            </span>
                            <span className="mt-1 block text-xs text-gray-500">
                                Add & manage knowledge base
                            </span>
                        </Link>

                        <Link
                            href={`/chatbots/${chatbot.id}/test`}
                            className="relative block w-full rounded-lg border border-gray-300 p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            <EyeIcon className="mx-auto h-8 w-8 text-gray-400" />
                            <span className="mt-2 block text-sm font-medium text-gray-900">
                                Test Chatbot
                            </span>
                            <span className="mt-1 block text-xs text-gray-500">
                                Test responses in sandbox
                            </span>
                        </Link>

                        <Link
                            href={`/chatbots/${chatbot.id}/embed`}
                            className="relative block w-full rounded-lg border border-gray-300 p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            <CodeBracketIcon className="mx-auto h-8 w-8 text-gray-400" />
                            <span className="mt-2 block text-sm font-medium text-gray-900">
                                Get Embed Code
                            </span>
                            <span className="mt-1 block text-xs text-gray-500">
                                Embed on your website
                            </span>
                        </Link>

                        <Link
                            href={`/chatbots/${chatbot.id}/analytics`}
                            className="relative block w-full rounded-lg border border-gray-300 p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            <ChartBarIcon className="mx-auto h-8 w-8 text-gray-400" />
                            <span className="mt-2 block text-sm font-medium text-gray-900">
                                View Analytics
                            </span>
                            <span className="mt-1 block text-xs text-gray-500">
                                Conversation insights
                            </span>
                        </Link>

                        <Link
                            href={`/chatbots/${chatbot.id}/conversations`}
                            className="relative block w-full rounded-lg border border-gray-300 p-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            <ChatBubbleLeftRightIcon className="mx-auto h-8 w-8 text-gray-400" />
                            <span className="mt-2 block text-sm font-medium text-gray-900">
                                View Conversations
                            </span>
                            <span className="mt-1 block text-xs text-gray-500">
                                Chat history management
                            </span>
                        </Link>
                    </div>
                </div>

                {/* Recent Sources */}
                {chatbot.sources && chatbot.sources.length > 0 && (
                    <div className="mt-8">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Sources</h3>
                            <Link
                                href={`/chatbots/${chatbot.id}/sources`}
                                className="text-sm text-indigo-600 hover:text-indigo-500"
                            >
                                View all sources
                            </Link>
                        </div>
                        <div className="mt-4 bg-white shadow overflow-hidden sm:rounded-md">
                            <ul className="divide-y divide-gray-200">
                                {chatbot.sources.slice(0, 5).map((source) => (
                                    <li key={source.id}>
                                        <div className="px-4 py-4 flex items-center justify-between">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0">
                                                    <DocumentTextIcon className="h-5 w-5 text-gray-400" />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {source.title}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        {source.type.charAt(0).toUpperCase() + source.type.slice(1)}
                                                        {source.url && ` • ${source.url.substring(0, 50)}...`}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    source.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                    source.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                                                    source.status === 'failed' ? 'bg-red-100 text-red-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {source.status.charAt(0).toUpperCase() + source.status.slice(1)}
                                                </span>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}