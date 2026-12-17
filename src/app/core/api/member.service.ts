import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Member, MemberDraft } from '../models';
import { API_URL } from './api-url.token';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/members`;

  getAll(): Observable<Member[]> {
    return this.http.get<Member[]>(this.url, { params: { _sort: 'lastName', _order: 'asc' } });
  }

  getById(id: number): Observable<Member> {
    return this.http.get<Member>(`${this.url}/${id}`);
  }

  create(member: MemberDraft): Observable<Member> {
    return this.http.post<Member>(this.url, member);
  }

  update(id: number, member: MemberDraft): Observable<Member> {
    return this.http.put<Member>(`${this.url}/${id}`, member);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
