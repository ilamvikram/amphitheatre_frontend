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
import { BookingFormComponent } from '../booking-form/booking-form.component';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
})
export class ContactComponent {
  contacts: any[] = [];
  originalContacts: any[] = [];
  pageSize: number = 10;
  totalContacts: number = 0;
  currentPage: number = 1;
  selectedContact: any = null;
  isVisible = false;
  allContacts: any[] = [];
  constructor(
    private clientService: ClientService,
    private modal: NzModalService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}

  onSearchEnter(event: KeyboardEvent): void {
    event.preventDefault();
    this.onSearch(event);
  }

  openBookingForm(contact: any): void {
    this.selectedContact = { ...contact };
    this.isVisible = true;
  }

  ngOnInit(): void {
    this.fetchContacts();
  }
  trackByIndex(index: number): number {
    return index;
  }

  fetchContacts() {
    this.clientService.getContacts().subscribe((data) => {
      this.contacts = data;
      this.allContacts = data; // Store unfiltered data
      this.originalContacts = [...data];
      this.totalContacts = data.length; // Set total contacts for pagination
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
    this.contacts = this.originalContacts.slice(start, end);
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    const filtered = this.allContacts.filter(
      (contact: any) =>
        contact.name?.toLowerCase().includes(value) ||
        contact.email?.toLowerCase().includes(value) ||
        contact.id?.toString().includes(value) ||
        contact.mobile?.toLowerCase().includes(value) ||
        contact.country_code?.toLowerCase().includes(value) ||
        contact.start_date?.toLowerCase().includes(value) ||
        contact.end_date?.toLowerCase().includes(value) ||
        contact.event_type?.toLowerCase().includes(value) ||
        contact.participants?.toLowerCase().includes(value) ||
        contact.slot?.toLowerCase().includes(value)
    );

    this.originalContacts = filtered;
    this.totalContacts = filtered.length;
    const totalPages = Math.ceil(this.totalContacts / this.pageSize);
    if (this.currentPage > totalPages) {
      this.currentPage = 1;
    }
    this.updatePageData();
  }

  handleModalClose(): void {
    this.isVisible = false;
  }

  getSlotLabel(value: number | string): string {
  switch (value) {
    case 1:
    case '1':
      return 'Morning';
    case 2:
    case '2':
      return 'Evening';
    case 3:
    case '3':
      return 'Full Day';
    default:
      return '-';
  }
}


  exportToExcel(): void {
    const exportData = this.originalContacts.map((contact) => ({
      Name: contact.name || '-',
      Mobile: `${contact.country_code} ${contact.mobile}` || '-',
      Email: contact.email || '-',
      'Start Date': contact.start_date || '-',
      'End Date': contact.end_date || '-',
      'Event Type': contact.event_type || '-',
      Participants: contact.participants || '-',
      Slot: contact.slot || '-',
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const workbook: XLSX.WorkBook = {
      Sheets: { Contacts: worksheet },
      SheetNames: ['Contacts'],
    };
    const excelBuffer: any = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });
    const blob: Blob = new Blob([excelBuffer], {
      type: 'application/octet-stream',
    });

    FileSaver.saveAs(blob, 'Contacts.xlsx');
  }

  columns = [
    { name: 'S.no', key: '-', visible: false },
    { name: 'Name', key: 'name', visible: true },
    { name: 'Mobile', key: 'mobile', visible: true },
    { name: 'Email', key: 'email', visible: true },
    { name: 'Start Date', key: 'start_date', visible: true },
    { name: 'End Date', key: 'end_date', visible: true },
    { name: 'Event Type', key: 'event_type', visible: true },
    { name: 'Participants', key: 'participants', visible: true },
    { name: 'Slot', key: 'slot', visible: true },
    { name: 'Action', key: 'action', visible: true },
  ];

  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.columns, event.previousIndex, event.currentIndex);
  }

  toggleColumn(key: string): void {
    const column = this.columns.find((col) => col.key === key);
    if (column) column.visible = !column.visible;
  }
}
