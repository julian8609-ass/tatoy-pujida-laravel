<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

// no Storage facade to avoid extra config; we'll write to public/uploads

class SettingsController extends Controller
{
    /**
     * Return saved settings (if any).
     */
    public function get(Request $request)
    {
        $path = storage_path('app/settings.json');
        if (!file_exists($path)) {
            return response()->json([], 200);
        }

        $content = file_get_contents($path);
        $data = json_decode($content, true);
        if ($data === null) {
            // corrupted file: return empty and log
            Log::warning('Settings file present but invalid JSON at '.$path);
            return response()->json([], 200);
        }
        return response()->json($data, 200);
    }

    /**
     * Save settings payload (overwrites existing settings file).
     */
    public function save(Request $request)
    {
        $payload = $request->all();

        // Handle siteLogo data URLs: if a data URL is provided, decode and save
        if (!empty($payload['siteLogo']) && is_string($payload['siteLogo']) && str_starts_with($payload['siteLogo'], 'data:')) {
            try {
                // format: data:[<mediatype>][;base64],<data>
                $parts = explode(',', $payload['siteLogo'], 2);
                if (count($parts) === 2) {
                    $meta = $parts[0];
                    $data = $parts[1];
                    $isBase64 = str_contains($meta, ';base64');
                    $mime = preg_replace('/^data:([a-zA-Z0-9\-\/\+]+).*/', '$1', $meta);
                    $ext = 'png';
                    if (strpos($mime, 'svg') !== false) $ext = 'svg';
                    elseif (strpos($mime, 'jpeg') !== false || strpos($mime, 'jpg') !== false) $ext = 'jpg';
                    elseif (strpos($mime, 'gif') !== false) $ext = 'gif';

                    $bin = $isBase64 ? base64_decode($data) : rawurldecode($data);
                    $dir = public_path('uploads');
                    if (!is_dir($dir)) @mkdir($dir, 0755, true);
                    $filename = 'logo-' . preg_replace('/[^a-z0-9]/i', '', microtime(true)) . '.' . $ext;
                    $filepath = $dir . DIRECTORY_SEPARATOR . $filename;
                    file_put_contents($filepath, $bin);
                    // set accessible URL
                    $payload['siteLogo'] = url('/uploads/' . $filename);
                }
            } catch (\Throwable $e) {
                Log::warning('Failed to process siteLogo: ' . $e->getMessage());
                // leave original payload.siteLogo as-is (client may store data URL)
            }
        }

        // If robotsTxt provided, save to public/robots.txt
        if (!empty($payload['robotsTxt']) && is_string($payload['robotsTxt'])) {
            try {
                $robotsPath = public_path('robots.txt');
                file_put_contents($robotsPath, $payload['robotsTxt']);
            } catch (\Throwable $e) {
                Log::warning('Failed to write robots.txt: ' . $e->getMessage());
            }
        }

        // Basic sanitation: ensure we have an array
        if (!is_array($payload)) {
            return response()->json(['message' => 'Invalid payload'], 400);
        }

        $path = storage_path('app/settings.json');
        try {
            // write atomically
            $tmp = $path . '.tmp';
            file_put_contents($tmp, json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
            rename($tmp, $path);
        } catch (\Throwable $e) {
            Log::error('Failed to save settings: '.$e->getMessage());
            return response()->json(['message' => 'Failed to save settings'], 500);
        }

        return response()->json(['message' => 'saved'], 200);
    }

    /**
     * Upload a logo file and return its public url.
     */
    public function uploadLogo(Request $request)
    {
        // basic auth already enforced via route
        if (!$request->hasFile('file')) {
            return response()->json(['message' => 'No file uploaded'], 400);
        }
        $file = $request->file('file');
        $allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/svg+xml'];
        if (!in_array($file->getMimeType(), $allowed)) {
            return response()->json(['message' => 'Invalid file type'], 400);
        }
        // limit 2MB
        if ($file->getSize() > 2 * 1024 * 1024) {
            return response()->json(['message' => 'File too large (max 2MB)'], 400);
        }

        try {
            $dir = public_path('uploads');
            if (!is_dir($dir)) @mkdir($dir, 0755, true);
            $ext = $file->getClientOriginalExtension() ?: 'png';
            $filename = 'logo-' . preg_replace('/[^a-z0-9]/i', '', microtime(true)) . '.' . $ext;
            $file->move($dir, $filename);
            $url = url('/uploads/' . $filename);
            return response()->json(['url' => $url], 200);
        } catch (\Throwable $e) {
            Log::error('Logo upload failed: ' . $e->getMessage());
            return response()->json(['message' => 'Upload failed'], 500);
        }
    }
}
