<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use PDOException;
use Tests\TestCase;

class ApiPhaseOneTest extends TestCase
{
    use RefreshDatabase;

    public function test_health_requires_a_successful_database_query(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertExactJson(['status' => 'ok']);
    }

    public function test_health_reports_database_unavailability(): void
    {
        DB::shouldReceive('select')
            ->once()
            ->with('SELECT 1')
            ->andThrow(new QueryException('mysql', 'SELECT 1', [], new PDOException('connection failed')));

        $this->getJson('/api/v1/health')
            ->assertServiceUnavailable()
            ->assertJsonPath('error.code', 'database_unavailable');
    }

    public function test_health_rejects_non_mysql_runtime_configuration(): void
    {
        $this->app['env'] = 'local';
        config([
            'app.env' => 'local',
            'database.default' => 'sqlite',
        ]);

        $this->getJson('/api/v1/health')
            ->assertServiceUnavailable()
            ->assertJsonPath('error.code', 'database_configuration_invalid');
    }

    public function test_login_returns_a_bearer_token_without_secrets(): void
    {
        $user = $this->createUser();

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'StrongPass123',
        ])->assertOk()
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonPath('data.user.role', User::ROLE_ADMIN)
            ->assertJsonMissingPath('data.user.password')
            ->assertJsonMissingPath('data.user.remember_token')
            ->assertJsonStructure(['access_token', 'token_type']);

        $this->withToken($response->json('access_token'))
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', $user->email)
            ->assertJsonMissingPath('data.password');
    }

    public function test_invalid_or_inactive_accounts_cannot_log_in(): void
    {
        $user = $this->createUser();

        $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'incorrect',
        ])->assertUnauthorized()
            ->assertJsonPath('error.code', 'invalid_credentials');

        $user->update(['status' => User::STATUS_INACTIVE]);

        $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'StrongPass123',
        ])->assertUnauthorized();
    }

    public function test_logout_revokes_only_the_current_token(): void
    {
        $user = $this->createUser();
        $currentToken = $user->createToken('current')->plainTextToken;
        $otherToken = $user->createToken('other')->plainTextToken;

        $this->withToken($currentToken)->postJson('/api/v1/auth/logout')->assertNoContent();

        Auth::forgetGuards();
        $this->withToken($currentToken)->getJson('/api/v1/auth/me')->assertUnauthorized();

        Auth::forgetGuards();
        $this->withToken($otherToken)->getJson('/api/v1/auth/me')->assertOk();
    }

    public function test_self_profile_and_password_can_be_updated(): void
    {
        $user = $this->createUser();
        $token = $user->createToken('profile-test')->plainTextToken;

        $this->withToken($token)
            ->patchJson('/api/v1/users/me', ['name' => 'Updated Name'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Updated Name');

        $this->withToken($token)
            ->patchJson('/api/v1/users/me/password', [
                'current_password' => 'StrongPass123',
                'password' => 'NewStrongPass456',
                'password_confirmation' => 'NewStrongPass456',
            ])
            ->assertOk()
            ->assertJsonMissingPath('data.password');

        $this->assertTrue(Hash::check('NewStrongPass456', $user->fresh()->password));
    }

    public function test_only_owners_can_list_accounts_and_inactive_accounts_are_blocked(): void
    {
        $owner = $this->createUser(['role' => User::ROLE_OWNER]);
        $admin = $this->createUser();

        $this->withToken($admin->createToken('admin')->plainTextToken)
            ->getJson('/api/v1/users')
            ->assertForbidden()
            ->assertJsonPath('error.code', 'forbidden');

        Auth::forgetGuards();
        $this->withToken($owner->createToken('owner')->plainTextToken)
            ->getJson('/api/v1/users')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonMissingPath('data.0.password');

        $admin->update(['status' => User::STATUS_INACTIVE]);

        Auth::forgetGuards();
        $this->withToken($admin->createToken('inactive')->plainTextToken)
            ->getJson('/api/v1/auth/me')
            ->assertForbidden()
            ->assertJsonPath('error.code', 'account_inactive');
    }

    private function createUser(array $attributes = []): User
    {
        return User::factory()->create(array_merge([
            'password' => Hash::make('StrongPass123'),
        ], $attributes));
    }
}
