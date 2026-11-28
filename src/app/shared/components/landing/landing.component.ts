import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  HostListener,
  AfterViewChecked,
  QueryList,
  ViewChildren,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import * as AOS from 'aos';
import { ClientService } from '../client.service';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { ConfirmationComponent } from '../../confirmation/confirmation.component';
import { NotifyComponent } from '../../notify/notify.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NzSelectComponent } from 'ng-zorro-antd/select';
import { Carousel } from 'bootstrap';

export interface EventData {
  id: number;
  event_type: string;
  images: string[];
  // add more properties as needed
}

export interface ImageObject {
  image: string;
  fullObject: EventData;
}

export interface feedbackData {
  id: number;
  feedback_status: boolean;
  message: string;
  name: string;
  email: string;
  mobile: string;
  rating: number;
}

export interface feedbackObject {
  feedObject: feedbackData;
}

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss'],
})
export class LandingComponent implements OnInit, AfterViewChecked {
  features: any[] = [];
  bookingOptions: any[] = [];
  pricingOptions: any[] = [];
  vendors: any[] = [];
  ischeck: boolean = false;
  iscontact: boolean = false;
  minDate: Date = new Date();
  maxDate: Date = new Date(new Date().setDate(new Date().getDate() + 60));
  currentYear = new Date().getFullYear();
  responseData: any;
  contact: boolean = false;
  showContent: boolean = true;
  countrycd: any = [];
  itemsPerPage = 5;
  currentIndex = 0;
  paginatedFeatures: any[] = [];
  isScrolled = false;
  isNavbarCollapsed = true;
  activeSection: any = 'home';
  select = 'Select';
  imageObjects: ImageObject[] = [];
  feedObjects: feedbackObject[] = [];
  imageChunks: ImageObject[][] = [];
  feedChunks: feedbackObject[][] = [];
  imageViewgallery: boolean = true;
  arrayImages: any[] = [];
  // images: any[] = [];
  event_name: any;
  isVisible = false;
  filteredFeedbacks: any[] = [];

  openBookingForm(): void {
    this.isVisible = true;
  }
  handleModalClose(): void {
    this.isVisible = false;
  }

  get checkFormData(): any {
    const data = localStorage.getItem('checkFormData');
    return data ? JSON.parse(data) : null;
  }

  isMobileView = window.innerWidth < 767;
  istermsConditions: boolean = false;
  termsCancel() {
    this.istermsConditions = false;
  }
  termsOk() {
    this.istermsConditions = true;
  }

  @HostListener('window:resize')
  onResize() {
    this.isMobileView = window.innerWidth < 1024;
  }

  @ViewChild('livevideo') livevideo!: HTMLVideoElement;

  @ViewChild(NzSelectComponent, { static: false })
  selectElement!: NzSelectComponent;

  constructor(
    private service: ClientService,
    private router: Router //   private _snackBar: MatSnackBar, // private _dialog: MatDialog
  ) {
    this.chunkImages();
    window.addEventListener('scroll', () => {
      this.isScrolled = window.scrollY > 50;
    });
    const savedDialCode = '+91';
    this.updatePhoneNumber(savedDialCode);
  }

  // Disable dates for the start_date picker (from today to 60 days later)
  disabledDate = (current: Date): boolean => {
    const today = new Date(this.minDate.setHours(0, 0, 0, 0));
    const max = new Date(this.maxDate.setHours(0, 0, 0, 0));
    const selected = new Date(current.setHours(0, 0, 0, 0));
    return selected < today || selected > max;
  };

  // Disable dates for end_date picker (must be between start_date and +30 days)
  disabledDate2 = (current: Date): boolean => {
    const today = new Date(this.minDate.setHours(0, 0, 0, 0));
    today.setHours(0, 0, 0, 0);

    const startDateStr = this.checkForm.get('start_date')?.value;
    const min = startDateStr ? new Date(startDateStr) : today;
    min.setHours(0, 0, 0, 0);

    const max = new Date(min);
    max.setDate(min.getDate() + 30);

    const selected = new Date(current);
    selected.setHours(0, 0, 0, 0);

    return selected < min || selected > max;
  };

  disabledDate3 = (current: Date): boolean => {
    const today = new Date(this.minDate.setHours(0, 0, 0, 0));
    today.setHours(0, 0, 0, 0);

    const startDateStr = this.contactForm.get('start_date')?.value;
    const min = startDateStr ? new Date(startDateStr) : today;
    min.setHours(0, 0, 0, 0);

    const max = new Date(min);
    max.setDate(min.getDate() + 30);

    const selected = new Date(current);
    selected.setHours(0, 0, 0, 0);

    return selected < min || selected > max;
  };

  phoneNumberValidator(dialCode: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const rawValue = control.value || '';
      const fullValue = dialCode + rawValue; // Combine the dial code and raw phone number for validation

      // Validate using the full phone number (including dial code)
      const phoneNumber = parsePhoneNumberFromString(fullValue);
      if (phoneNumber && phoneNumber.isValid()) {
        return null; // Validation passed
      }
      return { invalidPhoneNumber: true }; // Validation failed
    };
  }

  onCountryChange(event: any) {
    if (event) {
      const selectedDialCode = event; // Assuming event is just the dial code, not an object
      this.contactForm.get('mobile')?.setValue(null); // Reset mobile input when country code changes
      this.updatePhoneNumber(selectedDialCode); // Update phone number with the new dial code
    }
  }

  updatePhoneNumber(dialCode: string) {
    const control = this.contactForm.get('mobile');
    if (control) {
      const currentValue = control.value || '';
      // Ensure the input always starts with the dial code
      if (!currentValue.startsWith(dialCode)) {
        control.setValue(dialCode + currentValue); // Prepend the dial code
      }

      // Set validators for the updated value
      control.setValidators([
        Validators.required,
        this.phoneNumberValidator(dialCode),
      ]);
      control.updateValueAndValidity();
    }
  }

  onPhoneNumberInput(event: Event, dialCode: string) {
    const input = event.target as HTMLInputElement;
    let value = input.value;

    // Ensure value starts with dial code (for display), but do NOT modify input.value
    if (!value.startsWith(dialCode)) {
      // Let user type freely; don't force prefix in input field
      return;
    }

    // Extract the number part without dial code
    const valueWithoutDialCode = value.slice(dialCode.length);

    // Update the form control silently without affecting the input DOM
    this.contactForm
      .get('mobile')
      ?.setValue(valueWithoutDialCode, { emitEvent: false });
  }

  contactForm = new FormGroup({
    name: new FormControl(null, Validators.required),
    country_code: new FormControl('+91', Validators.required),
    mobile: new FormControl('', [Validators.required]),
    email: new FormControl(null, [
      Validators.required,
      Validators.pattern('[a-zA-Z0-9._-]+@[a-z]+\\.+[a-z]+'),
    ]),
    start_date: new FormControl<string | null>(null),
    end_date: new FormControl<string | null>(null),
    event_type: new FormControl(null),
    participants: new FormControl(null),
    slot: new FormControl(null),
    // status: new FormControl(0),
    acceptedTerms: new FormControl(null, Validators.requiredTrue),
  });

  checkForm = new FormGroup({
    start_date: new FormControl('', Validators.required),
    end_date: new FormControl<string | null>(null),
    event_type: new FormControl(null),
    participants: new FormControl(null),
  });

  eventTypes = [
    { label: 'Select type', value: null },
    { label: 'Birthday', value: 'Birthday' },
    { label: 'Wedding', value: 'Wedding' },
    { label: 'Corporate', value: 'Corporate' },
    { label: 'Other', value: 'Other' },
  ];

  participantOptions = [
    { label: 'Select type', value: null },
    { label: '1 to 50', value: '1 to 50' },
    { label: '50 to 100', value: '50 to 100' },
    { label: '100 to 200', value: '100 to 200' },
    { label: '200 to 300', value: '200 to 300' },
    { label: '300 to 350', value: '300 to 350' },
  ];

  slotOptions = [
    { label: 'Morning', value: 1 },
    { label: 'Evening', value: 2 },
    { label: 'Full Day', value: 3 },
  ];

  dropdownStyle = { maxHeight: '200px', overflowY: 'hidden' };

  isInvalid(controlName: string): boolean {
    const control = this.contactForm.get(controlName);
    return !!(control && control.invalid && control.touched);
  }

  onMetadataLoaded(event: Event) {
    const video = event.target as HTMLVideoElement;
    video.currentTime = 0; // Reset in case it's stuck
    video.muted = true;

    // Force play
    video.play().catch((err) => {
      console.error('Autoplay issue:', err);
    });
  }

  handleSubmit(button: HTMLElement) {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched(); // Show all validation errors

      const termsControl = this.contactForm.get('acceptedTerms');

      if (termsControl?.invalid) {
        // Show tooltip if terms not accepted
        const existingTooltip = (window as any).bootstrap.Tooltip.getInstance(
          button
        );
        if (existingTooltip) {
          existingTooltip.dispose();
        }

        const tooltip = new (window as any).bootstrap.Tooltip(button);
        tooltip.show();

        setTimeout(() => tooltip.dispose(), 2000);
      }

      return; // prevent submission
    }

    // Proceed with submission logic
    this.onSubmit();
  }

  onSubmit(): void {
    // if (this.contactForm.invalid) {
    //   this.contactForm.markAllAsTouched(); // Shows all errors
    //   return;
    // }
    const formValue = this.contactForm.value;
    // If end_date is not set, use start_date
    if (formValue.start_date) {
      const parsedStart = new Date(formValue.start_date);
      if (!isNaN(parsedStart.getTime())) {
        formValue.start_date = parsedStart.toISOString().split('T')[0];
      }
    }

    if (formValue.end_date) {
      const parsedEnd = new Date(formValue.end_date);
      if (!isNaN(parsedEnd.getTime())) {
        formValue.end_date = parsedEnd.toISOString().split('T')[0];
      }
    } else {
      formValue.end_date = formValue.start_date;
    }

    if (this.contactForm.valid) {
      console.log(formValue); // Now trimmed
      this.service.contact_form(formValue).subscribe((res: any) => {
        this.iscontact = true;
        setTimeout(() => {
          this.contactCancel();
        }, 8000);
      });
    }
  }

  onCheck(): void {
    let formValue = this.checkForm.value;

    // If end_date is not provided, default it to start_date
    if (!formValue.end_date) {
      formValue.end_date = formValue.start_date;
    }

    // Format dates to YYYY-MM-DD safely
    const formatDateToLocalISO = (val: any): string => {
      const d = new Date(val);
      if (isNaN(d.getTime())) return '';

      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');

      return `${year}-${month}-${day}`;
    };

    formValue.start_date = formatDateToLocalISO(formValue.start_date);
    formValue.end_date = formatDateToLocalISO(formValue.end_date);

    if (this.checkForm.valid) {
      console.log(formValue);
      this.service.check_form(formValue).subscribe((res: any) => {
        if (res.available == true) {
          this.contact = true;
          this.showContent = false;
          localStorage.setItem('checkFormData', JSON.stringify(formValue));
          this.restoreFormFromLocalStorage();
        } else {
          this.ischeck = true;
          setTimeout(() => {
            this.ischeck = false;
          }, 6000);
        }
      });
    }
  }

  restoreFormFromLocalStorage(): void {
    const saved = localStorage.getItem('checkFormData');
    if (saved) {
      const parsed = JSON.parse(saved);
      this.contactForm.patchValue({
        start_date: parsed.start_date || '',
        end_date: parsed.end_date || parsed.start_date || '',
        participants: parsed.participants || null,
        event_type: parsed.event_type || null,
      });
    }
  }

  onCancel(): void {
    this.contactForm.reset();
    this.checkForm.reset();
    this.contact = false;
    this.showContent = true;
    const savedDialCode = '+91';
    this.contactForm.patchValue({ country_code: savedDialCode });
    this.updatePhoneNumber(savedDialCode);
    // setTimeout(() => this.router.navigate([], { fragment: 'home' }), 1000);
    setTimeout(() => {
      window.location.reload(), localStorage.removeItem('checkFormData');
    }, 1000);
  }

  updatePaginatedFeatures() {
    this.paginatedFeatures = this.features.slice(
      this.currentIndex,
      this.currentIndex + this.itemsPerPage
    );
  }

  nextPage() {
    if (this.currentIndex + this.itemsPerPage < this.features.length) {
      this.currentIndex += this.itemsPerPage;
      this.updatePaginatedFeatures();
    }
  }

  prevPage() {
    if (this.currentIndex > 0) {
      this.currentIndex -= this.itemsPerPage;
      this.updatePaginatedFeatures();
    }
  }

  getStars(rating: number): string[] {
    return Array(5)
      .fill('bi-star')
      .map((star, i) =>
        i < rating ? 'bi-star-fill text-warning' : 'bi-star text-muted'
      );
  }

  private scrollTimeout: any;

  @HostListener('window:scroll', [])
  onWindowScroll() {
    // this.scrollToSection('contact')
    clearTimeout(this.scrollTimeout);
    this.scrollTimeout = setTimeout(() => {
      this.detectActiveSection();
    }, 50);
  }

  private detectActiveSection() {
    const sections = ['home', 'events', 'about', 'contact'];

    for (let sectionId of sections) {
      const section = document.getElementById(sectionId);
      if (section) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 100 && rect.bottom >= 100) {
          this.activeSection = sectionId;
          break;
        }
      }
    }
  }

  ngAfterViewInit() {
    const options = {
      root: null,
      threshold: 0.3,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          this.activeSection = entry.target.id;
        }
      });
    }, options);

    ['home', 'events', 'about', 'contact'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  @ViewChild('scrollContainer', { static: false }) scrollContainer!: ElementRef;

  scrollLeft() {
    this.scrollContainer.nativeElement.scrollBy({
      left: -this.getScrollAmount(),
      behavior: 'smooth',
    });
  }

  scrollToTop(): void {
    window.scrollTo({ top: 50, behavior: 'smooth' });
  }

  scrollRight() {
    this.scrollContainer.nativeElement.scrollBy({
      left: this.getScrollAmount(),
      behavior: 'smooth',
    });
  }

  scrollToSection(sectionId: string): void {
    this.imageViewgallery = true;
    const element = document.getElementById(sectionId);
    if (element) {
      // Immediately update activeSection before scrolling
      this.activeSection = sectionId;

      // Smooth scroll to the section
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  private getScrollAmount(): number {
    const container = this.scrollContainer.nativeElement;
    const card = container.querySelector('.col-md-3, .col-lg-2');
    return card ? card.offsetWidth * 5 : 0;
  }

  toggleNavbar() {
    this.isNavbarCollapsed = !this.isNavbarCollapsed;

    if (!this.isNavbarCollapsed) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
  }
  @ViewChild('mySelect') mySelect!: NzSelectComponent;
  closeNavbar() {
    this.isNavbarCollapsed = true;
    document.body.classList.remove('overflow-hidden');
  }

  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  onTextInput(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (
      charCode > 32 &&
      (charCode < 65 || charCode > 90) &&
      (charCode < 97 || charCode > 122)
    ) {
      return false;
    }
    return true;
  }

  private aosRefreshed = false;
  ngAfterViewChecked(): void {
    if (this.showContent && !this.aosRefreshed) {
      AOS.refresh();
      this.aosRefreshed = true;
    }
  }
  chunkFeedback(): void {
    const chunkSize = 3;
    this.feedChunks = [];
    for (let i = 0; i < this.feedObjects.length; i += chunkSize) {
      this.feedChunks.push(this.feedObjects.slice(i, i + chunkSize));
    }
  }

  chunkImages(): void {
    const chunkSize = 6;
    this.imageChunks = [];
    for (let i = 0; i < this.imageObjects.length; i += chunkSize) {
      this.imageChunks.push(this.imageObjects.slice(i, i + chunkSize));
    }
  }
  // get() {
  //   this.service.addEvent_get().subscribe((data: any) => {
  //     this.imageObjects = data
  //       .filter((item: any) => item.images?.[0])
  //       .map((item: any) => ({
  //         image: item.images[0],
  //         fullObject: item,
  //       }));
  //     console.log('Image-object pairs:', this.imageObjects);
  //     this.chunkImages();
  //   });
  // }/

  get() {
  this.service.addEvent_get().subscribe((data: any) => {
    this.imageObjects = (data ?? [])
      .filter((item: any) => item.images?.[0])
      .map((item: any) => ({
        image: item.images[0],
        fullObject: item,
      }));
    console.log('Image-object pairs:', this.imageObjects);
    this.chunkImages();
  });
}

  onImageClick(obj: EventData): void {
    this.arrayImages = obj.images;
    this.event_name = obj.event_type;
    this.imageViewgallery = false;
    console.log(obj);
  }
  handleBack() {
    this.imageViewgallery = true;
    this.arrayImages = [];
  }

  Feedback() {
    this.service.getFeedbacks().subscribe((data) => {
      // Filter and take first 9 feedbacks
      this.filteredFeedbacks = data
        .filter((item: any) => item.feedback_status === true)
        .slice(0, 9);
      this.feedObjects = this.filteredFeedbacks.map((item: any) => ({
        feedObject: item,
      }));
      this.chunkFeedback();
    });
  }

  Features() {
    this.features = [
      {
        icon: 'bi-people-fill',
        title: '350-Seater Auditorium',
        description:
          'Spacious seating to accommodate your audience comfortably.',
      },
      
      {
        icon: 'bi-soundwave',
        title: 'Advanced Sound System',
        description: 'Experience crystal-clear audio for every performance.',
      },

      {
        icon: 'bi-lightbulb',
        title: 'Professional Lighting',
        description: 'Stage lighting that brings your event to life.',
      },

      {
        icon: 'bi-camera-reels',
        title: 'LED Screens & Projectors',
        description: 'Visual aids for presentations, movies, and more.',
      },

      {
        icon: 'bi-door-open',
        title: 'Green Rooms & Facilities',
        description: 'Comfortable backstage areas for performers.',
      },
      {
        icon: 'bi-wifi',
        title: 'High-Speed Wi-Fi',
        description: 'Stay connected with reliable internet access.',
      },
      {
        icon: 'bi-camera',
        title: 'Security Surveillance',
        description:
          'Advanced security systems ensuring safety for all your events.',
      },
      {
        icon: 'bi-clock-history',
        title: 'Hourly Booking',
        description: 'Pay only for the hours you need.',
      },
      {
        icon: 'bi-calendar-check',
        title: 'Full-Day Rentals',
        description: 'Enjoy uninterrupted access for the entire day.',
      },
      {
        icon: 'bi-bag-check',
        title: 'Vendor Packages',
        description: 'Catering, decor, and more in one convenient bundle.',
      },
    ];
  }

  Vendors() {
    this.vendors = [
      {
        icon: 'bi-stars',
        title: 'Event Planners',
        description: 'Professional event planning services',
        services: [
          'Complete event coordination',
          'Custom event design',
          'Timeline management',
          'On-site coordination',
        ],
      },
      {
        icon: 'bi-music-note-list',
        title: 'Audio/Visual Teams',
        description: 'Technical production services',
        services: [
          'Sound system setup',
          'Lighting design',
          'Video projection',
          'Live streaming services',
        ],
      },
      {
        icon: 'bi-egg-fried',
        title: 'Catering Services',
        description: 'Food and beverage options',
        services: [
          'Custom menu creation',
          'Buffet & plated service',
          'Beverage packages',
          'Staff & equipment rental',
        ],
      },
      {
        icon: 'bi-camera',
        title: 'Photography & Video',
        description: 'Event documentation services',
        services: [
          'Professional photography',
          'Videography & editing',
          'Drone footage',
          'Same-day highlights',
        ],
      },
      {
        icon: 'bi-person-badge',
        title: 'Staffing Solutions',
        description: 'Event personnel services',
        services: [
          'Event security',
          'Hosts & hostesses',
          'Registration staff',
          'Technical support team',
        ],
      },
    ];
  }

  ngOnInit() {
    // this.currentIndex = 0
    AOS.init({
      duration: 1000,
      once: true,
      mirror: false,
    });
    // this.contact = false;
    // this.showContent = true;
    setTimeout(() => {
      AOS.refresh();
    }, 500);
    this.imageViewgallery = true;

    const savedDialCode = '+91';
    this.updatePhoneNumber(savedDialCode);

    setTimeout(() => {
      this.nextPage(), this.prevPage();
    }, 1500);

    this.get();

    this.contactForm.get('start_date')?.valueChanges.subscribe(() => {
      this.contactForm.get('end_date')?.reset(); // clear end_date when start_date changes
    });

    this.service.countrycodes().subscribe((res: any) => {
      this.countrycd = res;
    });

    this.checkForm.get('start_date')?.valueChanges.subscribe(() => {
      this.checkForm.get('end_date')?.reset(); // clear end_date when start_date changes
    });

    this.Features();
    this.Vendors();
    this.Feedback();
  }

  checkCancel() {
    this.ischeck = false;
  }

  contactCancel() {
    this.iscontact = false;
    this.contactForm.reset();
    this.checkForm.reset();
    localStorage.removeItem('checkFormData');
    window.location.reload();
  }

  // openConfirmation(
  //   status: string,
  //   info: string,
  //   hint: string,
  //   finalConfirmContent: string,
  //   isFinalConformation?: boolean
  // ) {
  //   const dialogRef = this._dialog.open(ConfirmationComponent, {
  //     minWidth: '500px',
  //     minHeight: '200px',
  //     disableClose: true,
  //     data: {
  //       status: status,
  //       info: info,
  //       hint: hint,
  //       isFinalConformation: isFinalConformation,
  //       finalConfirm: finalConfirmContent,
  //     },
  //   });
  //   return dialogRef;
  // }

  // triggerNotification(
  //   status: string,
  //   info: string,
  //   hint: string,
  //   duration: number = 3000
  // ) {
  //   this._snackBar.openFromComponent(NotifyComponent, {
  //     duration: duration,
  //     horizontalPosition: 'center',
  //     verticalPosition: 'bottom',
  //     data: {
  //       status: status,
  //       info: info,
  //       hint: hint,
  //     },
  //   });
  // }
}
