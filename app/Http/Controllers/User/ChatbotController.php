<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessSourceContent;
use App\Models\Chatbot;
use App\Models\Source;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ChatbotController extends Controller
{
    public function index(Request $request)
    {
        $chatbots = $request->user()->chatbots()
            ->withCount(['sources', 'conversations'])
            ->latest()
            ->paginate(10);

        return Inertia::render('Chatbots/Index', [
            'chatbots' => $chatbots,
        ]);
    }

    public function create()
    {
        return Inertia::render('Chatbots/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'welcome_message' => 'required|string|max:500',
            'appearance' => 'nullable|array',
        ]);

        $chatbot = $request->user()->chatbots()->create([
            ...$validated,
            'appearance' => $validated['appearance'] ?? [],
        ]);

        return redirect()->route('chatbots.show', $chatbot)
            ->with('message', 'Chatbot created successfully!');
    }

    public function show(Chatbot $chatbot)
    {
        $this->authorize('view', $chatbot);

        $chatbot->load(['sources' => function ($query) {
            $query->latest();
        }]);

        $stats = [
            'total_sources' => $chatbot->sources()->count(),
            'completed_sources' => $chatbot->sources()->completed()->count(),
            'pending_sources' => $chatbot->sources()->pending()->count(),
            'failed_sources' => $chatbot->sources()->failed()->count(),
            'total_conversations' => $chatbot->conversations()->count(),
            'conversations_today' => $chatbot->conversations()->whereDate('created_at', today())->count(),
        ];

        return Inertia::render('Chatbots/Show', [
            'chatbot' => $chatbot,
            'stats' => $stats,
        ]);
    }

    public function edit(Chatbot $chatbot)
    {
        $this->authorize('update', $chatbot);

        return Inertia::render('Chatbots/Edit', [
            'chatbot' => $chatbot,
        ]);
    }

    public function update(Request $request, Chatbot $chatbot)
    {
        $this->authorize('update', $chatbot);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'welcome_message' => 'required|string|max:500',
            'appearance' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        $chatbot->update($validated);

        return redirect()->route('chatbots.show', $chatbot)
            ->with('message', 'Chatbot updated successfully!');
    }

    public function destroy(Chatbot $chatbot)
    {
        $this->authorize('delete', $chatbot);

        $chatbot->delete();

        return redirect()->route('chatbots.index')
            ->with('message', 'Chatbot deleted successfully!');
    }

    public function sources(Chatbot $chatbot)
    {
        $this->authorize('view', $chatbot);

        $sources = $chatbot->sources()->latest()->paginate(15);

        return Inertia::render('Chatbots/Sources', [
            'chatbot' => $chatbot,
            'sources' => $sources,
        ]);
    }

    public function test(Chatbot $chatbot)
    {
        $this->authorize('view', $chatbot);

        return Inertia::render('Chatbots/Test', [
            'chatbot' => $chatbot,
        ]);
    }

    public function embed(Chatbot $chatbot)
    {
        $this->authorize('view', $chatbot);

        return Inertia::render('Chatbots/Embed', [
            'chatbot' => $chatbot,
        ]);
    }

    public function analytics(Chatbot $chatbot)
    {
        $this->authorize('view', $chatbot);

        $conversations = $chatbot->conversations()
            ->latest()
            ->paginate(20);

        $analytics = [
            'total_conversations' => $chatbot->conversations()->count(),
            'conversations_this_week' => $chatbot->conversations()->where('created_at', '>=', now()->subWeek())->count(),
            'conversations_this_month' => $chatbot->conversations()->where('created_at', '>=', now()->subMonth())->count(),
            'avg_daily_conversations' => $chatbot->conversations()->where('created_at', '>=', now()->subDays(30))->count() / 30,
        ];

        return Inertia::render('Chatbots/Analytics', [
            'chatbot' => $chatbot,
            'conversations' => $conversations,
            'analytics' => $analytics,
        ]);
    }

    public function storeSources(Request $request, Chatbot $chatbot)
    {
        $this->authorize('update', $chatbot);

        $validated = $request->validate([
            'type' => 'required|in:url,pdf,youtube,text',
            'title' => 'required|string|max:255',
            'url' => 'required_unless:type,text,pdf|nullable|string',
            'content' => 'required_if:type,text|nullable|string',
            'file' => 'required_if:type,pdf|nullable|file|mimes:pdf|max:10240', // 10MB max
        ]);

        $sourceData = [
            'chatbot_id' => $chatbot->id,
            'type' => $validated['type'],
            'title' => $validated['title'],
            'status' => 'pending',
        ];

        if ($validated['type'] === 'pdf' && $request->hasFile('file')) {
            $file = $request->file('file');
            $path = $file->store('pdfs', 'local');
            $sourceData['url'] = $path;
            $sourceData['content'] = ''; // Will be extracted by job
        } elseif ($validated['type'] === 'text') {
            $sourceData['content'] = $validated['content'];
        } else {
            $sourceData['url'] = $validated['url'];
            $sourceData['content'] = ''; // Will be extracted by job
        }

        $source = Source::create($sourceData);

        // Dispatch job to process the source
        ProcessSourceContent::dispatch($source);

        return redirect()->route('chatbots.sources', $chatbot)
            ->with('message', 'Source added successfully and is being processed!');
    }

    public function syncSource(Request $request, Chatbot $chatbot, Source $source)
    {
        $this->authorize('update', $chatbot);

        // Re-dispatch the job to process the source
        ProcessSourceContent::dispatch($source);

        return back()->with('message', 'Source sync initiated successfully!');
    }

    public function syncAllSources(Request $request, Chatbot $chatbot)
    {
        $this->authorize('update', $chatbot);

        // Get all sources for this chatbot
        $sources = $chatbot->sources;

        foreach ($sources as $source) {
            ProcessSourceContent::dispatch($source);
        }

        return back()->with('message', "Sync initiated for all {$sources->count()} sources!");
    }

    public function embedView(Chatbot $chatbot)
    {
        // This is a public route, so we need to check if chatbot is active
        if (!$chatbot->is_active) {
            abort(404, 'Chatbot not found or inactive');
        }

        return Inertia::render('Chatbots/EmbedView', [
            'chatbot' => $chatbot,
        ]);
    }

    public function conversations(Chatbot $chatbot)
    {
        $this->authorize('view', $chatbot);

        // Get all conversations with messages
        $conversations = $chatbot->conversations()
            ->with(['messages' => function ($query) {
                $query->orderBy('created_at', 'asc');
            }])
            ->latest()
            ->paginate(20);

        return Inertia::render('Chatbots/Conversations', [
            'chatbot' => $chatbot,
            'conversations' => $conversations,
        ]);
    }
}
