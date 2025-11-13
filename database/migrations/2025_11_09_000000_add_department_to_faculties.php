<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('faculties', 'department')) {
            Schema::table('faculties', function (Blueprint $table) {
                $table->string('department')->nullable()->after('role');
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('faculties', 'department')) {
            Schema::table('faculties', function (Blueprint $table) {
                $table->dropColumn('department');
            });
        }
    }
};
