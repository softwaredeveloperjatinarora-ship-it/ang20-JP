import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NgbCarouselModule } from '@ng-bootstrap/ng-bootstrap';
import swal from 'sweetalert2';

// import { LpuCIFWebService } from '../../services/lpu-cifweb.service';
import { TopBar } from '../top-bar/top-bar';
import { EventsCarousel } from '../../shared/EventsCarousel/events-carousel';
import { JournalcarouselComponent } from '../../shared/JournalCarousel/journalcarousel.component';
 
const FALLBACK_INSTRUMENTS = [
  { id: 1,  instrumentId: 0, categoryId: 1,  isActive: true, instrumentName: 'Field Emission Scanning Electron Microscope, FESEM JEOL JSM-7610F-PLUS',        imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_23899918_2_2025_100006_FESEM-Instrument.JPG' },
  { id: 2,  instrumentId: 0, categoryId: 2,  isActive: true, instrumentName: 'Powder XRD (Bruker D8 Advance)',                                                  imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_2005552723_2_2025_100009_XRD-Instrument.JPG' },
  { id: 3,  instrumentId: 0, categoryId: 3,  isActive: true, instrumentName: 'FTIR with Diamond ATR & Pellet accessories (Perkin Elmer Spectrum 2)',             imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_926534728_2_2025_100014_FTIR-Instrument.JPG' },
  { id: 4,  instrumentId: 0, categoryId: 4,  isActive: true, instrumentName: 'Fluorescence Spectrometer (Perkin Elmer LS6500)',                                  imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_1449097689_2_2025_100011_Flourescence-Instrument.JPG' },
  { id: 5,  instrumentId: 0, categoryId: 5,  isActive: true, instrumentName: 'Thermogravimetric analyzer (Perkin Elmer TGA 4000)',                               imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_543001469_2_2025_100012_TGA-Instrument.JPG' },
  { id: 6,  instrumentId: 0, categoryId: 6,  isActive: true, instrumentName: 'Differential scanning calorimeter (Perkin Elmer DSC 6000)',                        imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_1507892084_2_2025_100013_DSC-Instrument.JPG' },
  { id: 9,  instrumentId: 0, categoryId: 7,  isActive: true, instrumentName: 'Gas Chromatography and Mass Spectroscopy, Shimadzu GCMS TQ8040 NX',               imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_2009182246_2_2025_100008_GCMS-Instrument.JPG' },
  { id: 10, instrumentId: 0, categoryId: 8,  isActive: true, instrumentName: 'High Performance and Liquid Chromatography, Shimadzu Prominence LPGE',            imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_34620374_2_2025_100007_HPLC-Instrument.JPG' },
  { id: 11, instrumentId: 0, categoryId: 9,  isActive: true, instrumentName: 'Electrochemical workstation, Metrohm: Multi-Channel Autolab AUT.MAC.204',         imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_1060204202_3_2026_100000_ADP_2248.JPG' },
  { id: 12, instrumentId: 0, categoryId: 10, isActive: true, instrumentName: 'Density meter (Axis Density Meter with analytical balance ALN-220)',              imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_382530855_2_2025_100002_Density_Meter-Instrument.jpg' },
  { id: 13, instrumentId: 0, categoryId: 11, isActive: true, instrumentName: 'Refrigerated Centrifuge (Eppendorf 5804R)',                                        imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_259413724_2_2025_100003_Refrigerated_Centirfuge-Instrument.JPG' },
  { id: 23, instrumentId: 0, categoryId: 0,  isActive: true, instrumentName: 'Distilled Water (milli-Q water)',                                                  imageUrl: 'https://files.lpu.in/umsweb/CIFDocuments/Instrument_507378691_3_2025_100015_noImage.jpg' },
];

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
  standalone: true,
 
  changeDetection: ChangeDetectionStrategy.OnPush,

  imports: [CommonModule, TopBar, NgbCarouselModule, JournalcarouselComponent],

  
})
export class HomePage implements OnInit {

  // private readonly cifWebService = inject(LpuCIFWebService);
  private readonly router        = inject(Router);
  private readonly route         = inject(ActivatedRoute);


  @ViewChild('facilitiesSection') facilitiesSection!: ElementRef;
  readonly tmpsInstrumentsDataData = signal<typeof FALLBACK_INSTRUMENTS>([]);

  
  readonly loadingIndicator       = signal(false);
  readonly isLoading              = signal(true);


  readonly loadingStates = signal<boolean[]>([]);

 

  ngOnInit(): void {
    
  }

 
  goto(path: string): void {
    this.router.navigateByUrl(path);
  }

  VisitUrl(suffix: string, name: string, id: number, catId: number): void {
    this.router.navigateByUrl(
      `${suffix}/${encodeURIComponent(name.slice(0, 10))}/${id}/${catId}`
    );
  }
 
}





















































































 












         













































































































































