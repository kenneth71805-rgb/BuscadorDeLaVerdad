<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'username')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('username')->nullable()->unique();
            });
        }

        $used = [];
        foreach (DB::table('users')->orderBy('id')->get(['id', 'email', 'username']) as $user) {
            if ($user->username !== null) {
                $used[$user->username] = true;

                continue;
            }

            $base = strtolower((string) preg_replace('/[^a-z0-9]+/', '-', explode('@', (string) $user->email)[0]));
            $base = trim($base, '-') ?: 'staff';
            $username = $base;
            $suffix = 2;

            while (isset($used[$username])) {
                $username = $base.'-'.$suffix;
                $suffix++;
            }

            DB::table('users')->where('id', $user->id)->update(['username' => $username]);
            $used[$username] = true;
        }

        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->nullable(false)->change();
        });

        if (! Schema::hasTable('conversations')) {
            Schema::create('conversations', function (Blueprint $table) {
                $table->id();
                $table->string('type', 20);
                $table->string('name', 120)->nullable();
                $table->string('direct_key', 64)->nullable()->unique();
                $table->foreignId('owner_id')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('created_by_user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('status', 20)->default('active');
                $table->timestamp('last_message_at')->nullable();
                $table->timestamp('archived_at')->nullable();
                $table->timestamps();
                $table->index(['status', 'last_message_at']);
            });
        }

        if (! Schema::hasTable('conversation_messages')) {
            Schema::create('conversation_messages', function (Blueprint $table) {
                $table->id();
                $table->foreignId('conversation_id')->constrained()->cascadeOnDelete();
                $table->foreignId('sender_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('sender_name_snapshot', 255)->nullable();
                $table->text('body');
                $table->timestamps();
                $table->softDeletes();
                $table->index(['conversation_id', 'created_at']);
            });
        }

        if (! Schema::hasTable('conversation_participants')) {
            Schema::create('conversation_participants', function (Blueprint $table) {
                $table->id();
                $table->foreignId('conversation_id')->constrained()->cascadeOnDelete();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('role', 20)->default('member');
                $table->timestamp('joined_at')->useCurrent();
                $table->timestamp('left_at')->nullable();
                $table->timestamp('removed_at')->nullable();
                $table->foreignId('removed_by_user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('hidden_at')->nullable();
                $table->foreignId('last_read_message_id')->nullable()->constrained('conversation_messages')->nullOnDelete();
                $table->timestamp('last_read_at')->nullable();
                $table->timestamps();
                $table->unique(['conversation_id', 'user_id']);
                $table->index(['conversation_id', 'role']);
                $table->index(['conversation_id', 'left_at']);
            });
        }

        if (! Schema::hasTable('conversation_message_mentions')) {
            Schema::create('conversation_message_mentions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('message_id')->constrained('conversation_messages')->cascadeOnDelete();
                $table->foreignId('mentioned_user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('mentioned_username_snapshot', 255)->nullable();
                $table->timestamps();
                $table->unique(['message_id', 'mentioned_user_id'], 'cmm_message_mentioned_unique');
                $table->index(['mentioned_user_id', 'created_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('conversation_message_mentions');
        Schema::dropIfExists('conversation_participants');
        Schema::dropIfExists('conversation_messages');
        Schema::dropIfExists('conversations');

        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['username']);
            $table->dropColumn('username');
        });
    }
};
