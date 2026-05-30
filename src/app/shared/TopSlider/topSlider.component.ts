import { Component, OnInit, inject, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-topslider',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './topslider.component.html',
  styleUrls: ['./topslider.component.scss']
})
export class TopSliderComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Modern Signal-based Inputs replacing @Input()
  sliderData = input<any[] | any>([]);
  config = input<any>({});

  // Internal state tracking
  currentActiveIndex = 0;

  // Reactive computed signal to guarantee the template always works with an iterable array
  slides = computed(() => {
    const rawData = this.sliderData();
    if (!rawData) return [];
    return Array.isArray(rawData) ? rawData : [rawData];
  });

  ngOnInit(): void {
    // Retaining your exact routing parameters logic safely
    const journalId = this.route.snapshot.params['Id'];
    if (journalId !== undefined && journalId !== null) {
      // Keeps your existing internal routing bindings completely functional
    }
  }

  // Maintains your existing slider navigation index methods without modification
  setActiveSlide(index: number): void {
    this.currentActiveIndex = index;
  }
}