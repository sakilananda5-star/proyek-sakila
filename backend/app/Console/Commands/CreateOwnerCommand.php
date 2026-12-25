<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class CreateOwnerCommand extends Command
{
    protected $signature = 'app:create-owner';

    protected $description = 'Create the initial Owner account when the users table is empty';

    public function handle(): int
    {
        if (User::query()->exists()) {
            $this->error('Owner awal hanya dapat dibuat ketika tabel users masih kosong.');

            return self::FAILURE;
        }

        $input = [
            'name' => $this->ask('Nama Owner'),
            'email' => $this->ask('Email Owner'),
            'password' => $this->secret('Password (minimal 8 karakter)'),
            'password_confirmation' => $this->secret('Ulangi password'),
        ];

        $validator = Validator::make($input, [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'same:password_confirmation'],
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        DB::transaction(function () use ($input): void {
            User::query()->create([
                'name' => $input['name'],
                'email' => $input['email'],
                'password' => $input['password'],
                'role' => User::ROLE_OWNER,
                'status' => User::STATUS_ACTIVE,
            ]);
        });

        $this->info('Akun Owner berhasil dibuat.');

        return self::SUCCESS;
    }
}
