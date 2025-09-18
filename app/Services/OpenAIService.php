<?php

namespace App\Services;

use OpenAI;
use Illuminate\Support\Facades\Log;

class OpenAIService
{
    public function generateEmbedding(string $text): array
    {
        try {
            $client = OpenAI::client(config('services.openai.api_key'));

            $response = $client->embeddings()->create([
                'model' => config('services.openai.embedding_model', 'text-embedding-3-small'),
                'input' => $text,
            ]);

            return $response->embeddings[0]->embedding;
        } catch (\Exception $e) {
            Log::error('OpenAI Embedding Error: ' . $e->getMessage());
            throw $e;
        }
    }

    public function generateChatResponse(string $systemPrompt, string $userMessage, array $context = []): string
    {
        try {
            $client = OpenAI::client(config('services.openai.api_key'));

            $messages = [
                ['role' => 'system', 'content' => $systemPrompt]
            ];

            if (!empty($context)) {
                $contextMessage = "Context from knowledge base:\n\n" . implode("\n\n", $context);
                $messages[] = ['role' => 'system', 'content' => $contextMessage];
            }

            $messages[] = ['role' => 'user', 'content' => $userMessage];

            $response = $client->chat()->create([
                'model' => config('services.openai.chat_model', 'gpt-4o-mini'),
                'messages' => $messages,
                'max_tokens' => 1000,
                'temperature' => 0.7,
            ]);

            return $response->choices[0]->message->content;
        } catch (\Exception $e) {
            Log::error('OpenAI Chat Error: ' . $e->getMessage());
            throw $e;
        }
    }

    public function chunkText(string $text, int $maxChunkSize = 1000): array
    {
        $sentences = preg_split('/[.!?]+/', $text, -1, PREG_SPLIT_NO_EMPTY);
        $chunks = [];
        $currentChunk = '';

        foreach ($sentences as $sentence) {
            $sentence = trim($sentence);
            if (empty($sentence)) continue;

            if (strlen($currentChunk . ' ' . $sentence) <= $maxChunkSize) {
                $currentChunk .= ($currentChunk ? ' ' : '') . $sentence . '.';
            } else {
                if (!empty($currentChunk)) {
                    $chunks[] = trim($currentChunk);
                }
                $currentChunk = $sentence . '.';
            }
        }

        if (!empty($currentChunk)) {
            $chunks[] = trim($currentChunk);
        }

        return array_filter($chunks);
    }
}