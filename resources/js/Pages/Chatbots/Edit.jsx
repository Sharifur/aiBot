import React, { useState } from 'react';
import { useForm, Link, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import { TrashIcon, SwatchIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';

export default function EditChatbot({ chatbot }) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [activeTab, setActiveTab] = useState('general');

    const { data, setData, put, processing, errors, reset } = useForm({
        name: chatbot.name || '',
        description: chatbot.description || '',
        welcome_message: chatbot.welcome_message || '',
        is_active: chatbot.is_active || false,
        appearance: {
            primary_color: chatbot.appearance?.primary_color || '#4F46E5',
            secondary_color: chatbot.appearance?.secondary_color || '#E5E7EB',
            text_color: chatbot.appearance?.text_color || '#111827',
            background_color: chatbot.appearance?.background_color || '#FFFFFF',
            border_radius: chatbot.appearance?.border_radius || '12',
            font_family: chatbot.appearance?.font_family || 'Inter',
            position: chatbot.appearance?.position || 'bottom-right',
            icon_style: chatbot.appearance?.icon_style || 'modern',
            chat_bubble_style: chatbot.appearance?.chat_bubble_style || 'rounded',
            header_text: chatbot.appearance?.header_text || chatbot.name,
            header_subtitle: chatbot.appearance?.header_subtitle || 'AI Assistant',
            show_typing_indicator: chatbot.appearance?.show_typing_indicator ?? true,
            show_timestamps: chatbot.appearance?.show_timestamps ?? false,
            enable_file_upload: chatbot.appearance?.enable_file_upload ?? false,
        }
    });

    const submit = (e) => {
        e.preventDefault();
        put(`/chatbots/${chatbot.id}`, {
            onSuccess: () => {
                router.visit(`/chatbots/${chatbot.id}`);
            }
        });
    };

    const deleteChatbot = () => {
        router.delete(`/chatbots/${chatbot.id}`, {
            onSuccess: () => {
                router.visit('/chatbots');
            }
        });
    };

    const tabs = [
        { id: 'general', name: 'General Settings', icon: ChatBubbleLeftRightIcon },
        { id: 'appearance', name: 'Appearance', icon: SwatchIcon },
    ];

    const fontOptions = [
        { value: 'Inter', label: 'Inter' },
        { value: 'Arial', label: 'Arial' },
        { value: 'Helvetica', label: 'Helvetica' },
        { value: 'Georgia', label: 'Georgia' },
        { value: 'Times New Roman', label: 'Times New Roman' },
    ];

    const positionOptions = [
        { value: 'bottom-right', label: 'Bottom Right' },
        { value: 'bottom-left', label: 'Bottom Left' },
        { value: 'top-right', label: 'Top Right' },
        { value: 'top-left', label: 'Top Left' },
    ];

    return (
        <AppLayout title={`Edit - ${chatbot.name}`}>
            <div className="px-4 py-6 sm:px-0">
                <div className="md:flex md:items-center md:justify-between">
                    <div className="min-w-0 flex-1">
                        <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
                            Edit {chatbot.name}
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Customize your chatbot settings and appearance. See live preview on the right.
                        </p>
                    </div>
                    <div className="mt-4 flex md:ml-4 md:mt-0 space-x-3">
                        <button
                            onClick={() => setShowDeleteModal(true)}
                            className="inline-flex items-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500"
                        >
                            <TrashIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                            Delete
                        </button>
                        <Link
                            href={`/chatbots/${chatbot.id}`}
                            className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                        >
                            Cancel
                        </Link>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mt-8">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                                            activeTab === tab.id
                                                ? 'border-indigo-500 text-indigo-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <Icon className="mr-2 h-5 w-5" />
                                        {tab.name}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>

                <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Side - Form */}
                    <div>
                        <form onSubmit={submit}>
                            {activeTab === 'general' && (
                        <div className="bg-white shadow sm:rounded-lg">
                            <div className="px-4 py-5 sm:p-6 space-y-6">
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                        Chatbot Name
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                        placeholder="Enter chatbot name"
                                    />
                                    {errors.name && <p className="mt-2 text-sm text-red-600">{errors.name}</p>}
                                </div>

                                <div>
                                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                                        Description
                                    </label>
                                    <textarea
                                        id="description"
                                        rows={3}
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                        placeholder="Describe what your chatbot does"
                                    />
                                    {errors.description && <p className="mt-2 text-sm text-red-600">{errors.description}</p>}
                                </div>

                                <div>
                                    <label htmlFor="welcome_message" className="block text-sm font-medium text-gray-700">
                                        Welcome Message
                                    </label>
                                    <textarea
                                        id="welcome_message"
                                        rows={3}
                                        value={data.welcome_message}
                                        onChange={(e) => setData('welcome_message', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                        placeholder="Enter the welcome message users will see"
                                    />
                                    {errors.welcome_message && <p className="mt-2 text-sm text-red-600">{errors.welcome_message}</p>}
                                </div>

                                <div>
                                    <div className="flex items-center">
                                        <input
                                            id="is_active"
                                            type="checkbox"
                                            checked={data.is_active}
                                            onChange={(e) => setData('is_active', e.target.checked)}
                                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                        />
                                        <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
                                            Active (users can interact with this chatbot)
                                        </label>
                                    </div>
                                    {errors.is_active && <p className="mt-2 text-sm text-red-600">{errors.is_active}</p>}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'appearance' && (
                        <div className="space-y-8">
                            {/* Colors Section */}
                            <div className="bg-white shadow sm:rounded-lg">
                                <div className="px-4 py-5 sm:p-6">
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">Colors</h3>
                                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Primary Color</label>
                                            <div className="mt-1 flex items-center space-x-3">
                                                <input
                                                    type="color"
                                                    value={data.appearance.primary_color}
                                                    onChange={(e) => setData('appearance', { ...data.appearance, primary_color: e.target.value })}
                                                    className="h-10 w-20 rounded border border-gray-300"
                                                />
                                                <input
                                                    type="text"
                                                    value={data.appearance.primary_color}
                                                    onChange={(e) => setData('appearance', { ...data.appearance, primary_color: e.target.value })}
                                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Background Color</label>
                                            <div className="mt-1 flex items-center space-x-3">
                                                <input
                                                    type="color"
                                                    value={data.appearance.background_color}
                                                    onChange={(e) => setData('appearance', { ...data.appearance, background_color: e.target.value })}
                                                    className="h-10 w-20 rounded border border-gray-300"
                                                />
                                                <input
                                                    type="text"
                                                    value={data.appearance.background_color}
                                                    onChange={(e) => setData('appearance', { ...data.appearance, background_color: e.target.value })}
                                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Text Color</label>
                                            <div className="mt-1 flex items-center space-x-3">
                                                <input
                                                    type="color"
                                                    value={data.appearance.text_color}
                                                    onChange={(e) => setData('appearance', { ...data.appearance, text_color: e.target.value })}
                                                    className="h-10 w-20 rounded border border-gray-300"
                                                />
                                                <input
                                                    type="text"
                                                    value={data.appearance.text_color}
                                                    onChange={(e) => setData('appearance', { ...data.appearance, text_color: e.target.value })}
                                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Secondary Color</label>
                                            <div className="mt-1 flex items-center space-x-3">
                                                <input
                                                    type="color"
                                                    value={data.appearance.secondary_color}
                                                    onChange={(e) => setData('appearance', { ...data.appearance, secondary_color: e.target.value })}
                                                    className="h-10 w-20 rounded border border-gray-300"
                                                />
                                                <input
                                                    type="text"
                                                    value={data.appearance.secondary_color}
                                                    onChange={(e) => setData('appearance', { ...data.appearance, secondary_color: e.target.value })}
                                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Typography & Layout */}
                            <div className="bg-white shadow sm:rounded-lg">
                                <div className="px-4 py-5 sm:p-6">
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">Typography & Layout</h3>
                                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Font Family</label>
                                            <select
                                                value={data.appearance.font_family}
                                                onChange={(e) => setData('appearance', { ...data.appearance, font_family: e.target.value })}
                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                            >
                                                {fontOptions.map((font) => (
                                                    <option key={font.value} value={font.value}>{font.label}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Position</label>
                                            <select
                                                value={data.appearance.position}
                                                onChange={(e) => setData('appearance', { ...data.appearance, position: e.target.value })}
                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                            >
                                                {positionOptions.map((position) => (
                                                    <option key={position.value} value={position.value}>{position.label}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Border Radius (px)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="50"
                                                value={data.appearance.border_radius}
                                                onChange={(e) => setData('appearance', { ...data.appearance, border_radius: e.target.value })}
                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Header Settings */}
                            <div className="bg-white shadow sm:rounded-lg">
                                <div className="px-4 py-5 sm:p-6">
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">Header Settings</h3>
                                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Header Text</label>
                                            <input
                                                type="text"
                                                value={data.appearance.header_text}
                                                onChange={(e) => setData('appearance', { ...data.appearance, header_text: e.target.value })}
                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                                placeholder="e.g., Customer Support"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Header Subtitle</label>
                                            <input
                                                type="text"
                                                value={data.appearance.header_subtitle}
                                                onChange={(e) => setData('appearance', { ...data.appearance, header_subtitle: e.target.value })}
                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                                placeholder="e.g., AI Assistant"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Features */}
                            <div className="bg-white shadow sm:rounded-lg">
                                <div className="px-4 py-5 sm:p-6">
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">Features</h3>
                                    <div className="space-y-4">
                                        <div className="flex items-center">
                                            <input
                                                id="show_typing_indicator"
                                                type="checkbox"
                                                checked={data.appearance.show_typing_indicator}
                                                onChange={(e) => setData('appearance', { ...data.appearance, show_typing_indicator: e.target.checked })}
                                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                            />
                                            <label htmlFor="show_typing_indicator" className="ml-2 block text-sm text-gray-900">
                                                Show typing indicator
                                            </label>
                                        </div>

                                        <div className="flex items-center">
                                            <input
                                                id="show_timestamps"
                                                type="checkbox"
                                                checked={data.appearance.show_timestamps}
                                                onChange={(e) => setData('appearance', { ...data.appearance, show_timestamps: e.target.checked })}
                                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                            />
                                            <label htmlFor="show_timestamps" className="ml-2 block text-sm text-gray-900">
                                                Show message timestamps
                                            </label>
                                        </div>

                                        <div className="flex items-center">
                                            <input
                                                id="enable_file_upload"
                                                type="checkbox"
                                                checked={data.appearance.enable_file_upload}
                                                onChange={(e) => setData('appearance', { ...data.appearance, enable_file_upload: e.target.checked })}
                                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                            />
                                            <label htmlFor="enable_file_upload" className="ml-2 block text-sm text-gray-900">
                                                Enable file uploads (coming soon)
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                            {/* Submit Button */}
                            <div className="mt-8 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
                                >
                                    {processing ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Right Side - Live Preview */}
                    <div className="lg:sticky lg:top-8">
                        <div className="bg-white shadow sm:rounded-lg p-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-6">Live Preview</h3>

                            {/* Preview Container */}
                            <div className="bg-gray-100 rounded-lg p-4 min-h-[500px] relative">
                                {/* Chat Widget Preview */}
                                <div className="absolute bottom-4 right-4">
                                    <div
                                        className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg cursor-pointer hover:scale-110 transition-transform"
                                        style={{
                                            backgroundColor: data.appearance.primary_color,
                                            borderRadius: `${data.appearance.border_radius}px`
                                        }}
                                    >
                                        <ChatBubbleLeftRightIcon className="w-7 h-7" />
                                    </div>
                                </div>

                                {/* Chat Interface Preview */}
                                <div
                                    className="bg-white rounded-lg shadow-xl w-80 h-96 mx-auto flex flex-col overflow-hidden"
                                    style={{
                                        borderRadius: `${data.appearance.border_radius}px`
                                    }}
                                >
                                    {/* Header */}
                                    <div
                                        className="p-4 text-white"
                                        style={{ backgroundColor: data.appearance.primary_color }}
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                                <span className="text-sm">🤖</span>
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-sm">{data.appearance.header_text}</h4>
                                                <p className="text-xs opacity-90">{data.appearance.header_subtitle}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Messages Preview */}
                                    <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                                        {/* Bot Message */}
                                        <div className="flex items-start space-x-2">
                                            <div
                                                className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                                                style={{ backgroundColor: data.appearance.primary_color }}
                                            >
                                                <span className="text-white text-xs">🤖</span>
                                            </div>
                                            <div
                                                className="rounded-lg px-3 py-2 text-sm max-w-xs"
                                                style={{
                                                    backgroundColor: data.appearance.secondary_color,
                                                    color: data.appearance.text_color
                                                }}
                                            >
                                                {data.welcome_message || "Hello! How can I help you today?"}
                                            </div>
                                        </div>

                                        {/* User Message */}
                                        <div className="flex items-start space-x-2 justify-end">
                                            <div
                                                className="rounded-lg px-3 py-2 text-sm text-white"
                                                style={{ backgroundColor: data.appearance.primary_color }}
                                            >
                                                Can you help me?
                                            </div>
                                            <div className="w-6 h-6 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                                                <span className="text-white text-xs">👤</span>
                                            </div>
                                        </div>

                                        {/* Bot Response */}
                                        <div className="flex items-start space-x-2">
                                            <div
                                                className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                                                style={{ backgroundColor: data.appearance.primary_color }}
                                            >
                                                <span className="text-white text-xs">🤖</span>
                                            </div>
                                            <div
                                                className="rounded-lg px-3 py-2 text-sm max-w-xs"
                                                style={{
                                                    backgroundColor: data.appearance.secondary_color,
                                                    color: data.appearance.text_color
                                                }}
                                            >
                                                I'd be happy to help! What do you need assistance with?
                                            </div>
                                        </div>
                                    </div>

                                    {/* Input Preview */}
                                    <div className="p-3 border-t border-gray-200">
                                        <div className="flex items-center space-x-2">
                                            <div className="flex-1">
                                                <div
                                                    className="px-3 py-2 bg-gray-50 rounded-full text-sm text-gray-500"
                                                    style={{ fontFamily: data.appearance.font_family }}
                                                >
                                                    Ask me anything...
                                                </div>
                                            </div>
                                            <div
                                                className="w-8 h-8 rounded-full flex items-center justify-center"
                                                style={{ backgroundColor: data.appearance.primary_color }}
                                            >
                                                <span className="text-white text-xs">➤</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Settings Preview Info */}
                                <div className="mt-4 text-xs text-gray-500 space-y-1">
                                    <div>Font: {data.appearance.font_family}</div>
                                    <div>Position: {data.appearance.position}</div>
                                    <div>Border Radius: {data.appearance.border_radius}px</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Delete Modal */}
                {showDeleteModal && (
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                            <div className="flex items-center">
                                <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100">
                                    <TrashIcon className="h-6 w-6 text-red-600" />
                                </div>
                            </div>
                            <div className="mt-3 text-center">
                                <h3 className="text-lg font-semibold text-gray-900">Delete Chatbot</h3>
                                <div className="mt-2">
                                    <p className="text-sm text-gray-500">
                                        Are you sure you want to delete "{chatbot.name}"? This action cannot be undone.
                                        All conversations, sources, and analytics data will be permanently lost.
                                    </p>
                                </div>
                            </div>
                            <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                                <button
                                    onClick={deleteChatbot}
                                    className="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:col-start-2"
                                >
                                    Delete
                                </button>
                                <button
                                    onClick={() => setShowDeleteModal(false)}
                                    className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:col-start-1 sm:mt-0"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}