import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  inject,
  Inject,
  OnInit,
  Output,
  signal,
} from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule, DOCUMENT, isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import swal from 'sweetalert2';
// import { LpuCIFWebService } from '../../services/lpu-cifweb.service';
import { LpujournalbookService } from '../../_services/lpujournalbook.service';
// import { LoginSessionService } from '../../services/login-session.service';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-top-bar',
  imports: [
    CommonModule, 
    RouterLink,       // Required for routerLink="..." to work
    // RouterLinkActive  // Required for the 'active' class to toggle automatically
  ],
  templateUrl: './top-bar.html',
  styleUrl: './top-bar.scss',
})
export class TopBar implements OnInit {
  @Output() facilitiesClicked = new EventEmitter<void>();

  serverUrl: any;
  menuIconChanged = false;
  isFixedNav = false;
  columns: any;
  loadingIndicator = false;
  chunkedEventsC: any[][] = [];
  events = [];
  chunkedEvents: any[][] = [];
  allEvents: any = [];

  constructor(
    // private CIFwebService: LpuCIFWebService,
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    @Inject(PLATFORM_ID) private platformId: Object,
    @Inject(DOCUMENT) private document: Document
  ) {}

 
  // Services injected using inject()
  private journalWebApiService = inject(LpujournalbookService);
  // private AuthSession = inject(LoginSessionService);
  private cookieService = inject(CookieService);

  // State managed via Signals
  isDisabled = signal<boolean>(true);
  showSearchForm = signal<boolean>(false);
  show = signal<boolean>(true);
  
  // Data Signals
  bookId = signal<string | null>(null);
  bookName = signal<string | null>(null);

  // Unused properties from original kept for logic parity
  userRole = signal<any>(null);
  userEmail = signal<any>(null);
  loginStatus = signal<boolean>(false);

  ngOnInit(): void {
    const params = this.route.snapshot.params;
    if (params['Id']) {
      this.bookId.set(params['Id']);
      this.bookName.set(params['name']);
    }
  }

  visitUrl(id: any, name: any, suffix: any): void {
    this.router.navigateByUrl(`${id}/${name}/${suffix}`).then(() => {
      window.location.reload();
    });
  }

  toggleSearchForm(): void {
    this.showSearchForm.update(val => !val);
    this.show.update(val => !val);
  }

}