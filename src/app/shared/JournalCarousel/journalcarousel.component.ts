import { Component, OnInit, inject, ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { register } from 'swiper/element/bundle';
import { LpujournalbookService } from '../../_services/lpujournalbook.service';

// Register Swiper custom elements
register();

@Component({
  selector: 'app-journalcarousel',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './journalcarousel.component.html',
  styleUrls: ['./journalcarousel.component.scss']
})
export class JournalcarouselComponent implements OnInit {
  private journalService = inject(LpujournalbookService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  slides: any[] = [];
  isDataReady = false;
  imageLoadError: boolean[] = [];
  serverUrl = 'https://files.lpu.in/umsweb/Journal/';

  ngOnInit(): void {
    this.getBooksDetail();
  }

  getBooksDetail(): void {
    this.journalService.GetAllBooksDetails().subscribe({
      next: (response) => {
        if (response?.item1?.length > 0) {
          this.slides = response.item1;
          this.imageLoadError = new Array(this.slides.length).fill(false);
          this.isDataReady = true;
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        console.error('API Error:', err);
      }
    });
  }

  getBackgroundColor(index: number): string {
    const colors = ['#D298BD', '#F4ACAC', '#95D2E5'];
    return colors[index % colors.length];
  }

  handleImageError(index: number) {
    this.imageLoadError[index] = true;
  }

  navigateToUrl(id: number): void {
    const book = this.slides.find(x => x.id === id);
    if (book) {
      const slug = book.journalTitle.split('(')[0].trim().replace(/\s+/g, '-').replace(/-$/, '');
      this.router.navigateByUrl(`${id}/${slug}/About`);
    }
  }
}

// import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { Router } from '@angular/router';
// import { SlickCarouselModule } from 'ngx-slick-carousel';
// import { LpujournalbookService } from '../../_services/lpujournalbook.service';

// @Component({
//   selector: 'app-journalcarousel',
//   standalone: true,
//   imports: [CommonModule, SlickCarouselModule],
//   templateUrl: './journalcarousel.component.html',
//   styleUrls: ['./journalcarousel.component.scss']
// })
// export class JournalcarouselComponent implements OnInit {
//   private journalService = inject(LpujournalbookService);
//   private router = inject(Router);
//   private cdr = inject(ChangeDetectorRef);

//   slides: any[] = [];
//   isDataLoaded = false; // Flag to control carousel initialization
//   imageLoadError: boolean[] = [];
//   serverUrl = 'https://files.lpu.in/umsweb/Journal/';

//   slideConfig = {
//     slidesToShow: 3,
//     slidesToScroll: 1,
//     autoplay: true,
//     infinite: true,
//     dots: false,
//     arrows: false, // We use custom arrows in HTML
//     responsive: [
//       { breakpoint: 1024, settings: { slidesToShow: 2 } },
//       { breakpoint: 768, settings: { slidesToShow: 1 } }
//     ]
//   };

//   ngOnInit(): void {
//     this.getBooksDetail();
//   }

//   getBooksDetail(): void {
//     this.journalService.GetAllBooksDetails().subscribe({
//       next: (response) => {
//         if (response.item1 && response.item1.length > 0) {
//           this.slides = response.item1;
//           this.imageLoadError = new Array(this.slides.length).fill(false);

//           this.isDataLoaded = true;
//           this.cdr.detectChanges();
//         }
//       },
//       error: (err) => {
//         console.error('Carousel API Error:', err);
//         this.isDataLoaded = false;
//       }
//     });
//   }

//   handleImageError(index: number): void {
//     this.imageLoadError[index] = true;
//   }

//   getBackgroundColor(index: number): string {
//     const colors = ['#D298BD', '#F4ACAC', '#95D2E5'];
//     return colors[index % colors.length];
//   }

//   navigateToUrl(id: number): void {
//     const book = this.slides.find(x => x.id === id);
//     if (book) {
//       const slug = book.journalTitle.split('(')[0].trim().replace(/\s+/g, '-').replace(/-$/, '');
//       this.router.navigateByUrl(`${id}/${slug}/About`);
//     }
//   }
// }