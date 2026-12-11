import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, ProfileSummary, ProfileUpdate, ProfileView } from '../models';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getDirectory(): Observable<ProfileSummary[]> {
    return this.http.get<ApiResponse<ProfileSummary[]>>(`${this.apiUrl}/profiles/directory`)
      .pipe(map(response => response.data || []));
  }

  getMine(): Observable<ProfileView> {
    return this.http.get<ApiResponse<ProfileView>>(`${this.apiUrl}/profiles/me`)
      .pipe(map(response => response.data!));
  }

  getById(id: number): Observable<ProfileView> {
    return this.http.get<ApiResponse<ProfileView>>(`${this.apiUrl}/profiles/${id}`)
      .pipe(map(response => response.data!));
  }

  updateMine(data: ProfileUpdate): Observable<ProfileView> {
    return this.http.patch<ApiResponse<ProfileView>>(`${this.apiUrl}/profiles/me`, data)
      .pipe(map(response => response.data!));
  }

  updateUser(id: number, data: ProfileUpdate): Observable<ProfileView> {
    return this.http.patch<ApiResponse<ProfileView>>(`${this.apiUrl}/admin/users/${id}/profile`, data)
      .pipe(map(response => response.data!));
  }
}
