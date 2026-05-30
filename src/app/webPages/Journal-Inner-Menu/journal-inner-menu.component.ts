import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';

import { LpujournalbookService } from '../../_services/lpujournalbook.service';
import { StorageService } from '../../_services/storage.service';
import { LoginSessionService } from '../../_services/login-session.service';
 
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import Swal from 'sweetalert2';

interface MenuItem {
  label: string;
  action: string;
  children?: MenuItem[];
  icon?: string;
}

@Component({
  selector: 'app-journal-inner-menu',
  templateUrl: './journal-inner-menu.component.html',
  styleUrls: ['./journal-inner-menu.component.scss'],
})
export class JournalInnerMenuComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  isDisabled = true;
  bookId: string = '';
  name: string = '';
  userRole: string | null = null;
  userEmail: string | null = null;
  supervisorName: string | null = null;
  departmentName: string | null = null;
  candidateName: string | null = null;
  loginStatus: boolean = false;
  journalIssues: any[] = [];

  constructor(
    private journalWebApiService: LpujournalbookService,
    private authSession: LoginSessionService,
    private storageService: StorageService,
    private router: Router,
    private route: ActivatedRoute,
    private cookieService: CookieService
  ) {
    this.router.onSameUrlNavigation = 'ignore';
  }

  ngOnInit(): void {
    this.initializeComponent();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Initialize component with route params and user status
   */
  private initializeComponent(): void {
    const bookId = this.route.snapshot.params['Id'];
    const name = this.route.snapshot.params['name'];

    this.bookId = bookId;
    this.name = name;

    this.loginStatus = this.checkUserLogin();

    if (bookId) {
      this.getAllIssues(bookId);
    }
  }

  /**
   * Check if user is logged in
   */
  private checkUserLogin(): boolean {
    const cookieData = this.cookieService.get('authData');
    const isLoggedIn = this.storageService.isLoggedIn();

    return !!(cookieData && isLoggedIn);
  }

  /**
   * Navigate to specified URL
   */
  visitUrl(id: string, name: string, suffix: string): void {
    this.scrollToTop();
    this.router.navigateByUrl(`${id}/${name}/${suffix}`);
  }

  /**
   * Navigate to issues with event handling
   */
  navigateToIssues(event: MouseEvent, bookId: string, name: string): void {
    event.preventDefault();
    this.visitUrl(bookId, name, 'GetIssues');
  }

  /**
   * Logout user and clear all sessions
   */
  logout(): void {
    // Clear cookies
    this.cookieService.delete('authData');
    this.cookieService.delete('BookData');
    this.cookieService.deleteAll();

    // Clear storage
    sessionStorage.clear();
    localStorage.clear();

    // Clear session services
    this.authSession.clearSession();
    this.storageService.clean();

    // Reset user data
    this.resetUserData();

    // Navigate and reload
    this.router.navigateByUrl('Home').then(() => {
      setTimeout(() => {
        location.reload();
      }, 500);
    });
  }

  /**
   * Reset user-related data
   */
  private resetUserData(): void {
    this.userRole = null;
    this.userEmail = null;
    this.supervisorName = null;
    this.departmentName = null;
    this.candidateName = null;
    this.loginStatus = false;
  }

  /**
   * Fetch all journal issues
   */
  private getAllIssues(journalId: string): void {
    this.journalWebApiService
      .GetJournalIssues(journalId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.journalIssues = response.item1 || [];
        },
        error: (error: any) => {
          console.error('Error fetching journal issues:', error);
          this.journalIssues = [];
        },
      });
  }

  /**
   * Scroll to top of page with smooth behavior
   */
  private scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Toggle mobile navigation menu
   */
  toggleMobileMenu(element: HTMLElement): void {
    element.classList.toggle('change');
  }

  /**
   * Get issues count for display
   */
  getIssuesCount(): number {
    return this.journalIssues.length;
  }
}
