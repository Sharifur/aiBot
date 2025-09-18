<?php

namespace App\Jobs;

use App\Models\Source;
use App\Services\ContentExtractionService;
use App\Services\OpenAIService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class ProcessSourceContent implements ShouldQueue
{
    use Queueable, InteractsWithQueue, SerializesModels;

    public int $timeout = 300; // 5 minutes timeout
    public int $tries = 3;

    protected Source $source;

    public function __construct(Source $source)
    {
        $this->source = $source;
    }

    public function handle(ContentExtractionService $contentService, OpenAIService $openAIService): void
    {
        try {
            // Mark as processing
            $this->source->update(['status' => 'processing']);

            $extractedData = [];

            // Extract content based on type
            switch ($this->source->type) {
                case 'url':
                    $extractedData = $contentService->extractFromUrl($this->source->url);
                    break;

                case 'pdf':
                    if (Storage::exists($this->source->url)) {
                        $filePath = Storage::path($this->source->url);
                        $extractedData = $contentService->extractFromPdf($filePath);
                    } else {
                        throw new \Exception('PDF file not found');
                    }
                    break;

                case 'youtube':
                    $extractedData = $contentService->extractFromYoutube($this->source->url);
                    break;

                case 'text':
                    $extractedData = [
                        'title' => $this->source->title,
                        'content' => $this->source->content,
                    ];
                    break;

                default:
                    throw new \Exception('Unknown source type: ' . $this->source->type);
            }

            // Update content if extracted from external source
            if ($this->source->type !== 'text') {
                $this->source->update([
                    'title' => $extractedData['title'],
                    'content' => $extractedData['content'],
                ]);
            }

            // Chunk content for better embedding
            $chunks = $openAIService->chunkText($extractedData['content'], 1000);

            // For simplicity, we'll use the first chunk or full content for embedding
            $contentForEmbedding = !empty($chunks) ? $chunks[0] : $extractedData['content'];

            // Generate embedding
            $embedding = $openAIService->generateEmbedding($contentForEmbedding);

            // Update source with embedding and mark as completed
            $this->source->update([
                'embedding' => $embedding,
                'status' => 'completed',
                'error_message' => null,
            ]);

            Log::info("Successfully processed source {$this->source->id}");

        } catch (\Exception $e) {
            Log::error("Failed to process source {$this->source->id}: " . $e->getMessage());

            $this->source->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);

            // Re-throw to trigger retry mechanism
            throw $e;
        }
    }

    public function failed(\Throwable $exception): void
    {
        Log::error("Job failed permanently for source {$this->source->id}: " . $exception->getMessage());

        $this->source->update([
            'status' => 'failed',
            'error_message' => $exception->getMessage(),
        ]);
    }
}
