<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Course extends Model
{
    use HasFactory;
    use SoftDeletes;

    // DB migration created a `title` column, so use that as the fillable name.
    protected $fillable = ['title', 'code', 'description', 'program'];
}
    