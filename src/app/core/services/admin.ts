import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminTripDto, AdminUserChange, AdminUserDto } from '../models/admin.dto';

@Injectable({ providedIn: 'root' })
export class Admin {
  private url = environment.apiUrl + '/admin';

  constructor(private http: HttpClient) {}

  getUsers(search = ''): Promise<AdminUserDto[]> {
    return firstValueFrom(
      this.http.get<AdminUserDto[]>(`${this.url}/users`, { params: this.searchParams(search) }),
    );
  }

  updateUser(id: string, change: AdminUserChange): Promise<AdminUserDto> {
    return firstValueFrom(this.http.patch<AdminUserDto>(`${this.url}/users/${id}`, change));
  }

  deleteUser(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.url}/users/${id}`));
  }

  getTrips(search = ''): Promise<AdminTripDto[]> {
    return firstValueFrom(
      this.http.get<AdminTripDto[]>(`${this.url}/trips`, { params: this.searchParams(search) }),
    );
  }

  deleteTrip(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.url}/trips/${id}`));
  }

  private searchParams(search: string): HttpParams {
    const text = search.trim();
    return text ? new HttpParams().set('search', text) : new HttpParams();
  }
}
