<?php

namespace App\Support;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class SupabaseStorage
{
    public function upload(UploadedFile $file, string $directory): string
    {
        [$baseUrl, $bucket, $serviceKey] = $this->configuration();
        $realPath = $file->getRealPath();
        $contents = $realPath ? file_get_contents($realPath) : false;

        if ($contents === false) {
            throw new RuntimeException('No se pudo leer el archivo para subirlo a Supabase Storage.');
        }

        $extension = $file->guessExtension() ?: $file->getClientOriginalExtension();
        $originalName = Str::substr(
            Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)),
            0,
            64
        );
        $filename = Str::uuid() . ($originalName ? "-{$originalName}" : '');
        if ($extension !== '') {
            $filename .= ".{$extension}";
        }

        $objectPath = trim(str_replace('\\', '/', $directory), '/') . '/' . $filename;
        $mimeType = $file->getMimeType() ?: 'application/octet-stream';
        $url = $this->objectUrl($baseUrl, $bucket, $objectPath);
        $response = $this->request($serviceKey)
            ->withHeaders([
                'Content-Type' => $mimeType,
                'x-upsert' => 'false',
            ])
            ->withBody($contents, $mimeType)
            ->post($url);

        if (!$response->successful()) {
            throw new RuntimeException(
                "Supabase Storage rechazó el archivo (HTTP {$response->status()})."
            );
        }

        return $this->publicUrl($baseUrl, $bucket, $objectPath);
    }

    public function delete(string $location): bool
    {
        $baseUrl = rtrim((string) config('services.supabase.url'), '/');
        $locationHost = parse_url($location, PHP_URL_HOST);
        $baseHost = parse_url($baseUrl, PHP_URL_HOST);

        if (
            !$locationHost
            || !$baseHost
            || strtolower($locationHost) !== strtolower($baseHost)
        ) {
            return false;
        }

        [$baseUrl, $bucket, $serviceKey] = $this->configuration();
        $objectPath = $this->objectPath($location, $bucket);
        if ($objectPath === null) {
            return false;
        }

        $url = "{$baseUrl}/storage/v1/object/" . rawurlencode($bucket);
        $response = $this->request($serviceKey)->delete($url, [
            'prefixes' => [$objectPath],
        ]);

        if (!$response->successful()) {
            throw new RuntimeException(
                "No se pudo eliminar el archivo de Supabase Storage (HTTP {$response->status()})."
            );
        }

        return true;
    }

    private function configuration(): array
    {
        $baseUrl = rtrim((string) config('services.supabase.url'), '/');
        $bucket = trim((string) config('services.supabase.bucket'));
        $serviceKey = trim((string) config('services.supabase.service_role_key'));
        $urlParts = parse_url($baseUrl);

        if (
            !$baseUrl
            || !$bucket
            || !$serviceKey
            || !is_array($urlParts)
            || !in_array($urlParts['scheme'] ?? '', ['https', 'http'], true)
            || empty($urlParts['host'])
        ) {
            throw new RuntimeException(
                'Configura SUPABASE_URL, SUPABASE_BUCKET y SUPABASE_SERVICE_ROLE_KEY en el entorno de Laravel.'
            );
        }

        return [$baseUrl, $bucket, $serviceKey];
    }

    private function request(string $serviceKey): PendingRequest
    {
        return Http::acceptJson()
            ->withToken($serviceKey)
            ->withHeaders(['apikey' => $serviceKey])
            ->connectTimeout(10)
            ->timeout(60);
    }

    private function objectUrl(string $baseUrl, string $bucket, string $objectPath): string
    {
        return "{$baseUrl}/storage/v1/object/"
            . rawurlencode($bucket)
            . '/'
            . $this->encodePath($objectPath);
    }

    private function publicUrl(string $baseUrl, string $bucket, string $objectPath): string
    {
        return "{$baseUrl}/storage/v1/object/public/"
            . rawurlencode($bucket)
            . '/'
            . $this->encodePath($objectPath);
    }

    private function objectPath(string $location, string $bucket): ?string
    {
        $path = parse_url($location, PHP_URL_PATH);
        $prefix = '/storage/v1/object/public/' . rawurlencode($bucket) . '/';

        if (!is_string($path) || !str_starts_with($path, $prefix)) {
            return null;
        }

        $objectPath = substr($path, strlen($prefix));
        return $objectPath !== '' ? rawurldecode($objectPath) : null;
    }

    private function encodePath(string $path): string
    {
        return implode('/', array_map('rawurlencode', explode('/', trim($path, '/'))));
    }
}
