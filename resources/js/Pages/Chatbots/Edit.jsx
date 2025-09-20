import React, { useState, useEffect } from 'react';
import { useForm, Link, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import { TrashIcon, SwatchIcon, ChatBubbleLeftRightIcon, UserGroupIcon, MicrophoneIcon, LinkIcon, ArrowLeftIcon, PhoneIcon } from '@heroicons/react/24/outline';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function EditChatbot({ chatbot, flash }) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [activeTab, setActiveTab] = useState('general');
    const [customPersonas, setCustomPersonas] = useState([]);

    const { data, setData, put, processing, errors, reset } = useForm({
        name: chatbot.name || '',
        description: chatbot.description || '',
        welcome_message: chatbot.welcome_message || '',
        initial_message: chatbot.initial_message || "Hello! I'm your AI assistant for this knowledge base. I'm here to help answer questions based on the information provided. How can I assist you today?",
        is_active: chatbot.is_active || false,

        // Advanced Settings
        customer_personas: chatbot.customer_personas || [],
        brand_voice: chatbot.brand_voice || 'professional_friendly',
        integrations: chatbot.integrations || [],
        service_urls: chatbot.service_urls || [],
        contact_settings: chatbot.contact_settings || {
            whatsapp_number: '',
            phone_number: '',
            email_address: '',
            support_email: '',
            support_url: '',
            business_hours: '',
            support_message: '',
            enabled: false
        },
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

    // Initialize custom personas from existing metadata
    useEffect(() => {
        if (chatbot.metadata?.custom_personas) {
            const loadedPersonas = Object.entries(chatbot.metadata.custom_personas).map(([key, persona]) => ({
                id: key.replace('custom_', ''),
                name: persona.name,
                description: persona.description
            }));
            setCustomPersonas(loadedPersonas);
        }
    }, [chatbot.metadata]);

    const submit = (e) => {
        e.preventDefault();

        // Include custom personas in the submitted data
        const customPersonasData = customPersonas.reduce((acc, persona) => {
            if (persona.name && persona.description) {
                acc[`custom_${persona.id}`] = {
                    name: persona.name,
                    description: persona.description
                };
            }
            return acc;
        }, {});

        put(`/chatbots/${chatbot.id}`, {
            data: {
                ...data,
                custom_personas: customPersonasData
            },
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success('Chatbot settings saved successfully!');
            },
            onError: (errors) => {
                toast.error('Failed to save settings. Please check for errors and try again.');
                console.error('Validation errors:', errors);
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
        { id: 'personas', name: 'Customer Personas', icon: UserGroupIcon },
        { id: 'voice', name: 'Brand Voice', icon: MicrophoneIcon },
        { id: 'integrations', name: 'Integrations', icon: LinkIcon },
        { id: 'contact', name: 'Contact Settings', icon: PhoneIcon },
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

    const customerPersonaOptions = [
        { value: 'tech_savvy_professionals', label: 'Tech-Savvy Professionals', description: 'Experienced users who prefer detailed, technical information' },
        { value: 'business_decision_makers', label: 'Business Decision Makers', description: 'Executives and managers focused on ROI and business outcomes' },
        { value: 'small_business_owners', label: 'Small Business Owners', description: 'Entrepreneurs looking for cost-effective, easy-to-implement solutions' },
        { value: 'first_time_users', label: 'First-Time Users', description: 'New users who need guidance and simple explanations' },
        { value: 'support_seekers', label: 'Support Seekers', description: 'Users looking for help with specific problems or issues' },
        { value: 'price_conscious_buyers', label: 'Price-Conscious Buyers', description: 'Customers focused on getting the best value for their money' },
        { value: 'enterprise_customers', label: 'Enterprise Customers', description: 'Large organizations with complex requirements and compliance needs' },
        { value: 'developers', label: 'Developers', description: 'Technical implementers who need APIs, documentation, and integration details' },
    ];

    const brandVoiceOptions = [
        { value: 'professional_friendly', label: 'Professional & Friendly', description: 'Helpful, knowledgeable, and approachable' },
        { value: 'casual_conversational', label: 'Casual & Conversational', description: 'Relaxed, informal, and easy-going' },
        { value: 'expert_authoritative', label: 'Expert & Authoritative', description: 'Confident, detailed, and highly knowledgeable' },
        { value: 'supportive_empathetic', label: 'Supportive & Empathetic', description: 'Understanding, caring, and patient' },
        { value: 'concise_direct', label: 'Concise & Direct', description: 'Straight to the point, efficient communication' },
        { value: 'enthusiastic_energetic', label: 'Enthusiastic & Energetic', description: 'Positive, motivating, and engaging' },
    ];

    const integrationOptions = [
        { value: 'thrivedesk', label: 'ThriveDesk', description: 'Customer support ticketing system' },
        { value: 'wordpress', label: 'WordPress', description: 'Content management system integration' },
        { value: 'slack', label: 'Slack', description: 'Team communication platform' },
        { value: 'zapier', label: 'Zapier', description: 'Automation and workflow integration' },
        { value: 'hubspot', label: 'HubSpot', description: 'CRM and marketing platform' },
        { value: 'salesforce', label: 'Salesforce', description: 'Customer relationship management' },
        { value: 'stripe', label: 'Stripe', description: 'Payment processing integration' },
        { value: 'mailchimp', label: 'Mailchimp', description: 'Email marketing platform' },
    ];

    return (
        <AppLayout title={`Edit - ${chatbot.name}`}>
            <div className="px-4 py-6 sm:px-0">
                {/* Back Button */}
                <div className="mb-4">
                    <Link
                        href={`/chatbots/${chatbot.id}`}
                        className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
                    >
                        <ArrowLeftIcon className="-ml-1 mr-1 h-5 w-5" />
                        Back to {chatbot.name}
                    </Link>
                </div>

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

                {/* Success Message */}
                {flash?.success && (
                    <div className="mt-4 rounded-md bg-green-50 p-4">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.236 4.53L7.53 10.53a.75.75 0 00-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-green-800">
                                    {flash.success}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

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
                                    <label htmlFor="initial_message" className="block text-sm font-medium text-gray-700">
                                        Initial Chat Message
                                    </label>
                                    <textarea
                                        id="initial_message"
                                        rows={3}
                                        value={data.initial_message}
                                        onChange={(e) => setData('initial_message', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                                        placeholder="Enter the initial message shown when users start chatting"
                                    />
                                    <p className="mt-1 text-sm text-gray-500">This message will be shown as the first message when users start chatting with your bot.</p>
                                    {errors.initial_message && <p className="mt-2 text-sm text-red-600">{errors.initial_message}</p>}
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

                    {activeTab === 'personas' && (
                        <div className="bg-white shadow sm:rounded-lg">
                            <div className="px-4 py-5 sm:p-6 space-y-6">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">Customer Personas</h3>
                                    <p className="text-sm text-gray-500 mb-4">
                                        Select the types of customers your chatbot will interact with. This helps tailor responses to different audience needs.
                                    </p>

                                    {/* Default Personas */}
                                    <div className="space-y-3 mb-6">
                                        <h4 className="text-sm font-medium text-gray-900">Default Personas</h4>
                                        {customerPersonaOptions.map((persona) => (
                                            <label key={persona.value} className="relative flex items-start">
                                                <div className="flex items-center h-5">
                                                    <input
                                                        type="checkbox"
                                                        checked={data.customer_personas.includes(persona.value)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setData('customer_personas', [...data.customer_personas, persona.value]);
                                                            } else {
                                                                setData('customer_personas', data.customer_personas.filter(p => p !== persona.value));
                                                            }
                                                        }}
                                                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                </div>
                                                <div className="ml-3 text-sm">
                                                    <span className="font-medium text-gray-700">{persona.label}</span>
                                                    <p className="text-gray-500">{persona.description}</p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>

                                    {/* Custom Personas */}
                                    <div className="border-t pt-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <h4 className="text-sm font-medium text-gray-900">Custom Personas</h4>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setCustomPersonas([...customPersonas, { name: '', description: '', id: Date.now() }]);
                                                }}
                                                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                            >
                                                Add Custom Persona
                                            </button>
                                        </div>

                                        {customPersonas.length > 0 && (
                                            <div className="space-y-4">
                                                {customPersonas.map((persona, index) => (
                                                    <div key={persona.id} className="border border-gray-200 rounded-lg p-4">
                                                        <div className="space-y-3">
                                                            <div className="flex items-center justify-between">
                                                                <label className="block text-sm font-medium text-gray-700">
                                                                    Persona Name
                                                                </label>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const updatedPersonas = customPersonas.filter(p => p.id !== persona.id);
                                                                        setCustomPersonas(updatedPersonas);

                                                                        // Also remove from selected personas if it was checked
                                                                        const personaValue = `custom_${persona.id}`;
                                                                        if (data.customer_personas.includes(personaValue)) {
                                                                            setData('customer_personas', data.customer_personas.filter(p => p !== personaValue));
                                                                        }
                                                                    }}
                                                                    className="text-red-600 hover:text-red-800 text-sm"
                                                                >
                                                                    Remove
                                                                </button>
                                                            </div>
                                                            <input
                                                                type="text"
                                                                value={persona.name}
                                                                onChange={(e) => {
                                                                    const updatedPersonas = customPersonas.map(p =>
                                                                        p.id === persona.id ? { ...p, name: e.target.value } : p
                                                                    );
                                                                    setCustomPersonas(updatedPersonas);
                                                                }}
                                                                placeholder="e.g., Technical Consultants"
                                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                            />

                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-700">
                                                                    Description
                                                                </label>
                                                                <textarea
                                                                    rows={2}
                                                                    value={persona.description}
                                                                    onChange={(e) => {
                                                                        const updatedPersonas = customPersonas.map(p =>
                                                                            p.id === persona.id ? { ...p, description: e.target.value } : p
                                                                        );
                                                                        setCustomPersonas(updatedPersonas);
                                                                    }}
                                                                    placeholder="Describe the characteristics and needs of this persona..."
                                                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                                />
                                                            </div>

                                                            {persona.name && (
                                                                <label className="relative flex items-start">
                                                                    <div className="flex items-center h-5">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={data.customer_personas.includes(`custom_${persona.id}`)}
                                                                            onChange={(e) => {
                                                                                const personaValue = `custom_${persona.id}`;
                                                                                if (e.target.checked) {
                                                                                    setData('customer_personas', [...data.customer_personas, personaValue]);
                                                                                } else {
                                                                                    setData('customer_personas', data.customer_personas.filter(p => p !== personaValue));
                                                                                }
                                                                            }}
                                                                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                                        />
                                                                    </div>
                                                                    <div className="ml-3 text-sm">
                                                                        <span className="font-medium text-gray-700">Enable this custom persona</span>
                                                                    </div>
                                                                </label>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {customPersonas.length === 0 && (
                                            <p className="text-sm text-gray-500 italic">
                                                No custom personas added yet. Click "Add Custom Persona" to create your own persona types.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'voice' && (
                        <div className="bg-white shadow sm:rounded-lg">
                            <div className="px-4 py-5 sm:p-6 space-y-6">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">Brand Voice</h3>
                                    <p className="text-sm text-gray-500 mb-4">
                                        Choose the tone and style for your chatbot's responses to match your brand personality.
                                    </p>

                                    <div className="space-y-3">
                                        {brandVoiceOptions.map((voice) => (
                                            <label key={voice.value} className="relative flex items-start">
                                                <div className="flex items-center h-5">
                                                    <input
                                                        type="radio"
                                                        name="brand_voice"
                                                        value={voice.value}
                                                        checked={data.brand_voice === voice.value}
                                                        onChange={(e) => setData('brand_voice', e.target.value)}
                                                        className="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                </div>
                                                <div className="ml-3 text-sm">
                                                    <span className="font-medium text-gray-700">{voice.label}</span>
                                                    <p className="text-gray-500">{voice.description}</p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'integrations' && (
                        <div className="bg-white shadow sm:rounded-lg">
                            <div className="px-4 py-5 sm:p-6 space-y-6">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">Third-Party Integrations</h3>
                                    <p className="text-sm text-gray-500 mb-4">
                                        Connect your chatbot with external services to enhance functionality.
                                    </p>

                                    <div className="space-y-3">
                                        {integrationOptions.map((integration) => (
                                            <label key={integration.value} className="relative flex items-start">
                                                <div className="flex items-center h-5">
                                                    <input
                                                        type="checkbox"
                                                        checked={data.integrations.some(i => i.type === integration.value)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setData('integrations', [...data.integrations, { type: integration.value, enabled: true, config: {} }]);
                                                            } else {
                                                                setData('integrations', data.integrations.filter(i => i.type !== integration.value));
                                                            }
                                                        }}
                                                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                </div>
                                                <div className="ml-3 text-sm">
                                                    <span className="font-medium text-gray-700">{integration.label}</span>
                                                    <p className="text-gray-500">{integration.description}</p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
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

                    {activeTab === 'contact' && (
                        <div className="bg-white shadow sm:rounded-lg">
                            <div className="px-4 py-5 sm:p-6 space-y-6">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">Contact Settings</h3>
                                    <p className="text-sm text-gray-500 mb-4">
                                        Configure business contact information that will be shared when users request to communicate with your team.
                                    </p>

                                    {/* Enable Contact Settings */}
                                    <div className="mb-6">
                                        <label className="flex items-center">
                                            <input
                                                type="checkbox"
                                                checked={data.contact_settings.enabled}
                                                onChange={(e) => setData('contact_settings', {
                                                    ...data.contact_settings,
                                                    enabled: e.target.checked
                                                })}
                                                className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                            />
                                            <span className="ml-2 text-sm font-medium text-gray-700">
                                                Enable contact information sharing
                                            </span>
                                        </label>
                                        <p className="mt-1 text-xs text-gray-500">
                                            When enabled, your chatbot will provide this contact information when users ask to communicate with your business.
                                        </p>
                                    </div>

                                    {data.contact_settings.enabled && (
                                        <div className="space-y-4">
                                            {/* WhatsApp Number */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    WhatsApp Number
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="+1234567890"
                                                    value={data.contact_settings.whatsapp_number}
                                                    onChange={(e) => setData('contact_settings', {
                                                        ...data.contact_settings,
                                                        whatsapp_number: e.target.value
                                                    })}
                                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                />
                                                <p className="mt-1 text-xs text-gray-500">Include country code (e.g., +1234567890)</p>
                                            </div>

                                            {/* Phone Number */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Phone Number
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="+1 (555) 123-4567"
                                                    value={data.contact_settings.phone_number}
                                                    onChange={(e) => setData('contact_settings', {
                                                        ...data.contact_settings,
                                                        phone_number: e.target.value
                                                    })}
                                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                />
                                            </div>

                                            {/* Email Address */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Email Address
                                                </label>
                                                <input
                                                    type="email"
                                                    placeholder="contact@company.com"
                                                    value={data.contact_settings.email_address}
                                                    onChange={(e) => setData('contact_settings', {
                                                        ...data.contact_settings,
                                                        email_address: e.target.value
                                                    })}
                                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                />
                                                <p className="mt-1 text-xs text-gray-500">General contact email address</p>
                                            </div>

                                            {/* Support Email */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Support Email
                                                </label>
                                                <input
                                                    type="email"
                                                    placeholder="support@company.com"
                                                    value={data.contact_settings.support_email}
                                                    onChange={(e) => setData('contact_settings', {
                                                        ...data.contact_settings,
                                                        support_email: e.target.value
                                                    })}
                                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                />
                                                <p className="mt-1 text-xs text-gray-500">Dedicated support email for customer inquiries</p>
                                            </div>

                                            {/* Support URL */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Support URL
                                                </label>
                                                <input
                                                    type="url"
                                                    placeholder="https://company.com/support"
                                                    value={data.contact_settings.support_url}
                                                    onChange={(e) => setData('contact_settings', {
                                                        ...data.contact_settings,
                                                        support_url: e.target.value
                                                    })}
                                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                />
                                                <p className="mt-1 text-xs text-gray-500">Link to your help center or support portal</p>
                                            </div>

                                            {/* Business Hours */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Business Hours
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="Monday - Friday, 9:00 AM - 6:00 PM EST"
                                                    value={data.contact_settings.business_hours}
                                                    onChange={(e) => setData('contact_settings', {
                                                        ...data.contact_settings,
                                                        business_hours: e.target.value
                                                    })}
                                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                />
                                            </div>

                                            {/* Support Message */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Custom Support Message
                                                </label>
                                                <textarea
                                                    rows="3"
                                                    placeholder="Feel free to contact our support team through any of the channels below for immediate assistance."
                                                    value={data.contact_settings.support_message}
                                                    onChange={(e) => setData('contact_settings', {
                                                        ...data.contact_settings,
                                                        support_message: e.target.value
                                                    })}
                                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                />
                                                <p className="mt-1 text-xs text-gray-500">This message will be shown when users request contact information.</p>
                                            </div>

                                            {/* Contact Preview */}
                                            <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                                <h4 className="text-sm font-medium text-gray-900 mb-3">Contact Information Preview</h4>
                                                <div className="text-sm text-gray-600 space-y-2">
                                                    <p>This is how your contact information will appear to users:</p>
                                                    <div className="bg-white p-3 rounded border border-gray-200 text-sm">
                                                        {data.contact_settings.support_message && (
                                                            <p className="mb-3 text-gray-700">{data.contact_settings.support_message}</p>
                                                        )}
                                                        <div className="space-y-1">
                                                            {data.contact_settings.whatsapp_number && (
                                                                <div>📱 <strong>WhatsApp:</strong> {data.contact_settings.whatsapp_number}</div>
                                                            )}
                                                            {data.contact_settings.phone_number && (
                                                                <div>📞 <strong>Phone:</strong> {data.contact_settings.phone_number}</div>
                                                            )}
                                                            {data.contact_settings.email_address && (
                                                                <div>✉️ <strong>Email:</strong> {data.contact_settings.email_address}</div>
                                                            )}
                                                            {data.contact_settings.support_email && (
                                                                <div>🛠️ <strong>Support Email:</strong> {data.contact_settings.support_email}</div>
                                                            )}
                                                            {data.contact_settings.support_url && (
                                                                <div>🌐 <strong>Support Portal:</strong> <a href={data.contact_settings.support_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">{data.contact_settings.support_url}</a></div>
                                                            )}
                                                            {data.contact_settings.business_hours && (
                                                                <div>🕒 <strong>Business Hours:</strong> {data.contact_settings.business_hours}</div>
                                                            )}
                                                        </div>
                                                        {!data.contact_settings.whatsapp_number && !data.contact_settings.phone_number && !data.contact_settings.email_address && !data.contact_settings.support_email && !data.contact_settings.support_url && (
                                                            <p className="text-gray-500 italic">No contact information provided yet.</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                            {/* Submit Button */}
                            <div className="mt-8 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {processing ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Saving...
                                        </>
                                    ) : (
                                        'Save Changes'
                                    )}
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
                                                {data.initial_message || "Hello! I'm your AI assistant for this knowledge base. I'm here to help answer questions based on the information provided. How can I assist you today?"}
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
            {/* Toast Container */}
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />
        </AppLayout>
    );
}