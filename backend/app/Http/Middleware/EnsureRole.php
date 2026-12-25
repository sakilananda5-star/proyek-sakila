<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        if (! $request->user()?->hasAnyRole(...$roles)) {
            return response()->json([
                'error' => [
                    'code' => 'forbidden',
                    'message' => 'Anda tidak memiliki akses ke sumber daya ini.',
                ],
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
