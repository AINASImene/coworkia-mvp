
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface AuthUser {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
}

export interface AuthResponse {
    token: string;
    tokenType: string;
    expiresIn: number;
    user: AuthUser;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private readonly apiUrl = 'http://localhost:8080/api/auth';

    constructor(private http: HttpClient) {}

    register(data: RegisterRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(
            `${this.apiUrl}/register`,
            data
        ).pipe(
            tap(response => this.saveSession(response))
        );
    }

    login(data: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(
            `${this.apiUrl}/login`,
            data
        ).pipe(
            tap(response => this.saveSession(response))
        );
    }

    private saveSession(response: AuthResponse): void {
        localStorage.setItem('coworkia_token', response.token);
        localStorage.setItem('coworkia_user', JSON.stringify(response.user));
    }

    getToken(): string | null {
        return localStorage.getItem('coworkia_token');
    }

    getUser(): AuthUser | null {
        const user = localStorage.getItem('coworkia_user');
        return user ? JSON.parse(user) as AuthUser : null;
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }

    logout(): void {
        localStorage.removeItem('coworkia_token');
        localStorage.removeItem('coworkia_user');
    }
}
