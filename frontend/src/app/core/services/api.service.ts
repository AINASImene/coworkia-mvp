
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Zone } from '../models/zone.model';
import { Workstation } from '../models/workstation.model';
import { Reservation } from '../models/reservation.model';
import { OccupancyHistory } from '../models/occupancy-history.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private readonly baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getZones(): Observable<Zone[]> {
    return this.http.get<Zone[]>(`${this.baseUrl}/zones`);
  }

  getZone(id: number): Observable<Zone> {
    return this.http.get<Zone>(`${this.baseUrl}/zones/${id}`);
  }

  getWorkstations(): Observable<Workstation[]> {
    return this.http.get<Workstation[]>(
      `${this.baseUrl}/workstations`
    );
  }

  getWorkstationsByZone(zoneId: number): Observable<Workstation[]> {
    return this.http.get<Workstation[]>(
      `${this.baseUrl}/workstations/zone/${zoneId}`
    );
  }

  getReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(
      `${this.baseUrl}/reservations`
    );
  }

  getReservationsByUser(userId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(
      `${this.baseUrl}/reservations/user/${userId}`
    );
  }

  getCurrentReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(
      `${this.baseUrl}/reservations/current`
    );
  }

  createReservation(
    workstationId: number,
    startAt: string,
    endAt: string
  ): Observable<Reservation> {

    const params = new HttpParams()
      .set('workstationId', workstationId)
      .set('startAt', startAt)
      .set('endAt', endAt);

    return this.http.post<Reservation>(
      `${this.baseUrl}/reservations`,
      null,
      { params }
    );
  }
  getMyReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(
      `${this.baseUrl}/reservations/mine`
    );
  }

  cancelReservation(id: number): Observable<Reservation> {
    return this.http.patch<Reservation>(
      `${this.baseUrl}/reservations/${id}/cancel`,
      null
    );
  }

  getOccupancyHistory(): Observable<OccupancyHistory[]> {
    return this.http.get<OccupancyHistory[]>(
      `${this.baseUrl}/occupancy/history`
    );
  }

  getWorkstationHistory(
    workstationId: number
  ): Observable<OccupancyHistory[]> {
    return this.http.get<OccupancyHistory[]>(
      `${this.baseUrl}/occupancy/history/workstation/${workstationId}`
    );
  }

  getAvailableWorkstations(
    startAt: string,
    endAt: string
  ): Observable<Workstation[]> {
    const params = new HttpParams()
      .set('startAt', startAt)
      .set('endAt', endAt);

    return this.http.get<Workstation[]>(
      `${this.baseUrl}/workstations/available`,
      { params }
    );
  }

  getCurrentOccupancy(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(
      `${this.baseUrl}/occupancy/current`
    );
  }


}
