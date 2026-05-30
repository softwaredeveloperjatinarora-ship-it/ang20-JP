import { Component, OnInit, computed, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-journal-details-tab',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './DetailsTab.html',
  styleUrls: ['./DetailsTab.scss'],
})
export class JournalDetailsTabComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  items = input<any>();
  
  bookId: string | null = null;

  itemsArray = computed(() => {
    const rawItems = this.items();
    if (!rawItems) return [];
    return Array.isArray(rawItems) ? rawItems : [rawItems];
  });

  tabs = [
    { id: 'Introduction', label: 'Introduction', contentKey: 'introduction', paneId: 'Introduction-tab-pane' },
    { id: 'Scope-of-Journal', label: 'Scope of Journal', contentKey: 'scopeofJournal', paneId: 'Scope-of-Journal-tab-pane' },
    { id: 'Thrust-Areas', label: 'Thrust Areas', contentKey: 'thrustArea', paneId: 'Thrust-Areas-tab-pane' },
    { id: 'Article-Types', label: 'Article Types', contentKey: 'articleType', paneId: 'Article-Types-tab-pane' }
  ];

  ngOnInit(): void {
    const routeId = this.route.snapshot.params['Id'];
    if (routeId !== undefined && routeId !== null) {
      this.bookId = routeId;
    }
  }
}
// import { Component, input, inject, OnInit, AfterViewInit, PLATFORM_ID } from '@angular/core';
// import { CommonModule, isPlatformBrowser } from '@angular/common';
// import { ActivatedRoute } from '@angular/router';

// // Declare bootstrap variable to avoid TypeScript errors
// declare var bootstrap: any;

// @Component({
//   selector: 'app-journal-details-tab',
//   templateUrl: './DetailsTab.html',
//   styleUrls: ['./DetailsTab.scss'],
//   standalone: true,
//   imports: [CommonModule]
// })
// export class JournalDetailsTabComponent implements OnInit, AfterViewInit {
//   // Signal-based input (Modern Angular 20 approach)
//   // items = input<any>();
  
//   // private route = inject(ActivatedRoute);

//   // tabs = [
//   //   { id: 'Introduction', label: 'Introduction', contentKey: 'introduction', scrollId: 'journal-scroll' },
//   //   { id: 'Scope-of-Journal', label: 'Scope of Journal', contentKey: 'scopeofJournal', scrollId: 'scope-scroll' },
//   //   { id: 'Thrust-Areas', label: 'Thrust Areas', contentKey: 'thrustArea', scrollId: 'thrust-scroll' },
//   //   { id: 'Article-Types', label: 'Article Types', contentKey: 'articleType', scrollId: 'article-scroll' }
//   // ];

//   // ngOnInit(): void {
//   //   // Logic for route params remains if needed for specific highlighting, 
//   //   // though the UI logic primarily uses the 'items' input.
//   //   const bookId = this.route.snapshot.params['Id'];
//   // }

//   items = input<any>();
  
//   private route = inject(ActivatedRoute);
//   private platformId = inject(PLATFORM_ID);

//   tabs = [
//     { id: 'Introduction', label: 'Introduction', contentKey: 'introduction', scrollId: 'journal-scroll' },
//     { id: 'Scope-of-Journal', label: 'Scope of Journal', contentKey: 'scopeofJournal', scrollId: 'scope-scroll' },
//     { id: 'Thrust-Areas', label: 'Thrust Areas', contentKey: 'thrustArea', scrollId: 'thrust-scroll' },
//     { id: 'Article-Types', label: 'Article Types', contentKey: 'articleType', scrollId: 'article-scroll' }
//   ];

//   ngOnInit(): void {
//     const bookId = this.route.snapshot.params['Id'];
//   }
 
   

//   ngAfterViewInit(): void {
//     if (isPlatformBrowser(this.platformId)) {
//       // Delay initialization slightly to ensure @if and @for have finished rendering
//       setTimeout(() => {
//         this.initializeBootstrapElements();
//       }, 100);
//     }
//   }

//   private initializeBootstrapElements(): void {
//     if (typeof bootstrap !== 'undefined') {
//       // Initialize Tabs
//       const tabTriggerList = Array.from(document.querySelectorAll('[data-bs-toggle="tab"]'));
//       tabTriggerList.forEach((tabTriggerEl) => {
//         new bootstrap.Tab(tabTriggerEl);
//       });

//       // Initialize Accordions (for mobile)
//       const accordionTriggerList = Array.from(document.querySelectorAll('[data-bs-toggle="collapse"]'));
//       accordionTriggerList.forEach((accordionTriggerEl) => {
//         new bootstrap.Collapse(accordionTriggerEl, { toggle: false });
//       });
//     }
//   }
// }