<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SoloDoctor
{
    public function handle(Request $request, Closure $next)
    {
        if(!$request->user() || $request->user()->rol !== 'doctor'){
            return response()->json(['message' => 'Acceso denegado. Solo los doctores pueden acceder a esta ruta.'], 403);
        }
        return $next($request);
    }
}
