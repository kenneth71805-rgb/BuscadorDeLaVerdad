<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        foreach (['articles', 'assignments', 'calendar_events', 'galleries', 'issues', 'faq_entries'] as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                $table->timestamp('archived_at')->nullable();
            });
        }
    }

    public function down(): void
    {
        foreach (['faq_entries', 'issues', 'galleries', 'calendar_events', 'assignments', 'articles'] as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                $table->dropColumn('archived_at');
            });
        }
    }
};
