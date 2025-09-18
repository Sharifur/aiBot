<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Smalot\PdfParser\Parser as PdfParser;

class ContentExtractionService
{
    public function extractFromUrl(string $url): array
    {
        try {
            $response = Http::timeout(30)
                ->withHeaders([
                    'User-Agent' => 'Mozilla/5.0 (compatible; ChatbotCrawler/1.0)',
                ])
                ->get($url);

            if (!$response->successful()) {
                throw new \Exception('Failed to fetch URL: ' . $response->status());
            }

            $html = $response->body();

            // Extract title
            preg_match('/<title[^>]*>(.*?)<\/title>/is', $html, $titleMatches);
            $title = isset($titleMatches[1]) ? strip_tags(trim($titleMatches[1])) : 'Untitled';

            // Remove script and style tags
            $html = preg_replace('/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/mi', '', $html);
            $html = preg_replace('/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/mi', '', $html);

            // Extract main content (try to find article, main, or content divs)
            $contentPatterns = [
                '/<article[^>]*>(.*?)<\/article>/is',
                '/<main[^>]*>(.*?)<\/main>/is',
                '/<div[^>]*class="[^"]*content[^"]*"[^>]*>(.*?)<\/div>/is',
                '/<div[^>]*id="[^"]*content[^"]*"[^>]*>(.*?)<\/div>/is',
            ];

            $content = '';
            foreach ($contentPatterns as $pattern) {
                if (preg_match($pattern, $html, $matches)) {
                    $content = $matches[1];
                    break;
                }
            }

            // If no content pattern found, use body
            if (empty($content)) {
                preg_match('/<body[^>]*>(.*?)<\/body>/is', $html, $bodyMatches);
                $content = isset($bodyMatches[1]) ? $bodyMatches[1] : $html;
            }

            // Clean up the content
            $content = strip_tags($content);
            $content = html_entity_decode($content, ENT_QUOTES, 'UTF-8');
            $content = preg_replace('/\s+/', ' ', $content);
            $content = trim($content);

            return [
                'title' => $title,
                'content' => $content,
            ];

        } catch (\Exception $e) {
            Log::error('URL extraction error: ' . $e->getMessage());
            throw $e;
        }
    }

    public function extractFromPdf(string $filePath): array
    {
        try {
            $parser = new PdfParser();
            $pdf = $parser->parseFile($filePath);

            $title = $pdf->getDetails()['Title'] ?? basename($filePath, '.pdf');
            $content = $pdf->getText();

            // Clean up content
            $content = preg_replace('/\s+/', ' ', $content);
            $content = trim($content);

            return [
                'title' => $title,
                'content' => $content,
            ];

        } catch (\Exception $e) {
            Log::error('PDF extraction error: ' . $e->getMessage());
            throw $e;
        }
    }

    public function extractFromYoutube(string $url): array
    {
        try {
            // Extract video ID from URL
            $videoId = $this->extractYoutubeVideoId($url);

            if (!$videoId) {
                throw new \Exception('Invalid YouTube URL');
            }

            // Get video details using YouTube API or web scraping
            $videoTitle = $this->getYoutubeVideoTitle($videoId);

            // For now, we'll just return the video info
            // In a production environment, you'd want to use YouTube's API or transcript services
            $content = "YouTube video: {$videoTitle}\nVideo URL: {$url}\n\nNote: Transcript extraction requires YouTube API setup or third-party services.";

            return [
                'title' => $videoTitle,
                'content' => $content,
            ];

        } catch (\Exception $e) {
            Log::error('YouTube extraction error: ' . $e->getMessage());
            throw $e;
        }
    }

    protected function extractYoutubeVideoId(string $url): ?string
    {
        $patterns = [
            '/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/',
            '/(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]+)/',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $url, $matches)) {
                return $matches[1];
            }
        }

        return null;
    }

    protected function getYoutubeVideoTitle(string $videoId): string
    {
        try {
            $url = "https://www.youtube.com/watch?v={$videoId}";
            $response = Http::timeout(15)->get($url);

            if (preg_match('/<title[^>]*>(.*?)<\/title>/is', $response->body(), $matches)) {
                $title = strip_tags(trim($matches[1]));
                // Remove " - YouTube" suffix
                $title = preg_replace('/ - YouTube$/', '', $title);
                return $title;
            }

            return "YouTube Video ({$videoId})";

        } catch (\Exception $e) {
            return "YouTube Video ({$videoId})";
        }
    }
}