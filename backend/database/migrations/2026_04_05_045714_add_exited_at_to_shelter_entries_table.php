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
        // create_shelter_entries_table bu sütunu zaten oluşturuyor; sıfırdan kurulumda tekrar eklenmez
        if (!Schema::hasColumn('shelter_entries', 'exited_at')) {
            Schema::table('shelter_entries', function (Blueprint $table) {
                $table->timestamp('exited_at')->nullable();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('shelter_entries', function (Blueprint $table) {
            //
        });
    }
};
