<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Audit;

class AuditController extends Controller
{
    public function index()
    {
        return Audit::latest()->limit(200)->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'resource' => 'required|string',
            'action' => 'required|string',
            'payload' => 'nullable',
        ]);
        $audit = Audit::create([
            'resource' => $data['resource'],
            'action' => $data['action'],
            'payload' => $data['payload'] ?? null,
            'user_id' => $request->user()?->id ?? null,
        ]);
        return response()->json($audit, 201);
    }
}
