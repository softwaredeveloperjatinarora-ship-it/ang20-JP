import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import swal from 'sweetalert2';
import { LoginSessionService } from '../../_services/login-session.service';
import { CookieService } from 'ngx-cookie-service';
import { LpujournalbookService } from '../../_services/lpujournalbook.service';
import { AuthService } from '../../_services/auth.service';
import { StorageService } from '../../_services/storage.service';
import { finalize } from 'rxjs';
import { CommonModule } from '@angular/common';
import { NgbCarouselModule } from '@ng-bootstrap/ng-bootstrap';
import { JournalInnerMenuComponent } from '../Journal-Inner-Menu/journal-inner-menu.component';
import { TopSliderComponent } from '../../shared/TopSlider/topSlider.component';
import { JournalmenubarComponent } from '../Journalmenubar/journalmenubar.component';

@Component({
  selector: 'app-login-page',
  templateUrl: './externalUser-login.component.html',
  styleUrls: ['./externalUser-login.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    NgbCarouselModule,
    JournalInnerMenuComponent,
    TopSliderComponent,
    JournalmenubarComponent,
    FormsModule,
    ReactiveFormsModule,
  ],
})
export class ExternalUserLoginComponent implements OnInit {

  // ── Services ──────────────────────────────────────────────────────────────────
  private fb             = inject(FormBuilder);
  private router         = inject(Router);
  private route          = inject(ActivatedRoute);
  private AuthSession    = inject(LoginSessionService);
  private authService    = inject(AuthService);
  private storageService = inject(StorageService);
  private cookieService  = inject(CookieService);
  private lpuWebServices = inject(LpujournalbookService);

  // ── State ─────────────────────────────────────────────────────────────────────
  registrationNumber: any; EmployeeDetails: any[] = []; regdId: any; DriveDropDown: any;
  showNoDataFoundMessage: boolean | undefined;
  UserData: any; isLoginFailed: boolean | undefined; EmployeeName: any; EmployeeCode: any;
  Department: any; DepartmentName: any; loadingIndicator: boolean | undefined;
  CandidateName: any; UserId: any; Designation: any; EmailId: any; MobileNo: any;
  UserRole: any; SupervisorName: any; ProofNumber: any; ProofName: any; SecretKey: any;
  BookId: any; name: any; isForm1Submitted: boolean = false;
  JournalTitle: any; errorMessage: any;
  UserLoginForm!: FormGroup;
  formdata!: FormGroup;
  Email: any;
  AccessToken: any;
  Message: any;
  submitted: boolean = false;
  showPassword: boolean = false;
  isLoading: boolean = false;

  UserRolesData: any;
  UserRolesArray: { value: string; label: string; id: string }[] = [];
  editorRole: boolean = false;
  authorRole: boolean = false;
  reviewerRole: boolean = false;
  publisherRole: boolean = false;

  // ── Lifecycle ─────────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.formdata = this.fb.group({
      Email:    ['', [Validators.required, Validators.email]],
      Password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.errorMessage = '';
    this.cookieService.delete('authData');
    this.AuthSession.clearSession();
    this.storageService.clean();

    this.BookId = this.route.snapshot.params['Id'];
    this.name   = this.route.snapshot.params['name'];
    this.JournalTitle = this.name.replace(/-/g, ' ');

    this.formdata.get('Email')?.valueChanges.subscribe(() => {
      this.formdata.get('Email')?.markAsTouched();
    });
    this.formdata.get('Password')?.valueChanges.subscribe(() => {
      this.formdata.get('Password')?.markAsTouched();
    });

    this.UserLoginForm = this.fb.group({
      Email:    new FormControl('', [Validators.required, this.emailValidator]),
      Password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    });
  }

  // ── Validators & Getters ──────────────────────────────────────────────────────
  emailValidator(control: AbstractControl): ValidationErrors | null {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailPattern.test(control.value) ? null : { invalidEmail: true };
  }

  get email()        { return this.formdata.get('Email'); }
  get password()     { return this.formdata.get('Password'); }
  get passwordText() { return this.formdata.get('Password'); }

  // ── UI Helpers ────────────────────────────────────────────────────────────────
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  CheckUserType(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const selectedValue = selectElement.value;
    Array.from(selectElement.options).findIndex(option => option.value === selectedValue);
  }

  // ── Navigation — must use navigateByUrl + reload, same as Angular 16 ──────────
  VisitUrl(Id: any, name: any, Sufix: any) {
    this.router.navigateByUrl(Id + '/' + name + '/' + Sufix).then(() => {
      window.location.reload();
    });
    
  }

  // ── Form Submit ───────────────────────────────────────────────────────────────
  OnSubmit() {
    this.submitted = true;
    if (this.formdata.invalid) return;

    if (this.formdata.valid) {
      const DataX    = this.formdata.value;
      const uid      = DataX.Email    ?? '';
      const password = DataX.Password ?? '';
      this.submitted = true;
      this.AuthoriseUserNewWay(uid, password);
    }
  }

  LoginFailed(_NewError: any) {
    this.isLoginFailed = true;
    swal.fire({
      title: 'Login Failed',
      text:  'Login details are Invalid!',
      icon:  'warning',
    });
  }

  // ── STEP 1: Verify credentials ────────────────────────────────────────────────
  AuthoriseUserNewWay(Id: any, Key: any): void {
    let loginError: string | null = null;

    const fd = new FormData();
    fd.append('Email',        Id);
    fd.append('PasswordText', Key);
    fd.append('JournalId',    this.BookId);

    this.lpuWebServices.AuthoriseUserDetails(fd)
      .subscribe({
        next: (response) => {
          const userDetails = response?.item1;
          if (userDetails && userDetails.length > 0) {
            const user    = userDetails[0];
            this.Email    = user.email;
            this.Message  = user.message;
            if (user.userId > 0) {
              this.CreateToken(this.Email, response);
            } else {
              loginError = 'Invalid User Details.';
            }
          } else {
            loginError = 'Invalid User Details.';
          }
        },
        error: (err) => {
          loginError = 'Unauthorised Access.';
        },
        complete: () => {
          this.formdata.reset();
        }
      });
  }

  private handleLoginFailure(message: string): void {
    this.showNoDataFoundMessage = true;
    this.errorMessage = message;
    swal.fire({
      title:             this.errorMessage,
      text:              'Check if you have selected the same Journal!',
      icon:              'warning',
      confirmButtonText: 'OK'
    }).then((result) => {
      if (result.isConfirmed) {
        this.AuthSession.addToSession(this.UserData);


         this.router.navigateByUrl(this.BookId + this.name + '/' + 'SubmitManuScript')
      }
    });
  }

  // ── STEP 2: Get journal token ─────────────────────────────────────────────────
  CreateToken(Id: any, response: any) {
    this.authService.LoginJournalAccessTemp(Id).subscribe({
      next: data => {
        this.storageService.saveUser(data);
        this.SetUserData(response);
      },
      error: err => {
        this.loadingIndicator       = false;
        this.showNoDataFoundMessage = false;
        this.isLoginFailed          = false;
      }
    });
  }

  // ── STEP 3: Store user data, cookie, navigate ─────────────────────────────────
  SetUserData(response: any) {
    this.loadingIndicator = true;
    const user = response.item1[0];

    this.UserData       = response.item1;
    this.CandidateName  = this.EmployeeName = response.item1[0].candidateName;
    this.AccessToken    = response.item1[0].email;
    this.Department     = response.item1[0].department;
    this.DepartmentName = response.item1[0].departmentName;
    this.Designation    = response.item1[0].designation;
    this.EmailId        = response.item1[0].emailId;
    this.MobileNo       = response.item1[0].mobileNumber;
    this.UserRole       = response.item1[0].userRole;
    this.SupervisorName = response.item1[0].supervisorName;
    this.ProofNumber    = btoa(response.item1[0].idProofNumber);
    this.ProofName      = response.item1[0].idProofType;
    this.SecretKey      = btoa(response.item1[0].passwordText);

    this.showNoDataFoundMessage = false;
    this.isLoginFailed          = false;

    const userCookiesData = {
      CandidateName:  this.CandidateName,
      AccessToken:    this.AccessToken,
      Department:     this.Department,
      DepartmentName: this.DepartmentName,
      Designation:    this.Designation,
      EmailId:        this.EmailId,
      MobileNo:       this.MobileNo,
      UserRole:       this.UserRole,
      SupervisorName: this.SupervisorName,
      ProofNumber:    this.ProofNumber,
      ProofName:      this.ProofName,
    };

    this.cookieService.set('authData', JSON.stringify(userCookiesData));
    this.loadingIndicator = false;

    const passwordchanged = user['isPasswordUpdated'];
    if (passwordchanged != true) {
      this.AuthSession.addToSession(this.UserData);
      this.VisitUrl(this.BookId, this.name, 'SecurityIssue');
    } else {
      this.AuthSession.addToSession(this.UserData);
      this.VisitUrl(this.BookId, this.name, 'SubmitManuScript');
    }
  }

  // ── Role-based redirect ───────────────────────────────────────────────────────
  RedirectToDashboard() {
    const roles = this.UserRole ? this.UserRole.split(',') : [];
    if      (roles.includes('0')) this.router.navigate(['/EditorDashboard']);
    else if (roles.includes('1')) this.router.navigate(['/author-dashboard']);
    else if (roles.includes('2')) this.router.navigate(['/reviewer-dashboard']);
    else if (roles.includes('3')) this.router.navigate(['/PublisherDashboard']);
    else                          this.router.navigate(['/default-dashboard']);
  }

  // ── User roles fetch ──────────────────────────────────────────────────────────
  getUserRolesforId(): void {
    const roleMapping: Record<string, string> = {
      '0': 'Editor', '1': 'Author', '2': 'Reviewer', '3': 'Publisher'
    };

    this.lpuWebServices.GetUserRolesforUser(this.EmailId).subscribe({
      next: (response) => {
        if (response?.item1?.length > 0) {
          this.UserRolesData = response.item1[0];
          const roles = this.UserRolesData?.userRole
            ? this.UserRolesData.userRole.split(',') : [];

          this.editorRole = this.authorRole = this.reviewerRole = this.publisherRole = false;

          this.UserRolesArray = roles.map((role: any) => {
            const roleKey = String(role);
            const label   = roleMapping[roleKey] || roleKey;
            if (roleKey === '0') this.editorRole    = true;
            if (roleKey === '1') this.authorRole    = true;
            if (roleKey === '2') this.reviewerRole  = true;
            if (roleKey === '3') this.publisherRole = true;
            return { value: roleKey, label, id: label.replace(/\s+/g, '') };
          });
        } else {
          this.UserRolesArray = [];
        }
      },
      error: (err) => {
        console.error('Error fetching user roles:', err);
        this.UserRolesArray = [];
        this.isLoginFailed  = true;
      }
    });
  }
}
// import {
//   AbstractControl,
//   FormBuilder,
//   FormControl,
//   FormGroup,
//   FormsModule,
//   ReactiveFormsModule,
//   ValidationErrors,
//   Validators,
// } from '@angular/forms';
// import { Component, DestroyRef, inject, OnInit } from '@angular/core';
// import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
// import { Router, ActivatedRoute } from '@angular/router';
// import swal from 'sweetalert2';
// import { LoginSessionService } from '../../_services/login-session.service';
// import { CookieService } from 'ngx-cookie-service';
// import { LpujournalbookService } from '../../_services/lpujournalbook.service';
// import { AuthService } from '../../_services/auth.service';
// import { StorageService } from '../../_services/storage.service';
// import { finalize } from 'rxjs';
// import { CommonModule } from '@angular/common';
// import { NgbCarouselModule } from '@ng-bootstrap/ng-bootstrap';
// import { JournalInnerMenuComponent } from '../Journal-Inner-Menu/journal-inner-menu.component';
// import { TopSliderComponent } from "../../shared/TopSlider/topSlider.component";
// import { JournalmenubarComponent } from "../Journalmenubar/journalmenubar.component";

// interface UserCookieData {
//   CandidateName: string;
//   AccessToken: string;
//   Department: string;
//   DepartmentName: string;
//   Designation: string;
//   EmailId: string;
//   MobileNo: string;
//   UserRole: string;
//   SupervisorName: string;
//   ProofNumber: string;
//   ProofName: string;
// }

// interface RoleEntry {
//   value: string;
//   label: string;
//   id: string;
// }

// @Component({
//   selector: 'app-login-page',
//   templateUrl: './externalUser-login.component.html',
//   styleUrls: ['./externalUser-login.component.scss'],
//   standalone: true,
//   imports: [
//     CommonModule,
//     NgbCarouselModule,
//     JournalInnerMenuComponent,
//     JournalmenubarComponent,
//     FormsModule,
//     ReactiveFormsModule,
//   ],
// })
// export class ExternalUserLoginComponent implements OnInit {
//   private readonly fb             = inject(FormBuilder);
//   private readonly router         = inject(Router);
//   private readonly route          = inject(ActivatedRoute);
//   private readonly authSession    = inject(LoginSessionService);
//   private readonly authService    = inject(AuthService);
//   private readonly storageService = inject(StorageService);
//   private readonly cookieService  = inject(CookieService);
//   private readonly lpuWebServices = inject(LpujournalbookService);
//   private readonly destroyRef     = inject(DestroyRef);

//   BookId: any;
//   name: any;
//   JournalTitle = '';

//   formdata!: FormGroup;
//   UserLoginForm!: FormGroup;
//   submitted        = false;
//   isForm1Submitted = false;

//   // ── LOADER STATE ─────────────────────────────────────────────────────────────
//   // isLoading        → controls the fullscreen overlay (@if isLoading  line 13)
//   //                    AND hides the form card        (@if !isLoading  line 28)
//   // loadingIndicator → when TRUE shows the @else "Loading" spinner instead of
//   //                    the login card wrapper         (@if !loadingIndicator line 23)
//   //
//   // Rule: BOTH must be false for the login form to be visible and interactive.
//   // Both must be reset to false in EVERY exit path of the auth flow.
//   isLoading         = false;   // start false so form is visible immediately
//   loadingIndicator  = false;   // explicitly false (NOT undefined) to avoid !undefined race

//   showPassword           = false;
//   errorMessage           = '';
//   showNoDataFoundMessage = false;

//   isLoginFailed: boolean | undefined;
//   Message: any;
//   Email: any;
//   AccessToken: any;
//   UserData: any;

//   CandidateName: any;
//   EmployeeName: any;
//   EmployeeCode: any;
//   EmployeeDetails: any[] = [];
//   registrationNumber: any;
//   regdId: any;
//   DriveDropDown: any;
//   UserId: any;
//   Department: any;
//   DepartmentName: any;
//   Designation: any;
//   EmailId: any;
//   MobileNo: any;
//   UserRole: any;
//   SupervisorName: any;
//   ProofNumber: any;
//   ProofName: any;
//   SecretKey: any;

//   UserRolesData: any;
//   UserRolesArray: RoleEntry[] = [];
//   editorRole    = false;
//   authorRole    = false;
//   reviewerRole  = false;
//   publisherRole = false;

//   private readonly roleMapping: Record<string, string> = {
//     '0': 'Editor',
//     '1': 'Author',
//     '2': 'Reviewer',
//     '3': 'Publisher',
//   };

//   // ── Lifecycle ─────────────────────────────────────────────────────────────────
//   ngOnInit(): void {
//     this.initForms();
//     this.clearPreviousSession();
//     this.readRouteParams();
//     this.watchFormFields();
//     // Guarantee both loader flags are false on every page load / back-navigation.
//     // Without this, a failed previous attempt could leave isLoading=true in memory.
//     this.resetLoaders();
//   }

//   // ── Single source of truth for clearing all loader flags ─────────────────────
//   // Call this in EVERY terminal branch: success navigation, failure alert,
//   // observable error handler, and finalize(). Belt-and-suspenders approach.
//   private resetLoaders(): void {
//     this.isLoading        = false;
//     this.loadingIndicator = false;
//   }

//   // ── Initialisation ────────────────────────────────────────────────────────────
//   private initForms(): void {
//     this.formdata = this.fb.group({
//       Email:    ['', [Validators.required, Validators.email]],
//       Password: ['', [Validators.required, Validators.minLength(6)]],
//     });
//     this.UserLoginForm = this.fb.group({
//       Email:    new FormControl('', [Validators.required, this.emailValidator]),
//       Password: new FormControl('', [Validators.required, Validators.minLength(6)]),
//     });
//   }

//   private clearPreviousSession(): void {
//     this.errorMessage = '';
//     this.cookieService.delete('authData');
//     this.authSession.clearSession();
//     this.storageService.clean();
//   }

//   private readRouteParams(): void {
//     this.BookId       = this.route.snapshot.params['Id'];
//     this.name         = this.route.snapshot.params['name'];
//     this.JournalTitle = this.name ? this.name.replace(/-/g, ' ') : '';
//   }

//   private watchFormFields(): void {
//     this.formdata.get('Email')!
//       .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
//       .subscribe(() => this.formdata.get('Email')!.markAsTouched());

//     this.formdata.get('Password')!
//       .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
//       .subscribe(() => this.formdata.get('Password')!.markAsTouched());
//   }

//   // ── Custom Validator ──────────────────────────────────────────────────────────
//   emailValidator(control: AbstractControl): ValidationErrors | null {
//     const pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
//     return pattern.test(control.value) ? null : { invalidEmail: true };
//   }

//   // ── Form getters ──────────────────────────────────────────────────────────────
//   get email()        { return this.formdata.get('Email'); }
//   get password()     { return this.formdata.get('Password'); }
//   get passwordText() { return this.formdata.get('Password'); }

//   // ── UI helpers ────────────────────────────────────────────────────────────────
//   togglePasswordVisibility(): void {
//     this.showPassword = !this.showPassword;
//   }

//   CheckUserType(event: Event): void {
//     const select = event.target as HTMLSelectElement;
//     Array.from(select.options).findIndex((o) => o.value === select.value);
//   }

 
//   navigateTo(id: any, name: any, suffix: any): void {
//     this.router.navigate([String(id), String(name), String(suffix)]);
//   }

//   VisitUrl(id: any, name: any, suffix: any): void {
//     this.navigateTo(id, name, suffix);
//   }

//   // ── Form submission entry point ───────────────────────────────────────────────
//   OnSubmit(): void {
//     this.submitted = true;
//     if (this.formdata.invalid) return;

//     const { Email: uid, Password: pwd } = this.formdata.value as {
//       Email: string;
//       Password: string;
//     };
//     this.authoriseUserNewWay(uid, pwd);
//   }

//   // ── STEP 1: Validate credentials via GetUserDetailsIdWise ────────────────────
//   authoriseUserNewWay(id: string, key: string): void {
//     // this.isLoading        = true;
//     this.loadingIndicator = false;   // keep form-wrapper visible (not the @else error spinner)
//     this.isLoginFailed    = false;
//     this.errorMessage     = '';

//     const fd = new FormData();
//     fd.append('Email',     id);
//     fd.append('PasswordText', key);
//     fd.append('JournalId', this.BookId);

//     this.lpuWebServices
//       .AuthoriseUserDetails(fd)
//       .subscribe({
//         next: (response) => {
//           // Accept either casing the API may return (item1 or Item1)
//           const userDetails = response?.item1 ?? response?.Item1;

//           if (userDetails && userDetails.length > 0) {
//             const user = userDetails[0];

//             this.Email   = user.email   ?? user.Email;
//             this.Message = user.message ?? user.Message;

//             const rawUserId     = user.userId   ?? user.UserId;
//             const numericUserId = Number(rawUserId);

//             if (rawUserId != null && numericUserId > 0) {
//               this.createToken(this.Email, response);
//             } else {
//               this.resetLoaders();
//               this.handleLoginFailure('Invalid User Identification parameters returned.');
//             }
//           } else {
//             this.resetLoaders();
//             this.handleLoginFailure('Invalid User Details.');
//           }
//         },
//         error: (err) => {
//           this.resetLoaders();
//           console.error('Authorization service channel error:', err);
//           this.handleLoginFailure('Unauthorised Access or Network failure.');
//         },
//       });
//   }

//   /** @deprecated Use authoriseUserNewWay(). Kept for backward compat. */
//   AuthoriseUserNewWay(id: string, key: string): void {
//     this.authoriseUserNewWay(id, key);
//   }

//   // ── STEP 2: Generate journal JWT via createjournalToken ──────────────────────
//   createToken(id: string, response: any): void {
//     let navigationTriggered = false;

//     this.authService
//       .LoginJournalAccessTemp(id)
//       .pipe(
//         finalize(() => {
//           if (!navigationTriggered) {
//             this.resetLoaders();
//           }
//         })
//       )
//       .subscribe({
//         next: (data) => {
//           const tokenValue =
//             typeof data === 'string'
//               ? data                          // raw JWT string response
//               : (data?.token         ??
//                  data?.Token         ??
//                  data?.accessToken   ??
//                  data?.AccessToken   ??
//                  data?.jwtToken      ??
//                  data?.JwtToken      ??
//                  data?.jwt           ??
//                  data?.result        ??
//                  data?.Result        ??
//                  data?.data          ?? null);

//           if (tokenValue) {
//             this.storageService.saveUser(data);
//             navigationTriggered = true;
//             this.setUserData(response);
//           } else {
//             console.error('createToken: no token field found in response. Raw response:', data);
//             this.isLoginFailed = true;
//             this.errorMessage  = 'Failed to generate security token. Please try again.';
//           }
//         },
//         error: (err) => {
//           // finalize() handles resetLoaders() via the !navigationTriggered guard.
//           console.error('Token transmission channel error:', err);
//           this.isLoginFailed = true;
//           this.errorMessage  = 'Token generation failed. Please try again.';
//         },
//       });
//   }

//   /** @deprecated Use createToken(). Kept for backward compat. */
//   CreateToken(id: string, response: any): void {
//     this.createToken(id, response);
//   }

//   // ── STEP 3: Populate user state, set cookie, and navigate ────────────────────
//   setUserData(response: any): void {
//     // Guard against unexpected response shape changes
//     const userList = response?.item1 ?? response?.Item1;
//     if (!userList || userList.length === 0) {
//       this.handleLoginFailure('Unexpected response shape from user details API.');
//       return;
//     }

//     const user = userList[0];
//     this.UserData = userList;

//     this.CandidateName  = this.EmployeeName = user.candidateName  ?? user.CandidateName;
//     this.AccessToken    = user.email         ?? user.Email;
//     this.Department     = user.department    ?? user.Department;
//     this.DepartmentName = user.departmentName ?? user.DepartmentName;
//     this.Designation    = user.designation   ?? user.Designation;
//     this.EmailId        = user.emailId       ?? user.EmailId;
//     this.MobileNo       = user.mobileNumber  ?? user.MobileNumber  ?? user.mobileNo ?? user.MobileNo;
//     this.UserRole       = user.userRole      ?? user.UserRole;
//     this.SupervisorName = user.supervisorName ?? user.SupervisorName;

//     const rawProof    = user.idProofNumber ?? user.IdProofNumber ?? '';
//     this.ProofNumber  = rawProof      ? btoa(rawProof)      : '';
//     this.ProofName    = user.idProofType ?? user.IdProofType;

//     const rawPassword = user.passwordText ?? user.PasswordText ?? '';
//     this.SecretKey    = rawPassword   ? btoa(rawPassword)   : '';

//     this.showNoDataFoundMessage = false;
//     this.isLoginFailed          = false;

//     const cookiePayload: UserCookieData = {
//       CandidateName:  this.CandidateName,
//       AccessToken:    this.AccessToken,
//       Department:     this.Department,
//       DepartmentName: this.DepartmentName,
//       Designation:    this.Designation,
//       EmailId:        this.EmailId,
//       MobileNo:       this.MobileNo,
//       UserRole:       this.UserRole,
//       SupervisorName: this.SupervisorName,
//       ProofNumber:    this.ProofNumber,
//       ProofName:      this.ProofName,
//     };

//     this.cookieService.set('authData', JSON.stringify(cookiePayload), { path: '/' });

//     // this.resetLoaders();


//     // Write session BEFORE navigating so the destination component can read it
//     // on its own ngOnInit without a timing gap.
//     this.authSession.addToSession(this.UserData);

//     const rawFlag           = user.isPasswordUpdated ?? user.IsPasswordUpdated;
//     const isPasswordUpdated =
//       rawFlag === true                          ||
//       rawFlag === 1                             ||
//       String(rawFlag).toLowerCase() === 'true' ||
//       String(rawFlag) === '1';

//     if (!isPasswordUpdated) {
//     //   this.navigateTo(this.BookId, this.name, 'SecurityIssue');
//     // } else {
//       this.navigateTo(this.BookId, this.name, 'SubmitManuScript');
//     }
//   }

//   /** @deprecated Use setUserData(). Kept for backward compat. */
//   SetUserData(response: any): void {
//     this.setUserData(response);
//   }

//   // ── Login failure helpers ─────────────────────────────────────────────────────
//   loginFailed(_error?: any): void {
//     this.resetLoaders();
//     this.isLoginFailed = true;
//     swal.fire({
//       title: 'Login Failed',
//       text:  'Login details are Invalid!',
//       icon:  'warning',
//     });
//   }

//   /** @deprecated Use loginFailed(). Kept for backward compat. */
//   LoginFailed(error: any): void {
//     this.loginFailed(error);
//   }

//   private handleLoginFailure(message: string): void {
//     this.resetLoaders();
//     this.showNoDataFoundMessage = true;
//     this.errorMessage           = message;
//     this.isLoginFailed          = true;

//     swal.fire({
//       title:             'Login Failed',
//       text:              message,
//       icon:              'warning',
//       confirmButtonText: 'OK',
//     });
//     // Do NOT navigate back to ExternalLogin on confirm — the user stays on
//     // the form so they can correct their credentials and retry without a
//     // full round-trip.
//   }

//   // ── Role-based dashboard redirect (post-auth helper) ─────────────────────────
//   redirectToDashboard(): void {
//     const roles  = this.UserRole ? (this.UserRole as string).split(',') : [];
//     const routes: Record<string, string> = {
//       '0': '/EditorDashboard',
//       '1': '/author-dashboard',
//       '2': '/reviewer-dashboard',
//       '3': '/PublisherDashboard',
//     };
//     const match = roles.find((r: string) => routes[r]);
//     this.router.navigate([match ? routes[match] : '/default-dashboard']);
//   }

//   /** @deprecated Use redirectToDashboard(). */
//   RedirectToDashboard(): void {
//     this.redirectToDashboard();
//   }

//   // ── User roles fetch ──────────────────────────────────────────────────────────
//   getUserRolesForId(): void {
//     this.editorRole    = false;
//     this.authorRole    = false;
//     this.reviewerRole  = false;
//     this.publisherRole = false;

//     this.lpuWebServices.GetUserRolesforUser(this.EmailId).subscribe({
//       next: (response) => {
//         if (response?.item1?.length > 0) {
//           this.UserRolesData  = response.item1[0];
//           const currentRoles  = this.UserRolesData?.userRole ?? this.UserRolesData?.UserRole;
//           const roles: string[] = currentRoles
//             ? currentRoles.split(',').map((r: string) => r.trim())
//             : [];

//           this.UserRolesArray = roles.map((role) => {
//             const key   = String(role);
//             const label = this.roleMapping[key] ?? key;
//             if (key === '0') this.editorRole    = true;
//             if (key === '1') this.authorRole    = true;
//             if (key === '2') this.reviewerRole  = true;
//             if (key === '3') this.publisherRole = true;
//             return { value: key, label, id: label.replace(/\s+/g, '') };
//           });
//         } else {
//           this.UserRolesArray = [];
//         }
//       },
//       error: (err) => {
//         console.error('Error fetching user roles:', err);
//         this.UserRolesArray = [];
//         this.isLoginFailed  = true;
//       },
//     });
//   }

//   /** @deprecated Use getUserRolesForId(). */
//   getUserRolesforId(): void {
//     this.getUserRolesForId();
//   }
// }