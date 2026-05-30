import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

import { StorageService } from './storage.service';
// const AUTH_API = 'https://projectsapi.lpu.in/';//'https://projectsapi.lpu.in/'; //'https://localhost:7125/';
// const AUTH_API_LOCAL = 'https://projectsapi.lpu.in/';

// const AUTH_API = 'https://localhost:7125/';//'https://projectsapi.lpu.in/';
// const AUTH_API_LOCAL = 'https://localhost:7125/';//'https://localhost:7125/';
const AUTH_API = 'https://projectsapi.lpu.in/';//'https://projectsapi.lpu.in/';
const LOCAL_API_URL = 'https://projectsapi.lpu.in/';//'https://localhost:7125/'; 

@Injectable({
  providedIn: 'root'
})
@Injectable({
  providedIn: 'root'
})
export class MouDocumentsService {
  FileData: string | undefined;
  fileName: string | undefined;

  constructor(private http: HttpClient, private storageService: StorageService) { }
  // private Localtoken = environment.authToken;

  GetEmployeeDetails(): Observable<any> {
    let token = this.storageService.getUser();
    let headers = new HttpHeaders()
   .set('Authorization', 'Bearer ' + token)
    //.set('Authorization', 'Bearer ' + this.Localtoken)
    .set('Content-Type', 'application/json');
    return this.http.get(
      AUTH_API + 'api/Mou/GetEmployeeDetails',
     {headers}
    );
  }

}
