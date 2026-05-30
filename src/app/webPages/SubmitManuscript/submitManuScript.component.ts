import { DatePipe } from '@angular/common';
import * as XLSX from 'xlsx';
import * as mammoth from 'mammoth';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  NgForm,
  UntypedFormGroup,
  ValidatorFn,
  FormBuilder,
  Validators,
} from '@angular/forms';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnInit,
  OnDestroy,
  TemplateRef,
  ViewChild,
  signal,
  computed,
  DestroyRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute } from '@angular/router';

 import { AuthService } from '../../_services/auth.service';
import { StorageService } from '../../_services/storage.service';
import { LpujournalbookService } from '../../_services/lpujournalbook.service';
import Swal from 'sweetalert2';
declare var bootstrap: any;
import { LoginSessionService } from '../../_services/login-session.service';
import { CookieService } from 'ngx-cookie-service';
import { Subscription } from 'rxjs';
import { TopSliderComponent } from "../../shared/TopSlider/topSlider.component";
import { JournalInnerMenuComponent } from "../Journal-Inner-Menu/journal-inner-menu.component";
import { JournalmenubarComponent } from "../Journalmenubar/journalmenubar.component";

// --- INTERFACES FOR TYPE SAFETY ---
interface Reviewer {
  emailId: string;
  candidateName: string;
  userType: string;
  mobileNumber?: string;
}

interface ExternalReviewer {
  name: string;
  email: string;
  contact: string;
}

interface Manuscript {
  id: number;
  journalId: number;
  journalTitle: string;
  manuScript: string;
  submissionType: string;
  emailId: string;
  reviewerAssigned?: string | null;
  [key: string]: any;
}

interface TableColumn {
  key: keyof Manuscript | 'reviewerStatus' | 'action';
  header: string;
  type: 'data' | 'file' | 'reviewerList' | 'action';
  cssClass?: string;
}
// ------------------------------------

@Component({
  selector: 'app-submitManuScript-page',
  templateUrl: './submitManuScript.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TopSliderComponent, JournalInnerMenuComponent, JournalmenubarComponent],
  styleUrls: ['./submitManuScript.component.scss'],
})

export class SubmitManuScriptComponent implements OnInit, OnDestroy {
  // ─── Injected Services (Angular 20 inject() pattern) ─────────────────────────
  private readonly storageService = inject(StorageService);
  private readonly authService = inject(AuthService);
  private readonly AuthSession = inject(LoginSessionService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly cookieService = inject(CookieService);
  private readonly journalWebApiService = inject(LpujournalbookService);
  private readonly destroyRef = inject(DestroyRef);

  // ─── ViewChild ────────────────────────────────────────────────────────────────
  @ViewChild('reviewerForm') reviewerForm: NgForm | undefined;

  // ─── User / Session State ─────────────────────────────────────────────────────
  emailId: any = '';
  candidateName: any;
  supervisorName: any;
  mobileNumber: any;
  instituteName: any;
  departmentName: any;
  idProofType: any = 'select';
  idProofNumber: any;
  address: any;
  password: any;
  confirmPassword: any;
  userRole: any = 'select';
  userId: any;
  name: any;
  LoginStatus: any;
  UserRoles: any;
  UserRolesData: any;
  UserRolesArray: { value: string; label: string; id: string }[] = [];
  isLoginFailed = false;
  isEditor = false;
  isReviewer = false;
  isAuthor = false;
  isOther = false;
  isGuest = false;

  // ─── Journal / Book State ─────────────────────────────────────────────────────
  BookId: any;
  JournalId: any = '';
  JournalTitle: any = '';
  JournalSubTitle: any;
  newJournalTitle: any;
  currentJournalTitle = '';
  currentJournalId: any;
  bookData: any;
  JournalDetails: any;
  detailsArray: any;
  NewIdForJournal: any;
  EditorInChief: any;
  AuthorEmailId: any;
  journalListsData: any[] = [];

  // ─── Form State ───────────────────────────────────────────────────────────────
  scriptUploadForm!: FormGroup;
  submitted = false;
  submissionType = '';
  fileStatus = false;
  fileName: any;
  fileData: File | null = null;
  FileData: any;
  fileError: string | null = null;
  selectedFile: File | null = null;
  selectedFiles: File[] = [];
  cartItems: any[] = [];
  showAddToCartButton = true;
  generatedFile: Blob | null = null;
  IsUploading = false;
  dataLoaded = false;
  dataShowing: any = false;
  isLoading = false;
  Reason: any;

  // ─── Pipe / Misc ─────────────────────────────────────────────────────────────
  pipe = new DatePipe('en-CA');

  // ─── Static Dropdown Data ────────────────────────────────────────────────────
  readonly ManuScriptTypes = [
    { ManuScriptId: 1, ManuScriptType: 'Research Paper' },
    { ManuScriptId: 2, ManuScriptType: 'Review Paper' },
    { ManuScriptId: 3, ManuScriptType: 'Short Communication' },
    { ManuScriptId: 4, ManuScriptType: 'Specialised Paper' },
  ];

  readonly SubmissionTypes = [
    { SubmissionTypeId: 1, SubmissionType: 'Manuscript' },
    { SubmissionTypeId: 2, SubmissionType: 'Revised' },
  ];

  readonly SubItemType = [
    { SubmissionTypeId: 1, SubItemType: 'Cover Letter' },
    { SubmissionTypeId: 2, SubItemType: 'Title Page' },
    { SubmissionTypeId: 3, SubItemType: 'Highlights' },
    { SubmissionTypeId: 4, SubItemType: 'Manuscript File' },
    { SubmissionTypeId: 5, SubItemType: 'Table' },
    { SubmissionTypeId: 6, SubItemType: 'Figures' },
    { SubmissionTypeId: 7, SubItemType: 'Supplementary Material' },
    { SubmissionTypeId: 8, SubItemType: 'Conflicts of Intense' },
    { SubmissionTypeId: 9, SubItemType: 'Response to Reviewer' },
  ];

  readonly actionList: any[] = [
    { id: '0', name: 'Editor' },
    { id: '1', name: 'Author' },
    { id: '2', name: 'Reviewer' },
    { id: '13', name: 'Guest' },
  ];

  selectedAction = '';

  // ─── Server Constants ─────────────────────────────────────────────────────────
  readonly SERVER_URL = 'https://files.lpu.in/umsweb/Journal/';
  readonly MAX_INTERNAL_REVIEWERS = 3;
  readonly MAX_EXTERNAL_REVIEWERS = 2;
  readonly pageSizeOptions: number[] = [5, 10, 25, 50];

  // ─── Dashboard Tab State ──────────────────────────────────────────────────────
  selectedDashboard = '';

  // ─── Reviewer Data (Reviewer Dashboard) ──────────────────────────────────────
  ReviewerData: any;
  ReviewerDataColumns: any;
  currentPageReviewer = 1;
  pageSizeReviewer = 10;
  paginatedReviewerData: any[] = [];
  totalPagesReviewer = 1;

  readonly ReviewerdisplayedColumns: string[] = [
    'journalTitle',
    'editorInChief',
    'submissionType',
    'fileUrl',
    'journalId',
  ];

  readonly ReviewerdisplayedColumnsHeader: string[] = [
    'Journal Title',
    'Editor In Chief',
    'Submission Type',
    'Download File',
    'Action',
  ];

  readonly ReviewercolumnHeaders: { [key: string]: string } = {
    journalTitle: 'Journal Title',
    editorInChief: 'Author Name',
    submissionType: 'Submitted Script',
    fileUrl: 'Document',
    journalId: 'Action',
  };

  // ─── Reviewer Remarks Data ────────────────────────────────────────────────────
  ReviewerRemarksData: any[] = [];
  ReviewerRemarksDataColumns: string[] = [];
  filteredReviewerRemarksData: any[] = [];
  searchText = '';
  currentPageReviewerRemarks = 1;
  pageSizeReviewerRemarks = 10;
  paginatedReviewerRemarks: any[] = [];
  totalPagesReviewerRemarks = 1;

  readonly displayedReviewerRemarksColumnHeaders: { [key: string]: string } = {
    reviewerTerm: 'Term Reviewed',
    overallRating: 'Overall Rating',
    commentsForAuthor: 'Comments for Author',
    commentsforEditor: 'Comments for Editor',
    transferResponse: 'Transfer Response',
    newSubjectRating: 'Subject Rating',
    manuscriptRating: 'Manuscript Rating',
    manuscriptOrganisedRating: 'Manuscript Organised Rating',
    journalId: 'Action',
    approvalStatus: 'Status',
    fileUrl: 'Manuscript File',
  };

  readonly ReviewerRemarksdisplayedColumns: string[] = [
    'reviewerTerm',
    'overallRating',
    'commentsForAuthor',
    'commentsforEditor',
    'transferResponse',
    'newSubjectRating',
    'manuscriptRating',
    'manuscriptOrganisedRating',
    'journalId',
    'approvalStatus',
    'fileUrl',
  ];

  // ─── Editor Dashboard Data ────────────────────────────────────────────────────
  EditorData: Manuscript[] = [];
  EditorDataColumns: any;
  currentPageEditor = 1;
  pageSizeEditor = 5;
  paginatedEditorData: any[] = [];
  totalPagesEditor = 1;

  readonly editorTableColumns: TableColumn[] = [
    { key: 'journalTitle', header: 'Journal Title', type: 'data', cssClass: 'd-none d-md-table-cell' },
    { key: 'manuScript', header: 'Manuscript', type: 'data' },
    { key: 'userName', header: 'Submitted By', type: 'data', cssClass: 'd-none d-lg-table-cell' },
    { key: 'submissionType', header: 'Submission Type', type: 'data', cssClass: 'd-none d-lg-table-cell' },
    { key: 'fileUrl', header: 'File', type: 'file' },
    { key: 'reviewerStatus', header: 'Assigned Reviewers', type: 'reviewerList' },
    { key: 'action', header: 'Action', type: 'action' },
  ];

  readonly displayedEditorColumns: string[] = [
    'uploadedOn',
    'manuScript',
    'manuscriptTitle',
    'emailId',
    'userName',
    'submissionType',
    'fileUrl',
  ];

  readonly displayedEditorColumnHeaders: { [key: string]: string } = {
    manuScript: 'Manuscript Type',
    manuScriptTitle: 'Manuscript Title',
    emailId: 'Submitted by',
    userName: 'Corresponding Author',
    uploadedOn: 'Date of Submission',
    fileUrl: 'Document',
    reviewerAssigned: 'Action',
    journalId: 'Delete Action',
  };

  // ─── Reviewer Assignment Modal State ─────────────────────────────────────────
  reviewerList: Reviewer[] = [];
  internalReviewerList: Reviewer[] = [];
  externalReviewerList: Reviewer[] = [];
  internalReviewersList: Reviewer[] = [];
  externalReviewersList: ExternalReviewer[] = [];
  reviewerType: 'internal' | 'external' = 'internal';
  selectedReviewerId = '';
  selectedReviewerIds: string[] = [];
  selectedManuscript: Manuscript | null = null;
  showNewExternalReviewerForm = false;
  externalReviewer: ExternalReviewer = { name: '', email: '', contact: '' };
  externalReviewers: any[] = [{ name: '', email: '', contact: '' }];
  tempExternalUser: ExternalReviewer = { name: '', email: '', contact: '' };
  selectedJournalId: any;
  AssignedById: any;
  RecordId: any;

  // ─── Reviewer Form (for reviews submission) ───────────────────────────────────
  reviewForm = {
    recommendation: '',
    rating: 0,
    commentsToEditor: '',
    commentsToAuthor: '',
    transferAuthorization: '',
    approvalAction: '',
    questions: [
      {
        text: 'The subject addressed in this article is worthy of investigation',
        options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
        answer: '',
      },
      {
        text: 'The information presented is new',
        options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
        answer: '',
      },
      {
        text: 'The conclusions are supported by the data',
        options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
        answer: '',
      },
      {
        text: 'The manuscript is appropriate for the journal',
        options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
        answer: '',
      },
      {
        text: 'Organization of the manuscript is appropriate',
        options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
        answer: '',
      },
      {
        text: 'Figures, tables, and supplementary data are appropriate',
        options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
        answer: '',
      },
    ],
  };

  ManuscriptMasterId: any;

  // ─── Subscriptions ────────────────────────────────────────────────────────────
  private subscriptions = new Subscription();

  // ─── Miscellaneous ────────────────────────────────────────────────────────────
  booksData: any;
  booksDataColumns: any;
  dataSource: any[] = [];
  AllManuScriptType: any;
  AllSubItemTypes: any;
  AllSubmissionTypes: any;
  selectedOption = 'zip';

  // ─── Lifecycle ────────────────────────────────────────────────────────────────
  ngOnInit(): void {
    const bookId: any = (this.BookId = this.route.snapshot.params['Id']);
    const name: any = (this.name = this.route.snapshot.params['name']);
    this.newJournalTitle = name.replace(/-/g, ' ');
    this.currentJournalTitle = this.newJournalTitle;
    this.LoginStatus = this.checkUserLogin();

    if (bookId && !this.isLoginFailed) {
      this.BookId = bookId;
      this.JournalId = bookId;
      this.JournalTitle = name.replace(/-/g, ' ');
      this.showReviewerData(this.userId);
    } else {
      this.navigateTo(this.BookId, this.name, 'ExternalLogin');
    }

    this.loadForm();
    this.scrollToTop();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  // ─── Form Initialisation ──────────────────────────────────────────────────────
  loadForm(): void {
    this.scriptUploadForm = this.fb.group({
      journalTitle: [this.JournalTitle],
      journalId: [this.JournalId],
      ManuScriptTitle: ['', Validators.required],
      ManuScriptType: ['Select', Validators.required],
      SubmissionType: ['Select', Validators.required],
      SubItemType: ['Select'],
      file: [null, Validators.required],
    });
  }

  // ─── Convenience Getters ──────────────────────────────────────────────────────
  get ManuScriptTitle() {
    return this.scriptUploadForm.get('ManuScriptTitle');
  }
  get ManuScriptType() {
    return this.scriptUploadForm.get('ManuScriptType');
  }
  get SubmissionType() {
    return this.scriptUploadForm.get('SubmissionType');
  }

  // ─── Navigation ───────────────────────────────────────────────────────────────
  navigateTo(id: any, name: any, suffix: any): void {
    this.router.navigateByUrl(`${id}/${name}/${suffix}`);
  }

  loginFailed(): void {
    this.navigateTo(this.BookId, this.name, 'ExternalLogin');
  }

  // ─── Auth / Session ───────────────────────────────────────────────────────────
  checkUserLogin(): void {
    const cookieData = this.cookieService.get('authData');
    console.log(`Checking auth cookie: ${cookieData ? 'Found' : 'Not Found'}` + ` | Cookie Value: ${cookieData}`);
    if (cookieData) {
      try {
        const parsed = JSON.parse(cookieData);
        this.userRole = parsed.UserRole;
        this.userId = parsed.EmailId;
        this.supervisorName = parsed.SupervisorName;
        this.departmentName = parsed.DepartmentName;
        this.candidateName = parsed.CandidateName;
        this.isLoginFailed = false;
        alert(`Checking auth cookie: ${cookieData ? 'Found' : 'Not Found'}` + ` | Cookie Value: ${cookieData}`);
      } catch {
        console.error('Error parsing auth cookie.');
      }
    } else {
      this.loginFailed();
    }
  }

  // ─── Dashboard Tab ────────────────────────────────────────────────────────────
  selectDashboard(dashboardId: string): void {
    this.selectedDashboard = dashboardId;
  }

  openAssignReviewerModal(): void {
    const modalEl = document.getElementById('assignReviewerModal');
    if (modalEl) {
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  }

  // ─── File Handling ────────────────────────────────────────────────────────────
  onFileSelected(event: any): void {
    const reader = new FileReader();
    const target = event.target as HTMLInputElement;
    const file: File | null = (target.files as FileList)[0] ?? null;

    if (!file) {
      this.fileData = null;
      this.fileStatus = false;
      return;
    }

    if (file.size > 54_991_576) {
      Swal.fire({ title: 'File size exceeds 25MB. Please upload a smaller file.', text: 'Invalid File size', icon: 'warning' });
      target.value = '';
      this.fileData = null;
      this.fileStatus = false;
      return;
    }

    const fileNameRegex = /^[a-zA-Z0-9._-]+$/;
    if (!fileNameRegex.test(file.name)) {
      const validFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const modifiedFile = new File([file], validFileName, { type: file.type });
      const dt = new DataTransfer();
      dt.items.add(modifiedFile);
      target.files = dt.files;
      this.fileData = modifiedFile;
      this.fileName = validFileName;
    } else {
      this.fileData = file;
      this.fileName = file.name;
    }

    reader.readAsDataURL(this.fileData!);
    reader.onload = () => {
      const result = reader.result as string;
      this.FileData = result.split(',')[1];
      this.fileStatus = true;
    };

    // push the sanitized/modified File (this.fileData) when available;
    // fall back to the original `file` if for some reason fileData is not set.
    this.selectedFiles.push(this.fileData ?? file);
  }

  getFileName(filePath: string): string {
    return filePath.split('\\').pop()?.split('/').pop() ?? '';
  }

  onSelectFileX(fileUrl: string): void {
    window.open(`${this.SERVER_URL}${fileUrl}`, '_blank');
  }

  onSelectFileEditorX(fileUrl: string): void {
    if (fileUrl) {
      window.open(`${this.SERVER_URL}${fileUrl}`, '_blank');
    }
  }

  // ─── Submission Type Change ───────────────────────────────────────────────────
  onSubmissionTypeChange(event: any): void {
    this.submissionType = event.target.value;
    const ctrl = this.scriptUploadForm.get('SubItemType');
    if (this.submissionType === 'Manuscript') {
      ctrl?.setValidators([Validators.required]);
    } else {
      ctrl?.clearValidators();
    }
    ctrl?.updateValueAndValidity();
  }

  // ─── Cart / Upload ────────────────────────────────────────────────────────────
  onSubmit(): void {
    this.submitted = true;
    if (this.scriptUploadForm.invalid) return;

    this.cartItems.push(this.scriptUploadForm.value);
    this.scriptUploadForm.reset();
    this.loadForm();
    this.showAddToCartButton = false;
  }

  removeFromCart(index: number): void {
    this.cartItems.splice(index, 1);
  }

  resetForm(): void {
    this.scriptUploadForm.reset();
    this.selectedFile = null;
    this.fileError = null;
    this.FileData = null;
  }

  generateZip(): void {
    if (!Array.isArray(this.selectedFiles) || this.selectedFiles.length === 0) {
      Swal.fire({ title: 'No files selected', text: 'Please select at least one file to zip.', icon: 'warning' });
      return;
    }

    const zip = new JSZip();
    this.selectedFiles.forEach((file) => {
      // ensure we use a safe filename (File.name should already be sanitized in onFileSelected)
      const name = this.getFileName(file.name || 'file');
      zip.file(name, file as Blob);
    });

    zip
      .generateAsync({ type: 'blob' })
      .then((content: Blob) => {
        if (content instanceof Blob) {
          this.generatedFile = content;
          saveAs(content, 'merged-files.zip');
        } else {
          Swal.fire({ title: 'Error', text: 'Failed to generate zip file.', icon: 'error' });
        }
      })
      .catch((err: any) => {
        console.error('Error generating zip:', err);
        Swal.fire({ title: 'Error', text: "Unable to create zip file. " + (err?.message ?? ''), icon: 'error' });
      });
  }

  uploadFile(): void {
    this.IsUploading = true;
    const reader = new FileReader();
    const fileName = `${this.userId}Manuscript-Requests-Files.zip`;

    if (this.generatedFile) {
      if (this.generatedFile.size > 54_991_576) {
        Swal.fire({ title: 'File size exceeds 50MB. Please upload a smaller file.', text: 'Invalid File size', icon: 'warning' });
        this.fileData = null;
        this.fileStatus = false;
        return;
      }
      reader.readAsDataURL(this.generatedFile);
      reader.onload = () => {
        this.FileData = (reader.result as string).split(',')[1];
        this.fileStatus = true;
      };
    } else {
      this.fileData = null;
      this.fileStatus = false;
    }

    if (!Array.isArray(this.cartItems) || this.cartItems.length === 0) {
      Swal.fire({ title: 'Cart is Empty', text: 'Please add at least one manuscript before uploading.', icon: 'warning' });
      return;
    }

    this.AllManuScriptType = this.cartItems.map((i) => i.ManuScriptType ?? 'NA').join(',');
    this.AllSubItemTypes = this.cartItems.map((i) => (i.SubItemType === 'Select' ? 'NA' : i.SubItemType)).join(',');
    this.AllSubmissionTypes = this.cartItems.map((i) => i.SubmissionType ?? 'NA').join(',');

    const startTime = Date.now();
    const formData = new FormData();
    formData.append('JournalId', this.JournalId);
    formData.append('JournalTitle', this.JournalTitle);
    formData.append('ManuScriptType', this.AllManuScriptType);
    formData.append('SubmissionType', this.AllSubmissionTypes);
    formData.append('SubItemType', this.AllSubItemTypes);
    formData.append('UserId', this.userId);
    formData.append('EditorInchief', this.EditorInChief);
    formData.append('FileUrl', fileName);
    formData.append('Filex', this.generatedFile!, fileName);
    formData.append('File', this.FileData);
    formData.append('AuthorEmailId', this.AuthorEmailId);

    this.journalWebApiService.AddNewJournalMenuScriptData(formData).subscribe({
      next: (data) => {
        const result = data.item1[0]['msg'];
        if (result === 'OK') {
          Swal.fire({ title: 'Manuscripts Uploaded Successfully', text: 'Your manuscripts have been saved successfully.', icon: 'success' }).then(() => window.location.reload());
        } else {
          Swal.fire({ title: 'Error Uploading Manuscripts Failed', icon: 'error' }).then(() => window.location.reload());
        }
        const delay = Math.max(1500 - (Date.now() - startTime), 0);
        setTimeout(() => (this.IsUploading = false), delay);
      },
      error: () => {},
    });

    this.scriptUploadForm.reset();
  }

  // ─── Data Fetching ────────────────────────────────────────────────────────────
  showReviewerData(emailId: any): void {
    this.journalWebApiService.GetMenuScriptForReviewers(emailId).subscribe({
      next: (dataX: any) => {
        this.dataSource = dataX.item1;
        this.dataLoaded = true;
        this.ReviewerData = dataX.item1;
        if (this.ReviewerData.length > 0) {
          this.ReviewerDataColumns = Object.keys(this.ReviewerData[0]);
          this.calculateTotalPagesReviewer();
          this.updatePaginatedDataReviewer();
        }
        this.dataShowing = true;
        this.showEditorData(this.BookId);
        this.loadReviewers(this.BookId);
        this.getJournalDetailsAbout(this.BookId);
        this.showData();
        this.getUserRolesForId();
      },
      error: (error: any) => {
        this.dataShowing = false;
        console.error('Error fetching data', error);
        this.loginFailed();
      },
      complete: () => {
        this.dataShowing = true;
      },
    });
  }

  showEditorData(journalId: any): void {
    this.journalWebApiService.GetAllMenuScriptForJournalId(journalId).subscribe({
      next: (dataX: any) => {
        this.dataSource = dataX.item1;
        this.dataLoaded = true;
        this.EditorData = dataX.item1;
        if (this.EditorData.length > 0) {
          this.EditorDataColumns = Object.keys(this.EditorData[0]);
          this.calculateTotalPagesEditor();
          this.updatePaginatedDataEditor();
        }
        this.dataShowing = true;
      },
      error: (error: any) => {
        this.dataShowing = false;
        console.error('Error fetching data', error);
        this.loginFailed();
      },
      complete: () => {
        this.dataShowing = true;
      },
    });
    this.getAllReviewsData(this.BookId);
  }

  showData(): void {
    this.journalWebApiService.GetAllBooksDetails().subscribe({
      next: (dataX: any) => {
        this.dataSource = dataX.item1;
        this.dataLoaded = true;
        this.booksData = dataX.item1;
        if (this.booksData.length > 0) {
          this.booksDataColumns = Object.keys(this.booksData[0]);
        }
        this.dataShowing = true;
      },
      error: () => {
        this.dataShowing = false;
        this.loginFailed();
      },
      complete: () => {
        this.dataShowing = true;
      },
    });
  }

  getJournalDetailsAbout(journalId: any): void {
    this.journalWebApiService.GetJournalDetailsforAboutPage(journalId).subscribe((response) => {
      if (response.item1?.length > 0) {
        this.bookData = response.item1[0];
        this.JournalDetails = this.bookData['journalDetails'];
        this.EditorInChief = this.bookData?.editorName;
        this.AuthorEmailId = this.bookData?.authorEmailId;
        this.JournalSubTitle = this.bookData?.subTitle;
        this.extractDetails();
      } else {
        this.bookData = [];
        this.loginFailed();
      }
    });
  }

  loadReviewers(journalId: number): void {
    this.subscriptions.add(
      this.journalWebApiService.GetReviewerDetailsForEditors(journalId).subscribe({
        next: (dataX: any) => {
          const all: Reviewer[] = dataX.item1 ?? [];
          this.reviewerList = all;
          this.internalReviewerList = all.filter(
            (r) => !r.userType || r.userType.toLowerCase() === 'null' || r.userType.toLowerCase() === 'internal'
          );
          this.externalReviewerList = all.filter((r) => r.userType?.toLowerCase() === 'external');
        },
        error: (err: any) => {
          console.error('Error fetching reviewers', err);
          this.reviewerList = [];
          this.internalReviewerList = [];
          this.externalReviewerList = [];
        },
      })
    );
  }

  getUserRolesForId(): void {
    const roleMapping: Record<string, string> = {
      '0': 'Editor',
      '1': 'Author/ Submit Manuscript',
      '2': 'Reviewer',
      '3': 'Publisher',
    };

    this.journalWebApiService.GetUserRolesforUser(this.userId).subscribe({
      next: (response) => {
        if (response?.item1?.length > 0) {
          this.UserRolesData = response.item1[0];
          let roles: string[] = this.UserRolesData?.userRole
            ? this.UserRolesData.userRole.split(',').map((r: string) => r.trim())
            : [];
          if (!roles.includes('1')) roles.push('1');

          this.UserRolesArray = roles.map((role: string) => {
            const label = roleMapping[role] ?? role;
            return { value: role, label, id: label.replace(/\s+/g, '') };
          });
        } else {
          this.UserRolesArray = [{ value: '1', label: roleMapping['1'], id: roleMapping['1'].replace(/\s+/g, '') }];
        }
        if (this.UserRolesArray.length > 0) {
          this.selectedDashboard = this.UserRolesArray[0].id;
        }
      },
      error: () => {
        const label = roleMapping['1'];
        this.UserRolesArray = [{ value: '1', label, id: label.replace(/\s+/g, '') }];
        this.selectedDashboard = this.UserRolesArray[0].id;
        this.loginFailed();
      },
    });
  }

  getAllReviewsData(journalId: any): void {
    this.journalWebApiService.GetAllReviewersRemarkss(journalId).subscribe({
      next: (dataXY: any) => {
        this.ReviewerRemarksData = dataXY.item1 ?? [];
        this.filteredReviewerRemarksData = [...this.ReviewerRemarksData];
        if (this.ReviewerRemarksData.length > 0) {
          this.ReviewerRemarksDataColumns = Object.keys(this.ReviewerRemarksData[0]);
          this.calculateTotalPagesReviewerRemarks();
          this.updatePaginatedDataReviewerRemarks();
        }
        this.dataShowing = true;
      },
      error: (err: any) => {
        console.error('Error fetching data', err);
        this.dataShowing = false;
        this.loginFailed();
      },
    });
  }

  // ─── Pagination – Reviewer ────────────────────────────────────────────────────
  calculateTotalPagesReviewer(): void {
    this.totalPagesReviewer = Math.ceil(this.ReviewerData.length / this.pageSizeReviewer);
  }

  updatePaginatedDataReviewer(): void {
    const start = (this.currentPageReviewer - 1) * this.pageSizeReviewer;
    this.paginatedReviewerData = this.ReviewerData.slice(start, start + this.pageSizeReviewer);
  }

  nextPageReviewer(): void {
    if (this.currentPageReviewer < this.totalPagesReviewer) {
      this.currentPageReviewer++;
      this.updatePaginatedDataReviewer();
    }
  }

  previousPageReviewer(): void {
    if (this.currentPageReviewer > 1) {
      this.currentPageReviewer--;
      this.updatePaginatedDataReviewer();
    }
  }

  // ─── Pagination – Reviewer Remarks ───────────────────────────────────────────
  calculateTotalPagesReviewerRemarks(): void {
    this.totalPagesReviewerRemarks = Math.ceil(this.filteredReviewerRemarksData.length / this.pageSizeReviewerRemarks);
  }

  updatePaginatedDataReviewerRemarks(): void {
    const start = (this.currentPageReviewerRemarks - 1) * this.pageSizeReviewerRemarks;
    this.paginatedReviewerRemarks = this.filteredReviewerRemarksData.slice(start, start + this.pageSizeReviewerRemarks);
  }

  applySearch(): void {
    const search = this.searchText.toLowerCase();
    this.filteredReviewerRemarksData = this.ReviewerRemarksData.filter((row) =>
      Object.values(row).some((val) => val?.toString().toLowerCase().includes(search))
    );
    this.currentPageReviewerRemarks = 1;
    this.calculateTotalPagesReviewerRemarks();
    this.updatePaginatedDataReviewerRemarks();
  }

  nextPageReviewerRemarks(): void {
    if (this.currentPageReviewerRemarks < this.totalPagesReviewerRemarks) {
      this.currentPageReviewerRemarks++;
      this.updatePaginatedDataReviewerRemarks();
    }
  }

  previousPageReviewerRemarks(): void {
    if (this.currentPageReviewerRemarks > 1) {
      this.currentPageReviewerRemarks--;
      this.updatePaginatedDataReviewerRemarks();
    }
  }

  // ─── Pagination – Editor ──────────────────────────────────────────────────────
  calculateTotalPagesEditor(): void {
    this.totalPagesEditor = Math.ceil(this.EditorData.length / this.pageSizeEditor) || 1;
    this.currentPageEditor = Math.max(1, Math.min(this.currentPageEditor, this.totalPagesEditor));
  }

  updatePaginatedDataEditor(): void {
    const start = (this.currentPageEditor - 1) * this.pageSizeEditor;
    this.paginatedEditorData = this.EditorData.slice(start, Math.min(start + this.pageSizeEditor, this.EditorData.length));
  }

  onPageSizeChange(newSize: number): void {
    this.pageSizeEditor = newSize;
    this.calculateTotalPagesEditor();
    this.updatePaginatedDataEditor();
  }

  nextPageEditor(): void {
    if (this.currentPageEditor < this.totalPagesEditor) {
      this.currentPageEditor++;
      this.updatePaginatedDataEditor();
    }
  }

  previousPageEditor(): void {
    if (this.currentPageEditor > 1) {
      this.currentPageEditor--;
      this.updatePaginatedDataEditor();
    }
  }

  // ─── Reviewer Assignment – Status Helpers ─────────────────────────────────────
  getAssignmentInfo(row: Manuscript): { displayList: string[]; assigned: boolean; status: string } {
    const assigned = row.reviewerAssigned;
    const isAssigned = !!assigned && assigned.trim().length > 0;
    const displayList = isAssigned
      ? assigned!.split(',').map((e) => e.trim()).filter((e) => e.length > 0)
      : [];
    return { displayList, assigned: isAssigned, status: isAssigned ? 'Assigned' : 'Pending' };
  }

  getReviewerStatus(row: Manuscript): { display: string; assigned: boolean } {
    const assignedData = row.reviewerAssigned;
    const isAssigned = !!assignedData && assignedData.trim().length > 0;
    return { display: isAssigned ? assignedData! : 'Pending', assigned: isAssigned };
  }

  // ─── Reviewer Assignment – Selection ─────────────────────────────────────────
  onTakeAction(rowData: any): void {
    this.selectedJournalId = rowData['journalId'];
    this.AssignedById = rowData['emailId'];
    this.RecordId = rowData['id'];
  }

  onTakeAction2(rowData: any): void {
    this.ManuscriptMasterId = rowData?.['id'];
  }

  onTakeActionChange(rowData: Manuscript): void {
    this.selectedManuscript = rowData;
    this.reviewerType = 'internal';
    this.selectedReviewerId = '';
    this.internalReviewersList = [];
    this.externalReviewersList = [];
    this.tempExternalUser = { name: '', email: '', contact: '' };
    this.showNewExternalReviewerForm = false;
  }

  toggleReviewerSelection(email: string, event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    const index = this.selectedReviewerIds.indexOf(email);
    if (checkbox.checked && index === -1) {
      if (this.selectedReviewerIds.length >= 3) {
        checkbox.checked = false;
        alert('Maximum 3 reviewers can be selected.');
        return;
      }
      this.selectedReviewerIds.push(email);
    } else if (!checkbox.checked && index !== -1) {
      this.selectedReviewerIds.splice(index, 1);
    }
  }

  addReviewerFromDropdown(): void {
    if (!this.selectedReviewerId) return;
    const reviewer = this.reviewerList.find((r) => r.emailId === this.selectedReviewerId);
    if (!reviewer) return;

    const targetList: any[] = this.reviewerType === 'internal' ? this.internalReviewersList : this.externalReviewersList;
    const maxLimit = this.reviewerType === 'internal' ? this.MAX_INTERNAL_REVIEWERS : this.MAX_EXTERNAL_REVIEWERS;

    if (targetList.length >= maxLimit) {
      Swal.fire('Limit Reached', `You can assign at most ${maxLimit} ${this.reviewerType} reviewers.`, 'warning');
      return;
    }

    const isDuplicate = targetList.some((r) =>
      this.reviewerType === 'internal'
        ? (r as Reviewer).emailId === reviewer.emailId
        : (r as ExternalReviewer).email === reviewer.emailId
    );

    if (isDuplicate) {
      Swal.fire('Duplicate', 'This reviewer is already selected.', 'warning');
      return;
    }

    if (this.reviewerType === 'internal') {
      this.internalReviewersList.push(reviewer);
    } else {
      this.externalReviewersList.push({ name: reviewer.candidateName, email: reviewer.emailId, contact: reviewer.mobileNumber ?? '' });
    }

    this.selectedReviewerId = '';
  }

  removeInternalReviewer(index: number): void {
    this.internalReviewersList.splice(index, 1);
  }

  removeExternalReviewer(index: number): void {
    this.externalReviewersList.splice(index, 1);
  }

  toggleNewExternalReviewerForm(): void {
    this.showNewExternalReviewerForm = true;
    this.tempExternalUser = { name: '', email: '', contact: '' };
  }

  addExternalReviewer(): void {
    this.externalReviewers.push({ name: '', email: '', contact: '' });
  }

  resetSelectedReviewers(): void {
    this.selectedReviewerIds = [];
  }

  getSelectedReviewers(): string {
    return this.selectedReviewerIds.map((e) => this.getReviewerNameByEmail(e)).join(', ');
  }

  getReviewerNameByEmail(email: string): string {
    const r = this.reviewerList.find((r) => r.emailId === email);
    return r ? r.candidateName : email;
  }

  isReviewerFormValid(): boolean {
    if (this.reviewerType === 'internal') return this.selectedReviewerIds.length > 0;
    if (this.reviewerType === 'external') return this.isExternalReviewerValid();
    return false;
  }

  isExternalReviewerValid(): boolean {
    return (
      !!this.externalReviewer.name &&
      !!this.externalReviewer.email &&
      /^[0-9]{10}$/.test(this.externalReviewer.contact)
    );
  }

  markAllFieldsTouched(form: NgForm): void {
    Object.values(form.controls).forEach((ctrl) => ctrl.markAsTouched());
  }

  // ─── Reviewer Assignment – API Calls ─────────────────────────────────────────
  assignReviewer(): void {
    if (!this.selectedManuscript) return;
    if (this.reviewerType === 'internal' && this.internalReviewersList.length === 0) {
      Swal.fire('No Reviewer', 'Please add at least one internal reviewer.', 'warning');
      return;
    }
    if (this.reviewerType === 'external' && this.externalReviewersList.length === 0) {
      Swal.fire('No Reviewer', 'Please add at least one external reviewer.', 'warning');
      return;
    }

    const emails =
      this.reviewerType === 'internal'
        ? this.internalReviewersList.map((r) => r.emailId)
        : this.externalReviewersList.map((r) => r.email);

    this.handleFinalAssignment(emails);
  }

  private handleFinalAssignment(emails: string[]): void {
    const { id, journalTitle, manuScript, submissionType, emailId } = this.selectedManuscript!;
    const formData = new FormData();
    formData.append('JournalId', this.BookId);
    formData.append('MultipleAssignedTo', emails.join(','));
    formData.append('SubmittedBy', emailId);
    formData.append('RecordId', id.toString());
    formData.append('JournalTitle', journalTitle);
    formData.append('Manuscript', manuScript);
    formData.append('SubmissionType', submissionType);

    Swal.fire({ title: 'Assigning Reviewers...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    this.subscriptions.add(
      this.journalWebApiService.AssignNewReviewerForJournal(formData).subscribe({
        next: (data) => {
          Swal.close();
          const result = data.item1?.[0]?.['returnData'];
          if (result === 'success') {
            Swal.fire('Reviewers Assigned', 'The assignment was successfully completed.', 'success').then(() => window.location.reload());
          } else {
            Swal.fire('Assignment Failed', data.item1?.[0]?.['msg'] ?? 'Reviewer assignment failed on the server.', 'error');
          }
        },
        error: () => {
          Swal.close();
          Swal.fire('Error', 'Unable to complete the assignment request due to a network or server error.', 'error');
        },
      })
    );
  }

  addNewExternalReviewerFromForm(): void {
    const { name, email, contact } = this.tempExternalUser;
    const manuscript = this.selectedManuscript;

    if (!name || !email || !contact || !manuscript) {
      Swal.fire('Missing Data', 'Please fill all fields and ensure a manuscript is selected.', 'warning');
      return;
    }

    const formData = new FormData();
    formData.append('JournalTitle', this.JournalTitle);
    formData.append('JournalId', this.BookId);
    formData.append('CandidateName', name);
    formData.append('UserEmail', email);
    formData.append('MobileNumber', contact);
    formData.append('UserType', '2');
    formData.append('PasswordText', contact);
    formData.append('SubmittedBy', manuscript.emailId);
    formData.append('AuthorEmailId', manuscript.emailId);
    formData.append('RecordId', manuscript.id.toString());

    this.closeModal(false);
    Swal.fire({ title: 'Adding New Reviewer...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    this.subscriptions.add(
      this.journalWebApiService.AssignExternalReviewerForJournal(formData).subscribe({
        next: (res: any) => {
          const msg = res.item1?.[0]?.['msg'] ?? '';
          if (msg === 'Success') {
            Swal.fire({ title: 'Reviewer Account Created', text: `Account created for ${name}.`, icon: 'success' }).then(() => window.location.reload());
          } else {
            Swal.fire('Account Creation Failed', msg || 'Unknown error occurred.', 'error');
            this.closeModal(true);
          }
        },
        error: () => {
          Swal.fire('Error', 'Failed to create external reviewer account.', 'error');
          this.closeModal(true);
        },
      })
    );
  }

  assignInternalReviewer(data: any): void {
    this.IsUploading = true;
    this.reviewerForm?.resetForm();
    this.journalWebApiService.AssignNewReviewerForJournal(data).subscribe({
      next: (data) => {
        const result = data.item1[0]['returnData'];
        if (result === 'success') {
          Swal.fire({ title: 'Reviewer Assigned', text: data.item1[0]['msg'], icon: 'success' }).then(() => window.location.reload());
        } else {
          Swal.fire({ title: 'Some Technical Issue', text: result, icon: 'error' }).then(() => window.location.reload());
        }
        setTimeout(() => (this.IsUploading = false), 1500);
      },
      error: () => {
        Swal.fire({ title: 'Error Occurred', text: 'Unable to complete the request. Please try again later.', icon: 'error' });
      },
    });
  }

  assignExternalReviewer(data: any): void {
    if (!this.isReviewerFormValid()) return;
    this.journalWebApiService.AssignExternalReviewerForJournal(data).subscribe({
      next: (data) => {
        const result = data.item1[0]['returnData'];
        if (result === 'success') {
          Swal.fire({ title: 'Reviewer Assigned', text: data.item1[0]['msg'], icon: 'success' }).then(() => window.location.reload());
        } else {
          Swal.fire({ title: 'Some Technical Issue', text: result, icon: 'error' }).then(() => window.location.reload());
        }
      },
      error: () => Swal.fire({ title: 'Error Occurred', text: 'Unable to complete the request.', icon: 'error' }),
    });

    bootstrap.Modal.getInstance(document.getElementById('assignReviewerModal'))?.hide();
  }

  private closeModal(reopen: boolean = false): void {
    const el = document.getElementById('assignReviewerModal');
    if (el) {
      const modal = bootstrap.Modal.getInstance(el);
      modal?.hide();
      if (reopen) {
        setTimeout(() => new bootstrap.Modal(el).show(), 500);
      }
    }
  }

  // ─── Review Form Submission ───────────────────────────────────────────────────
  submitReviewerForm(): void {
    const formData = new FormData();
    formData.append('journalId', this.JournalId);
    formData.append('emailId', this.userId);
    formData.append('reviewerTerm', this.reviewForm.recommendation);
    formData.append('overallRating', this.reviewForm.rating.toString());
    formData.append('transferResponse', this.reviewForm.transferAuthorization);
    formData.append('commentsforEditor', this.reviewForm.commentsToEditor);
    formData.append('commentsForAuthor', this.reviewForm.commentsToAuthor);
    formData.append('approvalAction', this.reviewForm.approvalAction);
    formData.append('newSubjectRating', this.reviewForm.questions[0].answer);
    formData.append('newInformationRating', this.reviewForm.questions[1].answer);
    formData.append('newConclusionRating', this.reviewForm.questions[2].answer);
    formData.append('manuscriptRating', this.reviewForm.questions[3].answer);
    formData.append('manuscriptOrganisedRating', this.reviewForm.questions[4].answer);
    formData.append('manuscriptOtherInfoRating', this.reviewForm.questions[5].answer);
    formData.append('manuscriptMasterId', this.ManuscriptMasterId);

    this.journalWebApiService.NewReviewersRemarks(formData).subscribe({
      next: (data) => {
        const result = data.item1[0]['returnData'];
        if (result === 'success') {
          Swal.fire({ title: 'Stored Remarks', text: data.item1[0]['msg'], icon: 'success' }).then(() => {
            this.reviewForm = {
              ...this.reviewForm,
              recommendation: '',
              rating: 0,
              commentsToEditor: '',
              commentsToAuthor: '',
              transferAuthorization: '',
              approvalAction: '',
              questions: this.reviewForm.questions.map((q) => ({ ...q, answer: '' })),
            };
          });
        } else {
          Swal.fire({ title: 'Some Technical Issue', text: result, icon: 'error' }).then(() => window.location.reload());
        }
      },
      error: () => Swal.fire({ title: 'Error Occurred', text: 'Unable to complete the request.', icon: 'error' }),
    });

    bootstrap.Modal.getInstance(document.getElementById('ReviewerModal'))?.hide();
  }

  // ─── Status Change Actions ────────────────────────────────────────────────────
  ChangeApproveStatus(rowData: any): void {
    const formData = new FormData();
    formData.append('Id', rowData.manuscriptId);
    formData.append('Action', 'Approve');

    Swal.fire({
      title: 'Are you sure you want to change the status?',
      text: 'Kindly confirm if the document is valid!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, accept current changes!',
      cancelButtonText: 'No, do not change it',
    }).then((result: any) => {
      if (result.value) {
        this.handleStatusChange(formData, 'Approve');
      } else {
        this.showCancelledSwal();
      }
    });
  }

  DisapproveStatus(rowData: any): void {
    Swal.fire({ title: 'Reason for Disapproval', input: 'text', showCancelButton: true }).then((result) => {
      if (result.value) {
        this.Reason = result.value;
        const formData = new FormData();
        formData.append('Id', rowData.manuscriptId);
        formData.append('DisapprovalReason', this.Reason);
        formData.append('Action', 'Disapprove');
        this.handleStatusChange(formData, 'Disapprove');
      } else {
        this.showCancelledSwal();
      }
    });
  }

  private handleStatusChange(formData: FormData, action: string): void {
    this.journalWebApiService.ApproveDocument(formData).subscribe((data: any) => {
      if (action === 'Approve' && data.responseData === 'Cancel') {
        Swal.fire('No Change!', ' ', 'error');
      } else {
        Swal.fire('Approved/Disapproved successfully!', '', 'success').then(() => window.location.reload());
      }
    });
  }

  onDeleteAction(rowData: any): void {
    this.selectedJournalId = rowData['journalId'];
    this.AssignedById = rowData['emailId'];
    this.RecordId = rowData['id'];

    Swal.fire({ title: 'Disapproval reason', input: 'text', showCancelButton: true }).then((result) => {
      if (result.value) {
        const formData = new FormData();
        formData.append('RecordId', this.RecordId);
        formData.append('DisapprovalReason', result.value);
        formData.append('UpdatedBy', this.AssignedById);
        this.disableDuplicateManuscript(formData);
      } else {
        this.showCancelledSwal();
      }
    });
  }

  private disableDuplicateManuscript(formData: FormData): void {
    this.journalWebApiService.UpdateManuscript(formData).subscribe((data: any) => {
      if (data.item1[0].msg === 'success') {
        Swal.fire('Action Applied!', '', 'success').then(() => window.location.reload());
      } else {
        Swal.fire('Action Failed!', '', 'error').then(() => window.location.reload());
      }
    });
  }

  private showCancelledSwal(): void {
    Swal.fire('Cancelled', ' ', 'error');
  }

  // ─── Journal Details Parsing ──────────────────────────────────────────────────
  extractDetails(): void {
    const items = this.JournalDetails.split('#').map((s: string) => s.trim());
    this.detailsArray = items.map((item: string) => {
      const [key, value] = item.split(':').map((p: string) => p.trim());
      if (key === 'Journal Id') {
        this.NewIdForJournal = value;
        return { key: undefined, value };
      }
      return { key: key.replace(/([A-Z0-9])/g, ' $1').trim(), value };
    });
  }

  // ─── Reviewer Form Reset ──────────────────────────────────────────────────────
  resetReviewerForm(): void {
    this.reviewerForm?.resetForm();
    this.reviewerType = 'internal';
    this.selectedReviewerIds = [];
    this.externalReviewers = [{ name: '', email: '', contact: '' }];
  }

  // ─── Utility ──────────────────────────────────────────────────────────────────
  TakeActionAs(): void {
    if (this.selectedAction === 'Editor') {
      this.isEditor = false;
      this.isGuest = this.isReviewer = false;
      this.isAuthor = true;
    } else if (this.selectedAction === 'Reviewer') {
      this.isReviewer = true;
      this.isEditor = false;
      this.isGuest = this.isAuthor = false;
    } else if (this.selectedAction === 'Author') {
      this.isAuthor = true;
      this.isGuest = this.isEditor = this.isReviewer = false;
    } else if (this.selectedAction === 'Publisher') {
      this.isAuthor = true;
      this.isGuest = this.isEditor = this.isReviewer = false;
    }
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
// export class SubmitManuScriptComponent implements OnInit, OnDestroy {
//   // ─── Injected Services (Angular 20 inject() pattern) ─────────────────────────
//   private readonly storageService = inject(StorageService);
//   private readonly authService = inject(AuthService);
//   private readonly AuthSession = inject(LoginSessionService);
//   private readonly fb = inject(FormBuilder);
//   private readonly router = inject(Router);
//   private readonly route = inject(ActivatedRoute);
//   private readonly cookieService = inject(CookieService);
//   private readonly journalWebApiService = inject(LpujournalbookService);
//   private readonly destroyRef = inject(DestroyRef);

//   // ─── ViewChild ────────────────────────────────────────────────────────────────
//   @ViewChild('reviewerForm') reviewerForm: NgForm | undefined;

//   // ─── User / Session State ─────────────────────────────────────────────────────
//   emailId: any = '';
//   candidateName: any;
//   supervisorName: any;
//   mobileNumber: any;
//   instituteName: any;
//   departmentName: any;
//   idProofType: any = 'select';
//   idProofNumber: any;
//   address: any;
//   password: any;
//   confirmPassword: any;
//   userRole: any = 'select';
//   userId: any;
//   name: any;
//   LoginStatus: any;
//   UserRoles: any;
//   UserRolesData: any;
//   UserRolesArray: { value: string; label: string; id: string }[] = [];
//   isLoginFailed = false;
//   isEditor = false;
//   isReviewer = false;
//   isAuthor = false;
//   isOther = false;
//   isGuest = false;

//   // ─── Journal / Book State ─────────────────────────────────────────────────────
//   BookId: any;
//   JournalId: any = '';
//   JournalTitle: any = '';
//   JournalSubTitle: any;
//   newJournalTitle: any;
//   currentJournalTitle = '';
//   currentJournalId: any;
//   bookData: any;
//   JournalDetails: any;
//   detailsArray: any;
//   NewIdForJournal: any;
//   EditorInChief: any;
//   AuthorEmailId: any;
//   journalListsData: any[] = [];

//   // ─── Form State ───────────────────────────────────────────────────────────────
//   scriptUploadForm!: FormGroup;
//   submitted = false;
//   submissionType = '';
//   fileStatus = false;
//   fileName: any;
//   fileData: File | null = null;
//   FileData: any;
//   fileError: string | null = null;
//   selectedFile: File | null = null;
//   selectedFiles: File[] = [];
//   cartItems: any[] = [];
//   showAddToCartButton = true;
//   generatedFile: Blob | null = null;
//   IsUploading = false;
//   dataLoaded = false;
//   dataShowing: any = false;
//   isLoading = false;
//   Reason: any;

//   // ─── Pipe / Misc ─────────────────────────────────────────────────────────────
//   pipe = new DatePipe('en-CA');

//   // ─── Static Dropdown Data ────────────────────────────────────────────────────
//   readonly ManuScriptTypes = [
//     { ManuScriptId: 1, ManuScriptType: 'Research Paper' },
//     { ManuScriptId: 2, ManuScriptType: 'Review Paper' },
//     { ManuScriptId: 3, ManuScriptType: 'Short Communication' },
//     { ManuScriptId: 4, ManuScriptType: 'Specialised Paper' },
//   ];

//   readonly SubmissionTypes = [
//     { SubmissionTypeId: 1, SubmissionType: 'Manuscript' },
//     { SubmissionTypeId: 2, SubmissionType: 'Revised' },
//   ];

//   readonly SubItemType = [
//     { SubmissionTypeId: 1, SubItemType: 'Cover Letter' },
//     { SubmissionTypeId: 2, SubItemType: 'Title Page' },
//     { SubmissionTypeId: 3, SubItemType: 'Highlights' },
//     { SubmissionTypeId: 4, SubItemType: 'Manuscript File' },
//     { SubmissionTypeId: 5, SubItemType: 'Table' },
//     { SubmissionTypeId: 6, SubItemType: 'Figures' },
//     { SubmissionTypeId: 7, SubItemType: 'Supplementary Material' },
//     { SubmissionTypeId: 8, SubItemType: 'Conflicts of Intense' },
//     { SubmissionTypeId: 9, SubItemType: 'Response to Reviewer' },
//   ];

//   readonly actionList: any[] = [
//     { id: '0', name: 'Editor' },
//     { id: '1', name: 'Author' },
//     { id: '2', name: 'Reviewer' },
//     { id: '13', name: 'Guest' },
//   ];

//   selectedAction = '';

//   // ─── Server Constants ─────────────────────────────────────────────────────────
//   readonly SERVER_URL = 'https://files.lpu.in/umsweb/Journal/';
//   readonly MAX_INTERNAL_REVIEWERS = 3;
//   readonly MAX_EXTERNAL_REVIEWERS = 2;
//   readonly pageSizeOptions: number[] = [5, 10, 25, 50];

//   // ─── Dashboard Tab State ──────────────────────────────────────────────────────
//   selectedDashboard = '';

//   // ─── Reviewer Data (Reviewer Dashboard) ──────────────────────────────────────
//   ReviewerData: any;
//   ReviewerDataColumns: any;
//   currentPageReviewer = 1;
//   pageSizeReviewer = 10;
//   paginatedReviewerData: any[] = [];
//   totalPagesReviewer = 1;

//   readonly ReviewerdisplayedColumns: string[] = [
//     'journalTitle',
//     'editorInChief',
//     'submissionType',
//     'fileUrl',
//     'journalId',
//   ];

//   readonly ReviewerdisplayedColumnsHeader: string[] = [
//     'Journal Title',
//     'Editor In Chief',
//     'Submission Type',
//     'Download File',
//     'Action',
//   ];

//   readonly ReviewercolumnHeaders: { [key: string]: string } = {
//     journalTitle: 'Journal Title',
//     editorInChief: 'Author Name',
//     submissionType: 'Submitted Script',
//     fileUrl: 'Document',
//     journalId: 'Action',
//   };

//   // ─── Reviewer Remarks Data ────────────────────────────────────────────────────
//   ReviewerRemarksData: any[] = [];
//   ReviewerRemarksDataColumns: string[] = [];
//   filteredReviewerRemarksData: any[] = [];
//   searchText = '';
//   currentPageReviewerRemarks = 1;
//   pageSizeReviewerRemarks = 10;
//   paginatedReviewerRemarks: any[] = [];
//   totalPagesReviewerRemarks = 1;

//   readonly displayedReviewerRemarksColumnHeaders: { [key: string]: string } = {
//     reviewerTerm: 'Term Reviewed',
//     overallRating: 'Overall Rating',
//     commentsForAuthor: 'Comments for Author',
//     commentsforEditor: 'Comments for Editor',
//     transferResponse: 'Transfer Response',
//     newSubjectRating: 'Subject Rating',
//     manuscriptRating: 'Manuscript Rating',
//     manuscriptOrganisedRating: 'Manuscript Organised Rating',
//     journalId: 'Action',
//     approvalStatus: 'Status',
//     fileUrl: 'Manuscript File',
//   };

//   readonly ReviewerRemarksdisplayedColumns: string[] = [
//     'reviewerTerm',
//     'overallRating',
//     'commentsForAuthor',
//     'commentsforEditor',
//     'transferResponse',
//     'newSubjectRating',
//     'manuscriptRating',
//     'manuscriptOrganisedRating',
//     'journalId',
//     'approvalStatus',
//     'fileUrl',
//   ];

//   // ─── Editor Dashboard Data ────────────────────────────────────────────────────
//   EditorData: Manuscript[] = [];
//   EditorDataColumns: any;
//   currentPageEditor = 1;
//   pageSizeEditor = 5;
//   paginatedEditorData: any[] = [];
//   totalPagesEditor = 1;

//   readonly editorTableColumns: TableColumn[] = [
//     { key: 'journalTitle', header: 'Journal Title', type: 'data', cssClass: 'd-none d-md-table-cell' },
//     { key: 'manuScript', header: 'Manuscript', type: 'data' },
//     { key: 'userName', header: 'Submitted By', type: 'data', cssClass: 'd-none d-lg-table-cell' },
//     { key: 'submissionType', header: 'Submission Type', type: 'data', cssClass: 'd-none d-lg-table-cell' },
//     { key: 'fileUrl', header: 'File', type: 'file' },
//     { key: 'reviewerStatus', header: 'Assigned Reviewers', type: 'reviewerList' },
//     { key: 'action', header: 'Action', type: 'action' },
//   ];

//   readonly displayedEditorColumns: string[] = [
//     'uploadedOn',
//     'manuScript',
//     'manuscriptTitle',
//     'emailId',
//     'userName',
//     'submissionType',
//     'fileUrl',
//   ];

//   readonly displayedEditorColumnHeaders: { [key: string]: string } = {
//     manuScript: 'Manuscript Type',
//     manuScriptTitle: 'Manuscript Title',
//     emailId: 'Submitted by',
//     userName: 'Corresponding Author',
//     uploadedOn: 'Date of Submission',
//     fileUrl: 'Document',
//     reviewerAssigned: 'Action',
//     journalId: 'Delete Action',
//   };

//   // ─── Reviewer Assignment Modal State ─────────────────────────────────────────
//   reviewerList: Reviewer[] = [];
//   internalReviewerList: Reviewer[] = [];
//   externalReviewerList: Reviewer[] = [];
//   internalReviewersList: Reviewer[] = [];
//   externalReviewersList: ExternalReviewer[] = [];
//   reviewerType: 'internal' | 'external' = 'internal';
//   selectedReviewerId = '';
//   selectedReviewerIds: string[] = [];
//   selectedManuscript: Manuscript | null = null;
//   showNewExternalReviewerForm = false;
//   externalReviewer: ExternalReviewer = { name: '', email: '', contact: '' };
//   externalReviewers: any[] = [{ name: '', email: '', contact: '' }];
//   tempExternalUser: ExternalReviewer = { name: '', email: '', contact: '' };
//   selectedJournalId: any;
//   AssignedById: any;
//   RecordId: any;

//   // ─── Reviewer Form (for reviews submission) ───────────────────────────────────
//   reviewForm = {
//     recommendation: '',
//     rating: 0,
//     commentsToEditor: '',
//     commentsToAuthor: '',
//     transferAuthorization: '',
//     approvalAction: '',
//     questions: [
//       {
//         text: 'The subject addressed in this article is worthy of investigation',
//         options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
//         answer: '',
//       },
//       {
//         text: 'The information presented is new',
//         options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
//         answer: '',
//       },
//       {
//         text: 'The conclusions are supported by the data',
//         options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
//         answer: '',
//       },
//       {
//         text: 'The manuscript is appropriate for the journal',
//         options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
//         answer: '',
//       },
//       {
//         text: 'Organization of the manuscript is appropriate',
//         options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
//         answer: '',
//       },
//       {
//         text: 'Figures, tables, and supplementary data are appropriate',
//         options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
//         answer: '',
//       },
//     ],
//   };

//   ManuscriptMasterId: any;

//   // ─── Subscriptions ────────────────────────────────────────────────────────────
//   private subscriptions = new Subscription();

//   // ─── Miscellaneous ────────────────────────────────────────────────────────────
//   booksData: any;
//   booksDataColumns: any;
//   dataSource: any[] = [];
//   AllManuScriptType: any;
//   AllSubItemTypes: any;
//   AllSubmissionTypes: any;
//   selectedOption = 'zip';

//   // ─── Lifecycle ────────────────────────────────────────────────────────────────
//   ngOnInit(): void {
//     const bookId: any = (this.BookId = this.route.snapshot.params['Id']);
//     const name: any = (this.name = this.route.snapshot.params['name']);
//     this.newJournalTitle = name.replace(/-/g, ' ');
//     this.currentJournalTitle = this.newJournalTitle;
//     this.LoginStatus = this.checkUserLogin();

//     if (bookId && !this.isLoginFailed) {
//       this.BookId = bookId;
//       this.JournalId = bookId;
//       this.JournalTitle = name.replace(/-/g, ' ');
//       this.showReviewerData(this.userId);
//     } else {
//       this.navigateTo(this.BookId, this.name, 'ExternalLogin');
//     }

//     this.loadForm();
//     this.scrollToTop();
//   }

//   ngOnDestroy(): void {
//     this.subscriptions.unsubscribe();
//   }

//   // ─── Form Initialisation ──────────────────────────────────────────────────────
//   loadForm(): void {
//     this.scriptUploadForm = this.fb.group({
//       journalTitle: [this.JournalTitle],
//       journalId: [this.JournalId],
//       ManuScriptTitle: ['', Validators.required],
//       ManuScriptType: ['Select', Validators.required],
//       SubmissionType: ['Select', Validators.required],
//       SubItemType: ['Select'],
//       file: [null, Validators.required],
//     });
//   }

//   // ─── Convenience Getters ──────────────────────────────────────────────────────
//   get ManuScriptTitle() {
//     return this.scriptUploadForm.get('ManuScriptTitle');
//   }
//   get ManuScriptType() {
//     return this.scriptUploadForm.get('ManuScriptType');
//   }
//   get SubmissionType() {
//     return this.scriptUploadForm.get('SubmissionType');
//   }

//   // ─── Navigation ───────────────────────────────────────────────────────────────
//   navigateTo(id: any, name: any, suffix: any): void {
//     this.router.navigateByUrl(`${id}/${name}/${suffix}`);
//   }

//   loginFailed(): void {
//     this.navigateTo(this.BookId, this.name, 'ExternalLogin');
//   }

//   // ─── Auth / Session ───────────────────────────────────────────────────────────
//   checkUserLogin(): void {
//     const cookieData = this.cookieService.get('authData');
//     if (cookieData) {
//       try {
//         const parsed = JSON.parse(cookieData);
//         this.userRole = parsed.UserRole?.length > 0 ? parsed.UserRole : -1;
//         this.userId = parsed.EmailId;
//         this.supervisorName = parsed.SupervisorName;
//         this.departmentName = parsed.DepartmentName;
//         this.candidateName = parsed.CandidateName;
//         this.isLoginFailed = false;
//       } catch {
//         console.error('Error parsing auth cookie.');
//       }
//     } else {
//       this.loginFailed();
//     }
//   }

//   // ─── Dashboard Tab ────────────────────────────────────────────────────────────
//   selectDashboard(dashboardId: string): void {
//     this.selectedDashboard = dashboardId;
//   }

//   openAssignReviewerModal(): void {
//     const modalEl = document.getElementById('assignReviewerModal');
//     if (modalEl) {
//       bootstrap.Modal.getOrCreateInstance(modalEl).show();
//     }
//   }

//   // ─── File Handling ────────────────────────────────────────────────────────────
//   onFileSelected(event: any): void {
//     const reader = new FileReader();
//     const target = event.target as HTMLInputElement;
//     const file: File | null = (target.files as FileList)[0] ?? null;

//     if (!file) {
//       this.fileData = null;
//       this.fileStatus = false;
//       return;
//     }

//     if (file.size > 54_991_576) {
//       Swal.fire({ title: 'File size exceeds 25MB. Please upload a smaller file.', text: 'Invalid File size', icon: 'warning' });
//       target.value = '';
//       this.fileData = null;
//       this.fileStatus = false;
//       return;
//     }

//     const fileNameRegex = /^[a-zA-Z0-9._-]+$/;
//     if (!fileNameRegex.test(file.name)) {
//       const validFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
//       const modifiedFile = new File([file], validFileName, { type: file.type });
//       const dt = new DataTransfer();
//       dt.items.add(modifiedFile);
//       target.files = dt.files;
//       this.fileData = modifiedFile;
//       this.fileName = validFileName;
//     } else {
//       this.fileData = file;
//       this.fileName = file.name;
//     }

//     reader.readAsDataURL(this.fileData!);
//     reader.onload = () => {
//       const result = reader.result as string;
//       this.FileData = result.split(',')[1];
//       this.fileStatus = true;
//     };

//     this.selectedFiles.push(file);
//   }

//   getFileName(filePath: string): string {
//     return filePath.split('\\').pop()?.split('/').pop() ?? '';
//   }

//   onSelectFileX(fileUrl: string): void {
//     window.open(`${this.SERVER_URL}${fileUrl}`, '_blank');
//   }

//   onSelectFileEditorX(fileUrl: string): void {
//     if (fileUrl) {
//       window.open(`${this.SERVER_URL}${fileUrl}`, '_blank');
//     }
//   }

//   // ─── Submission Type Change ───────────────────────────────────────────────────
//   onSubmissionTypeChange(event: any): void {
//     this.submissionType = event.target.value;
//     const ctrl = this.scriptUploadForm.get('SubItemType');
//     if (this.submissionType === 'Manuscript') {
//       ctrl?.setValidators([Validators.required]);
//     } else {
//       ctrl?.clearValidators();
//     }
//     ctrl?.updateValueAndValidity();
//   }

//   // ─── Cart / Upload ────────────────────────────────────────────────────────────
//   onSubmit(): void {
//     this.submitted = true;
//     if (this.scriptUploadForm.invalid) return;

//     this.cartItems.push(this.scriptUploadForm.value);
//     this.scriptUploadForm.reset();
//     this.loadForm();
//     this.showAddToCartButton = false;
//   }

//   removeFromCart(index: number): void {
//     this.cartItems.splice(index, 1);
//   }

//   resetForm(): void {
//     this.scriptUploadForm.reset();
//     this.selectedFile = null;
//     this.fileError = null;
//     this.FileData = null;
//   }

  
//   generateZip(): void {
//     const zip = new JSZip();
//     this.selectedFiles.forEach((file) => zip.file(file.name, file));
//     zip.generateAsync({ type: 'blob' }).then((content: string | Blob | null) => {
//       this.generatedFile = content;
//       saveAs(content, 'merged-files.zip');
//     });
//   }

//   uploadFile(): void {
//     this.IsUploading = true;
//     const reader = new FileReader();
//     const fileName = `${this.userId}Manuscript-Requests-Files.zip`;

//     if (this.generatedFile) {
//       if (this.generatedFile.size > 54_991_576) {
//         Swal.fire({ title: 'File size exceeds 50MB. Please upload a smaller file.', text: 'Invalid File size', icon: 'warning' });
//         this.fileData = null;
//         this.fileStatus = false;
//         return;
//       }
//       reader.readAsDataURL(this.generatedFile);
//       reader.onload = () => {
//         this.FileData = (reader.result as string).split(',')[1];
//         this.fileStatus = true;
//       };
//     } else {
//       this.fileData = null;
//       this.fileStatus = false;
//     }

//     if (!Array.isArray(this.cartItems) || this.cartItems.length === 0) {
//       Swal.fire({ title: 'Cart is Empty', text: 'Please add at least one manuscript before uploading.', icon: 'warning' });
//       return;
//     }

//     this.AllManuScriptType = this.cartItems.map((i) => i.ManuScriptType ?? 'NA').join(',');
//     this.AllSubItemTypes = this.cartItems.map((i) => (i.SubItemType === 'Select' ? 'NA' : i.SubItemType)).join(',');
//     this.AllSubmissionTypes = this.cartItems.map((i) => i.SubmissionType ?? 'NA').join(',');

//     const startTime = Date.now();
//     const formData = new FormData();
//     formData.append('JournalId', this.JournalId);
//     formData.append('JournalTitle', this.JournalTitle);
//     formData.append('ManuScriptType', this.AllManuScriptType);
//     formData.append('SubmissionType', this.AllSubmissionTypes);
//     formData.append('SubItemType', this.AllSubItemTypes);
//     formData.append('UserId', this.userId);
//     formData.append('EditorInchief', this.EditorInChief);
//     formData.append('FileUrl', fileName);
//     formData.append('Filex', this.generatedFile!, fileName);
//     formData.append('File', this.FileData);
//     formData.append('AuthorEmailId', this.AuthorEmailId);

//     this.journalWebApiService.AddNewJournalMenuScriptData(formData).subscribe({
//       next: (data) => {
//         const result = data.item1[0]['msg'];
//         if (result === 'OK') {
//           Swal.fire({ title: 'Manuscripts Uploaded Successfully', text: 'Your manuscripts have been saved successfully.', icon: 'success' }).then(() => window.location.reload());
//         } else {
//           Swal.fire({ title: 'Error Uploading Manuscripts Failed', icon: 'error' }).then(() => window.location.reload());
//         }
//         const delay = Math.max(1500 - (Date.now() - startTime), 0);
//         setTimeout(() => (this.IsUploading = false), delay);
//       },
//       error: () => {},
//     });

//     this.scriptUploadForm.reset();
//   }

//   // ─── Data Fetching ────────────────────────────────────────────────────────────
//   showReviewerData(emailId: any): void {
//     this.journalWebApiService.GetMenuScriptForReviewers(emailId).subscribe({
//       next: (dataX: any) => {
//         this.dataSource = dataX.item1;
//         this.dataLoaded = true;
//         this.ReviewerData = dataX.item1;
//         if (this.ReviewerData.length > 0) {
//           this.ReviewerDataColumns = Object.keys(this.ReviewerData[0]);
//           this.calculateTotalPagesReviewer();
//           this.updatePaginatedDataReviewer();
//         }
//         this.dataShowing = true;
//         this.showEditorData(this.BookId);
//         this.loadReviewers(this.BookId);
//         this.getJournalDetailsAbout(this.BookId);
//         this.showData();
//         this.getUserRolesForId();
//       },
//       error: (error: any) => {
//         this.dataShowing = false;
//         console.error('Error fetching data', error);
//         this.loginFailed();
//       },
//       complete: () => {
//         this.dataShowing = true;
//       },
//     });
//   }

//   showEditorData(journalId: any): void {
//     this.journalWebApiService.GetAllMenuScriptForJournalId(journalId).subscribe({
//       next: (dataX: any) => {
//         this.dataSource = dataX.item1;
//         this.dataLoaded = true;
//         this.EditorData = dataX.item1;
//         if (this.EditorData.length > 0) {
//           this.EditorDataColumns = Object.keys(this.EditorData[0]);
//           this.calculateTotalPagesEditor();
//           this.updatePaginatedDataEditor();
//         }
//         this.dataShowing = true;
//       },
//       error: (error: any) => {
//         this.dataShowing = false;
//         console.error('Error fetching data', error);
//         this.loginFailed();
//       },
//       complete: () => {
//         this.dataShowing = true;
//       },
//     });
//     this.getAllReviewsData(this.BookId);
//   }

//   showData(): void {
//     this.journalWebApiService.GetAllBooksDetails().subscribe({
//       next: (dataX: any) => {
//         this.dataSource = dataX.item1;
//         this.dataLoaded = true;
//         this.booksData = dataX.item1;
//         if (this.booksData.length > 0) {
//           this.booksDataColumns = Object.keys(this.booksData[0]);
//         }
//         this.dataShowing = true;
//       },
//       error: () => {
//         this.dataShowing = false;
//         this.loginFailed();
//       },
//       complete: () => {
//         this.dataShowing = true;
//       },
//     });
//   }

//   getJournalDetailsAbout(journalId: any): void {
//     this.journalWebApiService.GetJournalDetailsforAboutPage(journalId).subscribe((response) => {
//       if (response.item1?.length > 0) {
//         this.bookData = response.item1[0];
//         this.JournalDetails = this.bookData['journalDetails'];
//         this.EditorInChief = this.bookData?.editorName;
//         this.AuthorEmailId = this.bookData?.authorEmailId;
//         this.JournalSubTitle = this.bookData?.subTitle;
//         this.extractDetails();
//       } else {
//         this.bookData = [];
//         this.loginFailed();
//       }
//     });
//   }

//   loadReviewers(journalId: number): void {
//     this.subscriptions.add(
//       this.journalWebApiService.GetReviewerDetailsForEditors(journalId).subscribe({
//         next: (dataX: any) => {
//           const all: Reviewer[] = dataX.item1 ?? [];
//           this.reviewerList = all;
//           this.internalReviewerList = all.filter(
//             (r) => !r.userType || r.userType.toLowerCase() === 'null' || r.userType.toLowerCase() === 'internal'
//           );
//           this.externalReviewerList = all.filter((r) => r.userType?.toLowerCase() === 'external');
//         },
//         error: (err: any) => {
//           console.error('Error fetching reviewers', err);
//           this.reviewerList = [];
//           this.internalReviewerList = [];
//           this.externalReviewerList = [];
//         },
//       })
//     );
//   }

//   getUserRolesForId(): void {
//     const roleMapping: Record<string, string> = {
//       '0': 'Editor',
//       '1': 'Author/ Submit Manuscript',
//       '2': 'Reviewer',
//       '3': 'Publisher',
//     };

//     this.journalWebApiService.GetUserRolesforUser(this.userId).subscribe({
//       next: (response) => {
//         if (response?.item1?.length > 0) {
//           this.UserRolesData = response.item1[0];
//           let roles: string[] = this.UserRolesData?.userRole
//             ? this.UserRolesData.userRole.split(',').map((r: string) => r.trim())
//             : [];
//           if (!roles.includes('1')) roles.push('1');

//           this.UserRolesArray = roles.map((role: string) => {
//             const label = roleMapping[role] ?? role;
//             return { value: role, label, id: label.replace(/\s+/g, '') };
//           });
//         } else {
//           this.UserRolesArray = [{ value: '1', label: roleMapping['1'], id: roleMapping['1'].replace(/\s+/g, '') }];
//         }
//         if (this.UserRolesArray.length > 0) {
//           this.selectedDashboard = this.UserRolesArray[0].id;
//         }
//       },
//       error: () => {
//         const label = roleMapping['1'];
//         this.UserRolesArray = [{ value: '1', label, id: label.replace(/\s+/g, '') }];
//         this.selectedDashboard = this.UserRolesArray[0].id;
//         this.loginFailed();
//       },
//     });
//   }

//   getAllReviewsData(journalId: any): void {
//     this.journalWebApiService.GetAllReviewersRemarkss(journalId).subscribe({
//       next: (dataXY: any) => {
//         this.ReviewerRemarksData = dataXY.item1 ?? [];
//         this.filteredReviewerRemarksData = [...this.ReviewerRemarksData];
//         if (this.ReviewerRemarksData.length > 0) {
//           this.ReviewerRemarksDataColumns = Object.keys(this.ReviewerRemarksData[0]);
//           this.calculateTotalPagesReviewerRemarks();
//           this.updatePaginatedDataReviewerRemarks();
//         }
//         this.dataShowing = true;
//       },
//       error: (err: any) => {
//         console.error('Error fetching data', err);
//         this.dataShowing = false;
//         this.loginFailed();
//       },
//     });
//   }

//   // ─── Pagination – Reviewer ────────────────────────────────────────────────────
//   calculateTotalPagesReviewer(): void {
//     this.totalPagesReviewer = Math.ceil(this.ReviewerData.length / this.pageSizeReviewer);
//   }

//   updatePaginatedDataReviewer(): void {
//     const start = (this.currentPageReviewer - 1) * this.pageSizeReviewer;
//     this.paginatedReviewerData = this.ReviewerData.slice(start, start + this.pageSizeReviewer);
//   }

//   nextPageReviewer(): void {
//     if (this.currentPageReviewer < this.totalPagesReviewer) {
//       this.currentPageReviewer++;
//       this.updatePaginatedDataReviewer();
//     }
//   }

//   previousPageReviewer(): void {
//     if (this.currentPageReviewer > 1) {
//       this.currentPageReviewer--;
//       this.updatePaginatedDataReviewer();
//     }
//   }

//   // ─── Pagination – Reviewer Remarks ───────────────────────────────────────────
//   calculateTotalPagesReviewerRemarks(): void {
//     this.totalPagesReviewerRemarks = Math.ceil(this.filteredReviewerRemarksData.length / this.pageSizeReviewerRemarks);
//   }

//   updatePaginatedDataReviewerRemarks(): void {
//     const start = (this.currentPageReviewerRemarks - 1) * this.pageSizeReviewerRemarks;
//     this.paginatedReviewerRemarks = this.filteredReviewerRemarksData.slice(start, start + this.pageSizeReviewerRemarks);
//   }

//   applySearch(): void {
//     const search = this.searchText.toLowerCase();
//     this.filteredReviewerRemarksData = this.ReviewerRemarksData.filter((row) =>
//       Object.values(row).some((val) => val?.toString().toLowerCase().includes(search))
//     );
//     this.currentPageReviewerRemarks = 1;
//     this.calculateTotalPagesReviewerRemarks();
//     this.updatePaginatedDataReviewerRemarks();
//   }

//   nextPageReviewerRemarks(): void {
//     if (this.currentPageReviewerRemarks < this.totalPagesReviewerRemarks) {
//       this.currentPageReviewerRemarks++;
//       this.updatePaginatedDataReviewerRemarks();
//     }
//   }

//   previousPageReviewerRemarks(): void {
//     if (this.currentPageReviewerRemarks > 1) {
//       this.currentPageReviewerRemarks--;
//       this.updatePaginatedDataReviewerRemarks();
//     }
//   }

//   // ─── Pagination – Editor ──────────────────────────────────────────────────────
//   calculateTotalPagesEditor(): void {
//     this.totalPagesEditor = Math.ceil(this.EditorData.length / this.pageSizeEditor) || 1;
//     this.currentPageEditor = Math.max(1, Math.min(this.currentPageEditor, this.totalPagesEditor));
//   }

//   updatePaginatedDataEditor(): void {
//     const start = (this.currentPageEditor - 1) * this.pageSizeEditor;
//     this.paginatedEditorData = this.EditorData.slice(start, Math.min(start + this.pageSizeEditor, this.EditorData.length));
//   }

//   onPageSizeChange(newSize: number): void {
//     this.pageSizeEditor = newSize;
//     this.calculateTotalPagesEditor();
//     this.updatePaginatedDataEditor();
//   }

//   nextPageEditor(): void {
//     if (this.currentPageEditor < this.totalPagesEditor) {
//       this.currentPageEditor++;
//       this.updatePaginatedDataEditor();
//     }
//   }

//   previousPageEditor(): void {
//     if (this.currentPageEditor > 1) {
//       this.currentPageEditor--;
//       this.updatePaginatedDataEditor();
//     }
//   }

//   // ─── Reviewer Assignment – Status Helpers ─────────────────────────────────────
//   getAssignmentInfo(row: Manuscript): { displayList: string[]; assigned: boolean; status: string } {
//     const assigned = row.reviewerAssigned;
//     const isAssigned = !!assigned && assigned.trim().length > 0;
//     const displayList = isAssigned
//       ? assigned!.split(',').map((e) => e.trim()).filter((e) => e.length > 0)
//       : [];
//     return { displayList, assigned: isAssigned, status: isAssigned ? 'Assigned' : 'Pending' };
//   }

//   getReviewerStatus(row: Manuscript): { display: string; assigned: boolean } {
//     const assignedData = row.reviewerAssigned;
//     const isAssigned = !!assignedData && assignedData.trim().length > 0;
//     return { display: isAssigned ? assignedData! : 'Pending', assigned: isAssigned };
//   }

//   // ─── Reviewer Assignment – Selection ─────────────────────────────────────────
//   onTakeAction(rowData: any): void {
//     this.selectedJournalId = rowData['journalId'];
//     this.AssignedById = rowData['emailId'];
//     this.RecordId = rowData['id'];
//   }

//   onTakeAction2(rowData: any): void {
//     this.ManuscriptMasterId = rowData?.['id'];
//   }

//   onTakeActionChange(rowData: Manuscript): void {
//     this.selectedManuscript = rowData;
//     this.reviewerType = 'internal';
//     this.selectedReviewerId = '';
//     this.internalReviewersList = [];
//     this.externalReviewersList = [];
//     this.tempExternalUser = { name: '', email: '', contact: '' };
//     this.showNewExternalReviewerForm = false;
//   }

//   toggleReviewerSelection(email: string, event: Event): void {
//     const checkbox = event.target as HTMLInputElement;
//     const index = this.selectedReviewerIds.indexOf(email);
//     if (checkbox.checked && index === -1) {
//       if (this.selectedReviewerIds.length >= 3) {
//         checkbox.checked = false;
//         alert('Maximum 3 reviewers can be selected.');
//         return;
//       }
//       this.selectedReviewerIds.push(email);
//     } else if (!checkbox.checked && index !== -1) {
//       this.selectedReviewerIds.splice(index, 1);
//     }
//   }

//   addReviewerFromDropdown(): void {
//     if (!this.selectedReviewerId) return;
//     const reviewer = this.reviewerList.find((r) => r.emailId === this.selectedReviewerId);
//     if (!reviewer) return;

//     const targetList: any[] = this.reviewerType === 'internal' ? this.internalReviewersList : this.externalReviewersList;
//     const maxLimit = this.reviewerType === 'internal' ? this.MAX_INTERNAL_REVIEWERS : this.MAX_EXTERNAL_REVIEWERS;

//     if (targetList.length >= maxLimit) {
//       Swal.fire('Limit Reached', `You can assign at most ${maxLimit} ${this.reviewerType} reviewers.`, 'warning');
//       return;
//     }

//     const isDuplicate = targetList.some((r) =>
//       this.reviewerType === 'internal'
//         ? (r as Reviewer).emailId === reviewer.emailId
//         : (r as ExternalReviewer).email === reviewer.emailId
//     );

//     if (isDuplicate) {
//       Swal.fire('Duplicate', 'This reviewer is already selected.', 'warning');
//       return;
//     }

//     if (this.reviewerType === 'internal') {
//       this.internalReviewersList.push(reviewer);
//     } else {
//       this.externalReviewersList.push({ name: reviewer.candidateName, email: reviewer.emailId, contact: reviewer.mobileNumber ?? '' });
//     }

//     this.selectedReviewerId = '';
//   }

//   removeInternalReviewer(index: number): void {
//     this.internalReviewersList.splice(index, 1);
//   }

//   removeExternalReviewer(index: number): void {
//     this.externalReviewersList.splice(index, 1);
//   }

//   toggleNewExternalReviewerForm(): void {
//     this.showNewExternalReviewerForm = true;
//     this.tempExternalUser = { name: '', email: '', contact: '' };
//   }

//   addExternalReviewer(): void {
//     this.externalReviewers.push({ name: '', email: '', contact: '' });
//   }

//   resetSelectedReviewers(): void {
//     this.selectedReviewerIds = [];
//   }

//   getSelectedReviewers(): string {
//     return this.selectedReviewerIds.map((e) => this.getReviewerNameByEmail(e)).join(', ');
//   }

//   getReviewerNameByEmail(email: string): string {
//     const r = this.reviewerList.find((r) => r.emailId === email);
//     return r ? r.candidateName : email;
//   }

//   isReviewerFormValid(): boolean {
//     if (this.reviewerType === 'internal') return this.selectedReviewerIds.length > 0;
//     if (this.reviewerType === 'external') return this.isExternalReviewerValid();
//     return false;
//   }

//   isExternalReviewerValid(): boolean {
//     return (
//       !!this.externalReviewer.name &&
//       !!this.externalReviewer.email &&
//       /^[0-9]{10}$/.test(this.externalReviewer.contact)
//     );
//   }

//   markAllFieldsTouched(form: NgForm): void {
//     Object.values(form.controls).forEach((ctrl) => ctrl.markAsTouched());
//   }

//   // ─── Reviewer Assignment – API Calls ─────────────────────────────────────────
//   assignReviewer(): void {
//     if (!this.selectedManuscript) return;
//     if (this.reviewerType === 'internal' && this.internalReviewersList.length === 0) {
//       Swal.fire('No Reviewer', 'Please add at least one internal reviewer.', 'warning');
//       return;
//     }
//     if (this.reviewerType === 'external' && this.externalReviewersList.length === 0) {
//       Swal.fire('No Reviewer', 'Please add at least one external reviewer.', 'warning');
//       return;
//     }

//     const emails =
//       this.reviewerType === 'internal'
//         ? this.internalReviewersList.map((r) => r.emailId)
//         : this.externalReviewersList.map((r) => r.email);

//     this.handleFinalAssignment(emails);
//   }

//   private handleFinalAssignment(emails: string[]): void {
//     const { id, journalTitle, manuScript, submissionType, emailId } = this.selectedManuscript!;
//     const formData = new FormData();
//     formData.append('JournalId', this.BookId);
//     formData.append('MultipleAssignedTo', emails.join(','));
//     formData.append('SubmittedBy', emailId);
//     formData.append('RecordId', id.toString());
//     formData.append('JournalTitle', journalTitle);
//     formData.append('Manuscript', manuScript);
//     formData.append('SubmissionType', submissionType);

//     Swal.fire({ title: 'Assigning Reviewers...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

//     this.subscriptions.add(
//       this.journalWebApiService.AssignNewReviewerForJournal(formData).subscribe({
//         next: (data) => {
//           Swal.close();
//           const result = data.item1?.[0]?.['returnData'];
//           if (result === 'success') {
//             Swal.fire('Reviewers Assigned', 'The assignment was successfully completed.', 'success').then(() => window.location.reload());
//           } else {
//             Swal.fire('Assignment Failed', data.item1?.[0]?.['msg'] ?? 'Reviewer assignment failed on the server.', 'error');
//           }
//         },
//         error: () => {
//           Swal.close();
//           Swal.fire('Error', 'Unable to complete the assignment request due to a network or server error.', 'error');
//         },
//       })
//     );
//   }

//   addNewExternalReviewerFromForm(): void {
//     const { name, email, contact } = this.tempExternalUser;
//     const manuscript = this.selectedManuscript;

//     if (!name || !email || !contact || !manuscript) {
//       Swal.fire('Missing Data', 'Please fill all fields and ensure a manuscript is selected.', 'warning');
//       return;
//     }

//     const formData = new FormData();
//     formData.append('JournalTitle', this.JournalTitle);
//     formData.append('JournalId', this.BookId);
//     formData.append('CandidateName', name);
//     formData.append('UserEmail', email);
//     formData.append('MobileNumber', contact);
//     formData.append('UserType', '2');
//     formData.append('PasswordText', contact);
//     formData.append('SubmittedBy', manuscript.emailId);
//     formData.append('AuthorEmailId', manuscript.emailId);
//     formData.append('RecordId', manuscript.id.toString());

//     this.closeModal(false);
//     Swal.fire({ title: 'Adding New Reviewer...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

//     this.subscriptions.add(
//       this.journalWebApiService.AssignExternalReviewerForJournal(formData).subscribe({
//         next: (res: any) => {
//           const msg = res.item1?.[0]?.['msg'] ?? '';
//           if (msg === 'Success') {
//             Swal.fire({ title: 'Reviewer Account Created', text: `Account created for ${name}.`, icon: 'success' }).then(() => window.location.reload());
//           } else {
//             Swal.fire('Account Creation Failed', msg || 'Unknown error occurred.', 'error');
//             this.closeModal(true);
//           }
//         },
//         error: () => {
//           Swal.fire('Error', 'Failed to create external reviewer account.', 'error');
//           this.closeModal(true);
//         },
//       })
//     );
//   }

//   assignInternalReviewer(data: any): void {
//     this.IsUploading = true;
//     this.reviewerForm?.resetForm();
//     this.journalWebApiService.AssignNewReviewerForJournal(data).subscribe({
//       next: (data) => {
//         const result = data.item1[0]['returnData'];
//         if (result === 'success') {
//           Swal.fire({ title: 'Reviewer Assigned', text: data.item1[0]['msg'], icon: 'success' }).then(() => window.location.reload());
//         } else {
//           Swal.fire({ title: 'Some Technical Issue', text: result, icon: 'error' }).then(() => window.location.reload());
//         }
//         setTimeout(() => (this.IsUploading = false), 1500);
//       },
//       error: () => {
//         Swal.fire({ title: 'Error Occurred', text: 'Unable to complete the request. Please try again later.', icon: 'error' });
//       },
//     });
//   }

//   assignExternalReviewer(data: any): void {
//     if (!this.isReviewerFormValid()) return;
//     this.journalWebApiService.AssignExternalReviewerForJournal(data).subscribe({
//       next: (data) => {
//         const result = data.item1[0]['returnData'];
//         if (result === 'success') {
//           Swal.fire({ title: 'Reviewer Assigned', text: data.item1[0]['msg'], icon: 'success' }).then(() => window.location.reload());
//         } else {
//           Swal.fire({ title: 'Some Technical Issue', text: result, icon: 'error' }).then(() => window.location.reload());
//         }
//       },
//       error: () => Swal.fire({ title: 'Error Occurred', text: 'Unable to complete the request.', icon: 'error' }),
//     });

//     bootstrap.Modal.getInstance(document.getElementById('assignReviewerModal'))?.hide();
//   }

//   private closeModal(reopen: boolean = false): void {
//     const el = document.getElementById('assignReviewerModal');
//     if (el) {
//       const modal = bootstrap.Modal.getInstance(el);
//       modal?.hide();
//       if (reopen) {
//         setTimeout(() => new bootstrap.Modal(el).show(), 500);
//       }
//     }
//   }

//   // ─── Review Form Submission ───────────────────────────────────────────────────
//   submitReviewerForm(): void {
//     const formData = new FormData();
//     formData.append('journalId', this.JournalId);
//     formData.append('emailId', this.userId);
//     formData.append('reviewerTerm', this.reviewForm.recommendation);
//     formData.append('overallRating', this.reviewForm.rating.toString());
//     formData.append('transferResponse', this.reviewForm.transferAuthorization);
//     formData.append('commentsforEditor', this.reviewForm.commentsToEditor);
//     formData.append('commentsForAuthor', this.reviewForm.commentsToAuthor);
//     formData.append('approvalAction', this.reviewForm.approvalAction);
//     formData.append('newSubjectRating', this.reviewForm.questions[0].answer);
//     formData.append('newInformationRating', this.reviewForm.questions[1].answer);
//     formData.append('newConclusionRating', this.reviewForm.questions[2].answer);
//     formData.append('manuscriptRating', this.reviewForm.questions[3].answer);
//     formData.append('manuscriptOrganisedRating', this.reviewForm.questions[4].answer);
//     formData.append('manuscriptOtherInfoRating', this.reviewForm.questions[5].answer);
//     formData.append('manuscriptMasterId', this.ManuscriptMasterId);

//     this.journalWebApiService.NewReviewersRemarks(formData).subscribe({
//       next: (data) => {
//         const result = data.item1[0]['returnData'];
//         if (result === 'success') {
//           Swal.fire({ title: 'Stored Remarks', text: data.item1[0]['msg'], icon: 'success' }).then(() => {
//             this.reviewForm = {
//               ...this.reviewForm,
//               recommendation: '',
//               rating: 0,
//               commentsToEditor: '',
//               commentsToAuthor: '',
//               transferAuthorization: '',
//               approvalAction: '',
//               questions: this.reviewForm.questions.map((q) => ({ ...q, answer: '' })),
//             };
//           });
//         } else {
//           Swal.fire({ title: 'Some Technical Issue', text: result, icon: 'error' }).then(() => window.location.reload());
//         }
//       },
//       error: () => Swal.fire({ title: 'Error Occurred', text: 'Unable to complete the request.', icon: 'error' }),
//     });

//     bootstrap.Modal.getInstance(document.getElementById('ReviewerModal'))?.hide();
//   }

//   // ─── Status Change Actions ────────────────────────────────────────────────────
//   ChangeApproveStatus(rowData: any): void {
//     const formData = new FormData();
//     formData.append('Id', rowData.manuscriptId);
//     formData.append('Action', 'Approve');

//     Swal.fire({
//       title: 'Are you sure you want to change the status?',
//       text: 'Kindly confirm if the document is valid!',
//       icon: 'warning',
//       showCancelButton: true,
//       confirmButtonText: 'Yes, accept current changes!',
//       cancelButtonText: 'No, do not change it',
//     }).then((result: any) => {
//       if (result.value) {
//         this.handleStatusChange(formData, 'Approve');
//       } else {
//         this.showCancelledSwal();
//       }
//     });
//   }

//   DisapproveStatus(rowData: any): void {
//     Swal.fire({ title: 'Reason for Disapproval', input: 'text', showCancelButton: true }).then((result) => {
//       if (result.value) {
//         this.Reason = result.value;
//         const formData = new FormData();
//         formData.append('Id', rowData.manuscriptId);
//         formData.append('DisapprovalReason', this.Reason);
//         formData.append('Action', 'Disapprove');
//         this.handleStatusChange(formData, 'Disapprove');
//       } else {
//         this.showCancelledSwal();
//       }
//     });
//   }

//   private handleStatusChange(formData: FormData, action: string): void {
//     this.journalWebApiService.ApproveDocument(formData).subscribe((data: any) => {
//       if (action === 'Approve' && data.responseData === 'Cancel') {
//         Swal.fire('No Change!', ' ', 'error');
//       } else {
//         Swal.fire('Approved/Disapproved successfully!', '', 'success').then(() => window.location.reload());
//       }
//     });
//   }

//   onDeleteAction(rowData: any): void {
//     this.selectedJournalId = rowData['journalId'];
//     this.AssignedById = rowData['emailId'];
//     this.RecordId = rowData['id'];

//     Swal.fire({ title: 'Disapproval reason', input: 'text', showCancelButton: true }).then((result) => {
//       if (result.value) {
//         const formData = new FormData();
//         formData.append('RecordId', this.RecordId);
//         formData.append('DisapprovalReason', result.value);
//         formData.append('UpdatedBy', this.AssignedById);
//         this.disableDuplicateManuscript(formData);
//       } else {
//         this.showCancelledSwal();
//       }
//     });
//   }

//   private disableDuplicateManuscript(formData: FormData): void {
//     this.journalWebApiService.UpdateManuscript(formData).subscribe((data: any) => {
//       if (data.item1[0].msg === 'success') {
//         Swal.fire('Action Applied!', '', 'success').then(() => window.location.reload());
//       } else {
//         Swal.fire('Action Failed!', '', 'error').then(() => window.location.reload());
//       }
//     });
//   }

//   private showCancelledSwal(): void {
//     Swal.fire('Cancelled', ' ', 'error');
//   }

//   // ─── Journal Details Parsing ──────────────────────────────────────────────────
//   extractDetails(): void {
//     const items = this.JournalDetails.split('#').map((s: string) => s.trim());
//     this.detailsArray = items.map((item: string) => {
//       const [key, value] = item.split(':').map((p: string) => p.trim());
//       if (key === 'Journal Id') {
//         this.NewIdForJournal = value;
//         return { key: undefined, value };
//       }
//       return { key: key.replace(/([A-Z0-9])/g, ' $1').trim(), value };
//     });
//   }

//   // ─── Reviewer Form Reset ──────────────────────────────────────────────────────
//   resetReviewerForm(): void {
//     this.reviewerForm?.resetForm();
//     this.reviewerType = 'internal';
//     this.selectedReviewerIds = [];
//     this.externalReviewers = [{ name: '', email: '', contact: '' }];
//   }

//   // ─── Utility ──────────────────────────────────────────────────────────────────
//   TakeActionAs(): void {
//     if (this.selectedAction === 'Editor') {
//       this.isEditor = false;
//       this.isGuest = this.isReviewer = false;
//       this.isAuthor = true;
//     } else if (this.selectedAction === 'Reviewer') {
//       this.isReviewer = true;
//       this.isEditor = false;
//       this.isGuest = this.isAuthor = false;
//     } else if (this.selectedAction === 'Author') {
//       this.isAuthor = true;
//       this.isGuest = this.isEditor = this.isReviewer = false;
//     } else if (this.selectedAction === 'Publisher') {
//       this.isAuthor = true;
//       this.isGuest = this.isEditor = this.isReviewer = false;
//     }
//   }

//   scrollToTop(): void {
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   }
// }
