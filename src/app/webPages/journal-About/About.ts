import { Component, OnInit, signal, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DatePipe, CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { LpujournalbookService } from '../../_services/lpujournalbook.service';
import { NgbCarouselModule } from '@ng-bootstrap/ng-bootstrap';
import { TopBar } from '../top-bar/top-bar';
import { JournalcarouselComponent } from '../../shared/JournalCarousel/journalcarousel.component';
import { JournalInnerMenuComponent } from "../Journal-Inner-Menu/journal-inner-menu.component";
import { JournalDetailsTabComponent } from '../Details-Tab/DetailsTab';

// Services


@Component({
  selector: 'app-journal-about',
  templateUrl: './About.html',
  styleUrls: ['./About.scss'],
  standalone: true,
//   imports: [CommonModule, DatePipe] 
  changeDetection: ChangeDetectionStrategy.OnPush,

  imports: [CommonModule, TopBar, NgbCarouselModule, JournalInnerMenuComponent, JournalDetailsTabComponent],

})
export class JournalAboutComponents implements OnInit {
  // Dependency Injection (Modern Style)
  private journalService = inject(LpujournalbookService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // State Management using Signals
  bookData = signal<any>(null);
  detailsArray = signal<any[]>([]);
  imageLoadError = signal<boolean>(false);
  
  BookId = signal<string | null>(null);
  name = signal<string>('');
  
  // Editor Signals
  EditorInChief = signal<any[]>([]);
  AssociateEditor = signal<any[]>([]);
  ManagingEditor = signal<any[]>([]);
  AssistantEditors = signal<any[]>([]);
  EditorialboardmembersNational = signal<any[]>([]);
  EditorialboardmembersInterNational = signal<any[]>([]);

  ngOnInit(): void {
    const idParam = this.route.snapshot.params['Id'];
    const nameParam = this.route.snapshot.params['name'];

    if (idParam) {
      this.BookId.set(idParam);
      this.name.set(nameParam);
      
      this.fetchJournalData(idParam);
      this.fetchEditorData(idParam);
    }
  }

  VisitUrl(id: any, name: any, suffix: string): void {
    this.router.navigateByUrl(`${id}/${name}/${suffix}`);
  }

  private fetchJournalData(journalId: string): void {
    this.journalService.GetJournalDetailsforAboutPage(journalId).subscribe({
      next: (response) => {
        if (response.item1?.length > 0) {
          const data = response.item1[0];
          this.bookData.set(data);
          this.processJournalDetails(data.journalDetails);
        } else {
          this.handleError();
        }
      },
      error: () => this.handleError()
    });
  }

  private processJournalDetails(detailsString: string): void {
    if (!detailsString) return;

    const items = detailsString.split('#').map(item => item.trim());
    const formatted = items.map(item => {
      const [key, value] = item.split(':').map(part => part.trim());
      const formattedKey = (key === 'ISSNNo') 
        ? 'ISSN No' 
        : key.replace(/([A-Z0-9])/g, ' $1').trim();
      
      return { key: formattedKey, value };
    });

    this.detailsArray.set(formatted);
  }

  private fetchEditorData(journalId: string): void {
    this.journalService.GetAllJournalEditorsDetails().subscribe((response) => {
      if (response.item1?.length > 0) {
        const filtered = response.item1.filter((item: any) => item.journalId === journalId);
        
        // Update Editor Signals
        this.EditorInChief.set(filtered.filter((e: any) => e.editorType.toLowerCase().includes('editor in chief')));
        this.AssociateEditor.set(filtered.filter((e: any) => e.editorType.toLowerCase().includes('associate editors')));
        this.ManagingEditor.set(filtered.filter((e: any) => e.editorType.toLowerCase().includes('managing editor')));
        this.AssistantEditors.set(filtered.filter((e: any) => e.editorType.toLowerCase().includes('assistant editor')));
        this.EditorialboardmembersNational.set(filtered.filter((e: any) => e.editorType.toLowerCase().includes('national')));
        this.EditorialboardmembersInterNational.set(filtered.filter((e: any) => e.editorType.toLowerCase().includes('international')));
      } else {
        this.router.navigateByUrl('/');
      }
    });
  }

  private handleError(): void {
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: 'Something went wrong!',
      confirmButtonText: 'Ok'
    }).then(() => this.router.navigateByUrl('/'));
  }
}