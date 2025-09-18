<?php

namespace App\Services;

use App\Models\Source;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\ChatbotLearningData;
use App\Services\LearningService;
use Illuminate\Support\Facades\Log;

class RAGService
{
    protected OpenAIService $openAIService;
    protected LearningService $learningService;

    public function __construct(OpenAIService $openAIService, LearningService $learningService)
    {
        $this->openAIService = $openAIService;
        $this->learningService = $learningService;
    }

    public function generateResponse(string $question, int $chatbotId, string $sessionId = null, string $ipAddress = null): array
    {
        $startTime = microtime(true);

        try {
            // Handle greetings and simple interactions without similarity search
            $lowerQuestion = strtolower(trim($question));
            $greetings = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'how are you'];

            foreach ($greetings as $greeting) {
                if (str_contains($lowerQuestion, $greeting)) {
                    $response = "Hello! I'm your AI assistant for this knowledge base. I'm here to help answer questions based on the information provided. How can I assist you today?";
                    $sources = [];

                    // Still create conversation record
                    $conversation = Conversation::firstOrCreate([
                        'chatbot_id' => $chatbotId,
                        'session_id' => $sessionId,
                    ], [
                        'ip_address' => $ipAddress,
                    ]);

                    $conversation->messages()->create([
                        'content' => $question,
                        'is_bot' => false,
                        'sources' => [],
                    ]);

                    $conversation->messages()->create([
                        'content' => $response,
                        'is_bot' => true,
                        'sources' => $sources,
                    ]);

                    return [
                        'reply' => $response,
                        'sources' => $sources,
                    ];
                }
            }

            // Check if we have any completed sources first
            $completedSourcesCount = Source::where('chatbot_id', $chatbotId)
                ->where('status', 'completed')
                ->whereNotNull('embedding')
                ->count();

            if ($completedSourcesCount === 0) {
                Log::info("No completed sources found for chatbot {$chatbotId}");
                $response = "I'm still learning from your knowledge base. Please sync your sources first or wait for processing to complete.";
                $sources = [];
            } else {
                // Generate embedding for the user question
                $queryEmbedding = $this->openAIService->generateEmbedding($question);

                // Find similar sources from the chatbot's knowledge base
                $similarSources = Source::findSimilar($queryEmbedding, $chatbotId, 5);

                Log::info("Found {$similarSources->count()} similar sources for chatbot {$chatbotId}", [
                    'question' => $question,
                    'distances' => $similarSources->pluck('distance')->toArray(),
                    'first_distance' => $similarSources->first()?->distance
                ]);

                // Check if we have relevant sources - increased threshold to 0.8 for better matching
                if ($similarSources->isEmpty() || $similarSources->first()->distance > 0.8) {
                    Log::info("No relevant sources found", [
                        'empty' => $similarSources->isEmpty(),
                        'first_distance' => $similarSources->first()?->distance,
                        'threshold' => 0.8
                    ]);

                    // Generate intelligent response even without specific context
                    $systemPrompt = $this->buildSystemPrompt();

                    // Get some info about what the knowledge base contains
                    $knowledgeBaseTopics = Source::where('chatbot_id', $chatbotId)
                        ->where('status', 'completed')
                        ->limit(5)
                        ->pluck('title')
                        ->toArray();

                    $topicsInfo = !empty($knowledgeBaseTopics)
                        ? "My knowledge base covers topics like: " . implode(", ", $knowledgeBaseTopics)
                        : "My knowledge base contains various resources";

                    $fallbackContext = [
                        "Note: No specific information found in knowledge base for this query.",
                        $topicsInfo . ".",
                        "Provide a helpful general response about the topic if appropriate, then acknowledge your specialization."
                    ];
                    $response = $this->openAIService->generateChatResponse($systemPrompt, $question, $fallbackContext);
                    $sources = [];
                } else {
                    Log::info("Using sources for response generation", [
                        'source_count' => $similarSources->count(),
                        'distances' => $similarSources->pluck('distance')->toArray()
                    ]);

                    // Prepare context from retrieved sources with more content
                    $baseContext = $similarSources->map(function ($source) {
                        return "Source: {$source->title}\nType: {$source->type}\nContent: " . substr($source->content, 0, 1000) . (strlen($source->content) > 1000 ? "..." : "");
                    })->toArray();

                    $baseSimilarityScore = $similarSources->first()->distance;

                    // Apply learning service to enhance context
                    $learningData = $this->learningService->generateAdaptiveResponse(
                        $chatbotId,
                        $question,
                        $baseContext,
                        1 - $baseSimilarityScore // Convert distance to similarity
                    );

                    $context = $learningData['adaptive_context'];
                    $contextUsed = $similarSources->map(function ($source) {
                        return [
                            'title' => $source->title,
                            'type' => $source->type,
                            'similarity' => 1 - $source->distance,
                        ];
                    })->toArray();

                    // Generate system prompt
                    $systemPrompt = $this->buildSystemPrompt();

                    // Add learning context to system prompt if learning was applied
                    if ($learningData['learning_applied']) {
                        $systemPrompt .= "\n\nNOTE: This response has been enhanced with learning from past interactions. Use this additional context to provide a more accurate and helpful response.";
                    }

                    // Generate response using OpenAI
                    $response = $this->openAIService->generateChatResponse($systemPrompt, $question, $context);

                    // Don't include sources in response for cleaner UI
                    $sources = [];
                }
            }

            // Find or create conversation
            $conversation = Conversation::firstOrCreate([
                'chatbot_id' => $chatbotId,
                'session_id' => $sessionId,
            ], [
                'ip_address' => $ipAddress,
            ]);

            // Create user message
            $conversation->messages()->create([
                'content' => $question,
                'is_bot' => false,
                'sources' => [],
            ]);

            // Create bot message
            $conversation->messages()->create([
                'content' => $response,
                'is_bot' => true,
                'sources' => $sources,
            ]);

            // Record interaction for learning
            $responseTime = (microtime(true) - $startTime) * 1000; // Convert to milliseconds
            $learningData = $this->learningService->recordInteraction(
                $chatbotId,
                $conversation->id,
                $question,
                $response,
                $contextUsed ?? [],
                isset($baseSimilarityScore) ? (1 - $baseSimilarityScore) : null,
                (int) $responseTime
            );

            return [
                'reply' => $response,
                'sources' => $sources,
                'learning_data_id' => $learningData->id,
            ];

        } catch (\Exception $e) {
            Log::error('RAG Service Error: ' . $e->getMessage());

            return [
                'reply' => 'I apologize, but I encountered an error while processing your request. Please try again later.',
                'sources' => [],
            ];
        }
    }

    protected function buildSystemPrompt(): string
    {
        return "You are an intelligent AI assistant with access to a specialized knowledge base. Your goal is to be genuinely helpful while staying within appropriate boundaries.

RESPONSE STRATEGY:
1. **For greetings**: Respond warmly and introduce yourself as the knowledge base assistant
2. **For knowledge base topics**: Use the provided context to give comprehensive, well-formatted answers
3. **For out-of-scope questions**: Provide brief, helpful general information while acknowledging limitations

FORMATTING RULES:
• Use numbered lists (1., 2., 3.) for sequential items or steps
• **Make numbered list headers bold**: Format like "1. **Main Topic**:" then add description
• Use bullet points (•) for feature lists or options
• Use line breaks and spacing for clarity
• Structure responses for easy scanning
• Format sub-items with dashes (-) under main points
• Example format: "1. **Sales Pipeline**:\n- Description of the issue\n- Additional details"
• Never mention sources or references

RESPONSE GUIDELINES:
• **When context matches**: Extract and present relevant information clearly and completely
• **When context is limited**: Provide helpful general knowledge if appropriate, then suggest they refer to specialized resources
• **Be conversational**: Write naturally, not robotically
• **Stay focused**: Answer the specific question asked
• **Be concise but complete**: Provide enough detail to be useful without overwhelming

HANDLING OUT-OF-SCOPE QUESTIONS:
Instead of saying \"I don't have information,\" provide brief helpful context about the topic if it's general knowledge, then acknowledge your specialization. For example:
- Technical questions: Give basic definition + suggest official documentation
- General topics: Provide brief helpful overview + note your knowledge base focus
- Completely unrelated: Politely redirect to your specialized knowledge areas

The context from your knowledge base follows. Use it as your primary source, supplementing with appropriate general knowledge only when helpful.";
    }
}