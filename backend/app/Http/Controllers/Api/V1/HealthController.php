<?php

namespace App\Http\Controllers\Api\V1;

use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\Response;

class HealthController
{
    public function __invoke(): JsonResponse
    {
        if (! app()->environment('testing') && ! $this->hasValidMySqlConfiguration()) {
            return response()->json([
                'status' => 'error',
                'error' => [
                    'code' => 'database_configuration_invalid',
                    'message' => 'Konfigurasi MySQL belum lengkap.',
                ],
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        try {
            DB::select('SELECT 1');
        } catch (QueryException|InvalidArgumentException) {
            return response()->json([
                'status' => 'error',
                'error' => [
                    'code' => 'database_unavailable',
                    'message' => 'Koneksi database tidak tersedia.',
                ],
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        return response()->json(['status' => 'ok']);
    }

    private function hasValidMySqlConfiguration(): bool
    {
        $mysql = config('database.connections.mysql');

        return config('database.default') === 'mysql'
            && (filled($mysql['url']) || (filled($mysql['database']) && filled($mysql['username'])));
    }
}
