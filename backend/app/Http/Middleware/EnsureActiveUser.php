<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveUser
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->status !== 'active') {
            return response()->json([
                'error' => [
                    'code' => 'account_inactive',
                    'message' => 'Akun tidak aktif.',
                ],
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
