import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  private api = environment.apirootURL; // change if needed
  private contactData: any;
  constructor(private http: HttpClient, private router: Router) {}
  setContactData(contact: any): void {
    this.contactData = contact;
  }

  getContactData(): any {
    return this.contactData;
  }

  contact_form(data: any): Observable<any> {
    return this.http.post(`${this.api}/contact-form/`, data);
  }

  check_form(data: any) {
    console.log(data, 'tfrdeswaq  ');
    const params = new HttpParams()
      .set('start_date', data.start_date)
      .set('end_date', data.end_date);

    return this.http.get(environment.apirootURL + '/check-availability/', {
      params,
    });
  }

  countrycodes() {
    return this.http.get('../../../../assets/countrycodes/countrycode.json');
  }
  getContacts(): Observable<any> {
    return this.http.get(`${this.api}/contact-form-list/`);
  }
  getContactsBookingForm(): Observable<any> {
    return this.http.get(`${this.api}/contact-form-list/`);
  }

  updateContacts(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.api}/contact/update/${id}/`, data);
  }

  submitBooking(data: any): Observable<any> {
    return this.http.post(`${this.api}/bookings/`, data);
  }
  updateBooking(id: number, data: any): Observable<any> {
    return this.http.put(`${this.api}/bookings/${id}/update/`, data);
  }

  getBookings(): Observable<any> {
    return this.http.get(`${this.api}/bookings-list/`);
  }

  addVendor(data: FormData): Observable<any> {
    return this.http.post(`${this.api}/vendors/`, data);
  }

  getVendors(): Observable<any> {
    return this.http.get(`${this.api}/vendors-list/`);
  }
  updatedVendor(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.api}/vendors/${id}/update/`, data);
  }
  superuserLogin(data: any): Observable<any> {
    return this.http.post(`${this.api}/superuser-login/`, data);
  }

  addEvent(data: any): Observable<any> {
    return this.http.post(`${this.api}/events/`, data);
  }

  addEvent_patch(data: any, id: any): Observable<any> {
    return this.http.patch(`${this.api}/events/${id}/`, data);
  }

  event_delete(id: any): Observable<any> {
    return this.http.delete(`${this.api}/events/${id}/`);
  }

  addEvent_get() {
    return this.http.get(`${this.api}/events-list/`);
  }
  submitFeedback(data: any): Observable<any> {
    return this.http.post(`${this.api}/feedback/`, data);
  }
  getFeedbacks(): Observable<any> {
    return this.http.get(`${this.api}/feedback-list/`);
  }

  delete_feedback(id: any): Observable<any> {
    return this.http.delete(`${this.api}/feedbackupdate/${id}/`);
  }
  manage_feedback(id: any, dataa: any): Observable<any> {
    return this.http.patch(`${this.api}/feedbackupdate/${id}/`, dataa);
  }
}
