<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $datos = $request->validate([
            'name'=>'required|string|max:100',
           'email'=>'required|string|email|unique:users,email',
            'telefono'=>'nullable|string|max:20',
            'password'=>'required|string|min:6|confirmed'
        ]);
        $user = User::create([
            'name'=>$datos['name'],
            'email'=>$datos['email'],
            'telefono'=>$datos['telefono'] ?? null,
            'password'=>$datos['password'],
            'rol'=>'paciente'
        ]);
        $token = $user->createToken('auth_token')->plainTextToken;
        return response()->json(['user'=> $user, 'token'=>$token],201);

    }
    public function login(Request $request){
        $datos = $request->validate([
            'email'=>'required|email',
            'password'=>'required',
        ]);
        $user = User::where('email',$datos['email'])->first();
        if(!$user || !Hash::check($datos['password'],$user->password)){
            throw ValidationException::withMessages([
                'email'=>['las credenciales proporcionadas son incorrectas.']
            ]);
        }
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json(['user'=> $user, 'token'=>$token]);
    }
    public function me(Request $request){
        return response()->json($request->user());
    }
    public function logout(Request $request){
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message'=>'sesion cerrada correctamente']);
    }
}
