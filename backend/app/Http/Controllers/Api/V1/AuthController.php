<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($credentials)) {
            return $this->invalidCredentials();
        }

        $user = Auth::user();

        if ($user->status !== 'active') {
            Auth::logout();

            return $this->invalidCredentials();
        }

        return response()->json([
            'data' => [
                'user' => UserResource::make($user)->resolve($request),
            ],
            'access_token' => $user->createToken('api')->plainTextToken,
            'token_type' => 'Bearer',
        ]);
    }

    public function logout(Request $request): Response
    {
        $token = $request->user()->currentAccessToken();

        if ($token === null) {
            return response()->json([
                'error' => [
                    'code' => 'token_not_revocable',
                    'message' => 'Token aktif tidak dapat dicabut.',
                ],
            ], Response::HTTP_UNAUTHORIZED);
        }

        $token->delete();

        return response()->noContent();
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    private function invalidCredentials(): JsonResponse
    {
        return response()->json([
            'error' => [
                'code' => 'invalid_credentials',
                'message' => 'Email atau password tidak valid.',
            ],
        ], Response::HTTP_UNAUTHORIZED);
    }
}
