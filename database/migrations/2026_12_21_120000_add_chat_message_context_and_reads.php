<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('conversation_messages', function (Blueprint $table) {
            if (! Schema::hasColumn('conversation_messages', 'reply_to_message_id')) {
                $table->foreignId('reply_to_message_id')->nullable()->constrained('conversation_messages')->nullOnDelete();
            }
            if (! Schema::hasColumn('conversation_messages', 'forwarded_from_message_id')) {
                $table->foreignId('forwarded_from_message_id')->nullable()->constrained('conversation_messages')->nullOnDelete();
            }
            if (! Schema::hasColumn('conversation_messages', 'forwarded_from_conversation_id')) {
                $table->foreignId('forwarded_from_conversation_id')->nullable()->constrained('conversations')->nullOnDelete();
            }
        });

        if (! Schema::hasTable('conversation_message_reads')) {
            Schema::create('conversation_message_reads', function (Blueprint $table) {
                $table->id();
                $table->foreignId('message_id')->constrained('conversation_messages')->cascadeOnDelete();
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->timestamp('read_at')->useCurrent();
                $table->timestamps();
                $table->unique(['message_id', 'user_id']);
                $table->index(['user_id', 'read_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('conversation_message_reads');

        Schema::table('conversation_messages', function (Blueprint $table) {
            if (Schema::hasColumn('conversation_messages', 'reply_to_message_id')) {
                $table->dropConstrainedForeignId('reply_to_message_id');
            }
            if (Schema::hasColumn('conversation_messages', 'forwarded_from_message_id')) {
                $table->dropConstrainedForeignId('forwarded_from_message_id');
            }
            if (Schema::hasColumn('conversation_messages', 'forwarded_from_conversation_id')) {
                $table->dropConstrainedForeignId('forwarded_from_conversation_id');
            }
        });
    }
};
