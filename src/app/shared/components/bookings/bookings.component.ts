import {
  ChangeDetectorRef,
  Component,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { ClientService } from '../../components/client.service';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NzModalService } from 'ng-zorro-antd/modal';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-bookings',
  templateUrl: './bookings.component.html',
  styleUrl: './bookings.component.scss',
})
export class BookingsComponent {
  bookings: any[] = [];
  originalbookings: any[] = [];
  pageSize: number = 10;
  totalbookings: number = 0;
  currentPage: number = 1;
  isSaving = false;
  selectedBooking: any;
  isModalVisible = false;
  searchValue: string = '';
  isVisible = false;
  allBookings: any[] = [];
  scrollConfigValue: { x: string; y: string } = { x: '100%', y: '48vh' };
  constructor(
    private service: ClientService,
    private modal: NzModalService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}
  openBookingForm(): void {
    this.isVisible = true;
  }
  handleModalClose(): void {
    this.isVisible = false;
  }

  ngOnInit(): void {
    this.fetchBookings();
  }
  openEditModal(booking: any) {
    this.selectedBooking = { ...booking }; // Copy the booking to avoid direct mutation
    this.isModalVisible = true;
  }
  handleBookingUpdate(updated: any) {
    this.isModalVisible = false;
    this.fetchBookings(); // Refresh after update
  }
  trackByIndex(index: number): number {
    return index;
  }
  fetchBookings() {
    this.service.getBookings().subscribe((data) => {
      console.log('Fetched bookings:', data);
      this.bookings = data;
      this.allBookings = data;
      this.originalbookings = [...data];
      this.totalbookings = data.length; // Set total contacts for pagination
      this.updatePageData();
    });
  }
  onPageIndexChange(page: number): void {
    this.currentPage = page;
    this.updatePageData();
  }
  updatePageData(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.bookings = this.originalbookings.slice(start, end); // Slice data based on the page index
  }
  // Handle save event from modal
  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    const filtered = this.allBookings.filter(
      (booking: any) =>
        booking.name?.toLowerCase().includes(value) ||
        booking.email?.toLowerCase().includes(value) ||
        booking.id?.toString().toLowerCase().includes(value) ||
        booking.mobile?.toLowerCase().includes(value) ||
        booking.country_code?.toLowerCase().includes(value) ||
        booking.start_date?.toLowerCase().includes(value) ||
        booking.end_date?.toLowerCase().includes(value) ||
        booking.event_type?.toLowerCase().includes(value) ||
        booking.slot?.toLowerCase().includes(value) ||
        booking.participants?.toString().toLowerCase().includes(value) ||
        booking.total_amount?.toString().toLowerCase().includes(value) ||
        booking.paid_amount?.toString().toLowerCase().includes(value) ||
        booking.status?.toLowerCase().includes(value) ||
        booking.notes?.toLowerCase().includes(value)
    );
    this.originalbookings = filtered;
    this.totalbookings = filtered.length;
     const totalPages = Math.ceil(this.totalbookings/ this.pageSize);
    if (this.currentPage > totalPages) {
      this.currentPage = 1;
    }
    this.updatePageData();
  }

  exportToExcel(): void {
    const exportData = this.originalbookings.map((booking) => ({
      Name: booking.name || '-',
      Mobile: `${booking.country_code} ${booking.mobile}` || '-',
      Email: booking.email || '-',
      'Start Date': booking.start_date || '-',
      'End Date': booking.end_date || '-',
      'Event Type': booking.event_type || '-',
      Slot: booking.slot || '-',
      Participants: booking.participants || '-',
      'Total Amount': booking.total_amount || '-',
      'Paid Amount': booking.paid_amount || '-',
      Balance: (booking.total_amount || 0) - (booking.paid_amount || 0) || '-',
      Status: booking.status || '-',
      Notes: booking.notes || '-',
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const workbook: XLSX.WorkBook = {
      Sheets: { Bookings: worksheet },
      SheetNames: ['Bookings'],
    };
    const excelBuffer: any = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });
    const blob: Blob = new Blob([excelBuffer], {
      type: 'application/octet-stream',
    });

    FileSaver.saveAs(blob, 'Bookings.xlsx');
  }
  //   slotLabels: { [key: string]: string } = {
  //   '1': 'Morning',
  //   '2': 'Evening',
  //   '3': 'full day'
  // };

  columns = [
    { name: 'S.no', key: '-', visible: false, fixright: false, fixleft: true },
    {
      name: 'Name',
      key: 'name',
      visible: true,
      fixright: false,
      fixleft: true,
    },
    {
      name: 'Mobile',
      key: 'mobile',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Email',
      key: 'email',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Start Date',
      key: 'start_date',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'End Date',
      key: 'end_date',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Event Type',
      key: 'event_type',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Participants',
      key: 'participants',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Slots',
      key: 'slot',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Total amount',
      key: 'total_amount',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Paid amount',
      key: 'paid_amount',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Balance',
      key: 'Balance',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Paid status',
      key: 'status',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Notes',
      key: 'notes',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Action',
      key: 'action',
      visible: true,
      fixright: true,
      fixleft: false,
    },
  ];

  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.columns, event.previousIndex, event.currentIndex);
  }

  toggleColumn(key: string): void {
    const column = this.columns.find((col) => col.key === key);
    if (column) column.visible = !column.visible;
  }
}
