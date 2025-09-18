<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;

class Source extends Model
{
    protected $fillable = [
        'chatbot_id',
        'type',
        'title',
        'url',
        'content',
        'embedding',
        'status',
        'error_message',
    ];

    protected $casts = [
        'embedding' => 'array',
    ];

    public function chatbot(): BelongsTo
    {
        return $this->belongsTo(Chatbot::class);
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeProcessing($query)
    {
        return $query->where('status', 'processing');
    }

    public function scopeFailed($query)
    {
        return $query->where('status', 'failed');
    }

    public static function findSimilar(array $queryEmbedding, int $chatbotId, int $limit = 5): \Illuminate\Support\Collection
    {
        $embeddingString = '[' . implode(',', $queryEmbedding) . ']';

        return DB::table('sources')
            ->select(['id', 'title', 'content', 'url', 'type'])
            ->selectRaw('(embedding <=> ?) as distance', [$embeddingString])
            ->where('chatbot_id', $chatbotId)
            ->where('status', 'completed')
            ->whereNotNull('embedding')
            ->orderBy('distance')
            ->limit($limit)
            ->get();
    }
}
