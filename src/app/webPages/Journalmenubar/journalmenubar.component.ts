import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { LoginSessionService } from '../../_services/login-session.service';
import { LpujournalbookService } from '../../_services/lpujournalbook.service';

@Component({
  selector: 'app-journalmenubar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './journalmenubar.component.html',
  styleUrls: ['./journalmenubar.component.scss']
})
export class JournalmenubarComponent implements OnInit {
  private journalWebApiService = inject(LpujournalbookService);
  private AuthSession = inject(LoginSessionService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cookieService = inject(CookieService);

  isDisabled: any = true;
  BookId: any; 
  name: any;
  UserRole: any;
  user_Email: any;
  supervisorName: any;
  departmentName: any;
  candidateName: any;
  LoginStatus: boolean = false;

  showSearchForm: boolean = false; 
  show: boolean = true; 
  isSearchOpen: boolean = false;

  VisitUrl(Id: any, name: any, Sufix: any): void {
    this.router.navigateByUrl(Id + '/' + name + '/' + Sufix).then(() => {
      window.location.reload();
    });
  }

  ngOnInit(): void {
    const BookId = this.route.snapshot.params['Id'];
    const name = this.route.snapshot.params['name'];
    if (BookId !== undefined && BookId !== null) {
      this.BookId = BookId;
      this.name = name;
    }
  }
 
  toggleSearchForm(): void {
    this.showSearchForm = !this.showSearchForm;
    this.show = !this.show;
  }
}