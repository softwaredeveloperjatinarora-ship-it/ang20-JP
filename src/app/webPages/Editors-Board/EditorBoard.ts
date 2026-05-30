import { Component, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
// import { LpujournalbookService } from 'src/app/_services/lpujournalbook.service';
import { LpujournalbookService } from '../../_services/lpujournalbook.service';
import { NgbCarouselModule } from '@ng-bootstrap/ng-bootstrap';
import { TopBar } from '../top-bar/top-bar';
import { JournalInnerMenuComponent } from '../Journal-Inner-Menu/journal-inner-menu.component';

@Component({
  selector: 'app-journal-editor-board',
  templateUrl: './EditorBoard.html',
  styleUrls: ['./EditorBoard.scss'],
  standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,

  imports: [CommonModule, TopBar, NgbCarouselModule, JournalInnerMenuComponent],
})
export class JournalEditorBoardComponent implements OnInit {
  private journalService = inject(LpujournalbookService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Use Signals for reactive state
  BookId = signal<any>(null);
  name = signal<string>('');
  isLoading = signal<boolean>(true);

  // Editor Data Signals
  EditorInChief = signal<any[]>([]);
  AssociateEditor = signal<any[]>([]);
  ManagingEditor = signal<any[]>([]);
  EditorialboardmembersNational = signal<any[]>([]);
  EditorialboardmembersInterNational = signal<any[]>([]);
  EditorialboardmembersReviews = signal<any[]>([]);

  ngOnInit(): void {
    const id = this.route.snapshot.params['Id'];
    const rawName = this.route.snapshot.params['name'];

    if (id) {
      this.BookId.set(id);
      this.name.set(rawName ? rawName.replace(/-/g, ' ') : '');
      this.loadEditorDetails(id);
    }
  }

  private loadEditorDetails(bookId: any): void {
    this.journalService.GetAllJournalEditorsDetails().subscribe({
      next: (response) => {
        if (response.item1 && response.item1.length > 0) {
          const filtered = response.item1.filter((item: any) => item.journalId === bookId);
          this.processEditors(filtered);
          this.isLoading.set(false);
        } else {
          this.handleEmptyData();
        }
      },
      error: () => this.handleEmptyData()
    });
  }

  private processEditors(editors: any[]): void {
    const roles = ["head", "dean", "associate dean", "associate professor", "assistant professor", "professor"];

    const getPriority = (designation: string) => {
      const desc = designation?.toLowerCase() || '';
      const index = roles.findIndex(role => desc.includes(role));
      return index === -1 ? roles.length + 1 : index + 1;
    };

    const sortEditors = (list: any[]) => [...list].sort((a, b) => getPriority(a.designation) - getPriority(b.designation));

    // Filter and assign to signals
    this.EditorInChief.set(editors.filter(e => e.editorType.toLowerCase().includes('editor in chief')));
    this.ManagingEditor.set(editors.filter(e => e.editorType.toLowerCase().includes('managing editor')));
    
    this.AssociateEditor.set(sortEditors(
      editors.filter(e => e.editorType.toLowerCase().includes('associate editors'))
    ));

    this.EditorialboardmembersNational.set(editors.filter(e => e.editorType.toLowerCase().includes('national')));
    this.EditorialboardmembersInterNational.set(editors.filter(e => e.editorType.toLowerCase().includes('international')));
    
    this.EditorialboardmembersReviews.set(sortEditors(
      editors.filter(e => e.editorType.toLowerCase().includes('reviewers'))
    ));
  }

  private handleEmptyData(): void {
    this.isLoading.set(true); // Matches original logic where LoadingData=true triggered redirect
    this.router.navigateByUrl('/');
  }
}