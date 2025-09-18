<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Chatbot extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'description',
        'appearance',
        'welcome_message',
        'is_active',
    ];

    protected $casts = [
        'appearance' => 'array',
        'is_active' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function sources(): HasMany
    {
        return $this->hasMany(Source::class);
    }

    public function conversations(): HasMany
    {
        return $this->hasMany(Conversation::class);
    }

    public function getCompletedSourcesCountAttribute(): int
    {
        return $this->sources()->where('status', 'completed')->count();
    }

    public function getTotalConversationsCountAttribute(): int
    {
        return $this->conversations()->count();
    }
}
