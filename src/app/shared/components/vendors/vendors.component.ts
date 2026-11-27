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
import { ReactiveFormsModule } from '@angular/forms';
import { EditBookingModalComponent } from '../edit-booking-modal/edit-booking-modal.component';
import FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
@Component({
  selector: 'app-vendors',
  templateUrl: './vendors.component.html',
  styleUrl: './vendors.component.scss',
})
export class VendorsComponent {
  vendors: any[] = [];
  isLoading = true;
  errorMessage: string | null = null;
  originalvendors: any[] = [];
  pageSize: number = 10;
  totalvendors: number = 0;
  currentPage: number = 1;
  isSaving = false;
  selectedvendor: any;
  isModalVisible = false;
  searchValue: string = '';
  isVisible = false;
  allVendors: any[] = [];
  constructor(
    private service: ClientService,
    private modal: NzModalService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}
  handleModalClose(): void {
    this.isVisible = false;
  }

  openVendorForm(): void {
    this.isVisible = true;
  }
  openEditModal(vendor: any): void {
    console.log('ddddddddddddddd');
    this.isModalVisible = true;
    this.selectedvendor = { ...vendor };
    this.isModalVisible = true;
  }
  handleVendorUpdate(updated: any) {
    this.isModalVisible = false;
    this.fetchVendors(); // Refresh after update
  }
  ngOnInit(): void {
    this.fetchVendors();
  }
  convertFileToBase64(fileUrl: string): Promise<string> {
    return fetch(fileUrl)
      .then((response) => response.blob())
      .then((blob) => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      });
  }
  fetchVendors(): void {
    this.service.getVendors().subscribe({
      next: async (data) => {
        this.allVendors = data; // Store original data
        this.vendors = [...data];
        this.originalvendors = data;
        // this.originalvendors = await Promise.all(data.map(async (vendor: any) => {
        //   if (vendor.document) {
        //     const base64 = await this.convertFileToBase64(vendor.document);
        //     return { ...vendor, base64Document: base64 };
        //   } else {
        //     return { ...vendor, base64Document: null };
        //   }
        // }));

        this.totalvendors = data.length; // Set total contacts for pagination
        this.updatePageData();
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Error fetching vendor data';
        this.isLoading = false;
      },
    });
  }

  trackByIndex(index: number): number {
    return index;
  }
  onPageIndexChange(page: number): void {
    this.currentPage = page;
    this.updatePageData();
  }
  updatePageData(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.vendors = this.originalvendors.slice(start, end); // Slice data based on the page index
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    const filtered = this.allVendors.filter(
      (vendors: any) =>
        vendors.name?.toLowerCase().includes(value) ||
        vendors.company_name?.toLowerCase().includes(value) ||
        vendors.email?.toLowerCase().includes(value) ||
        vendors.id?.toString().includes(value) ||
        vendors.mobile?.toLowerCase().includes(value) ||
        vendors.country_code?.toLowerCase().includes(value) ||
        vendors.address?.toLowerCase().includes(value) ||
        vendors.gst_no?.toLowerCase().includes(value) ||
        vendors.document?.toLowerCase().includes(value)
    );

    this.originalvendors = filtered;
    this.totalvendors = filtered.length;
    const totalPages = Math.ceil(this.totalvendors / this.pageSize);
    if (this.currentPage > totalPages) {
      this.currentPage = 1;
    }
    this.updatePageData();
  }

  exportToExcel(): void {
    const exportData = this.originalvendors.map((vendors) => ({
      Name: vendors.name || '-',
      Company_Name: vendors.company_name,
      Mobile: `${vendors.country_code} ${vendors.mobile}` || '-',
      Email: vendors.email || '-',
      Address: vendors.address || '-',
      GST_No: vendors.gst_no || '-',
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const workbook: XLSX.WorkBook = {
      Sheets: { vendors: worksheet },
      SheetNames: ['vendors'],
    };
    const excelBuffer: any = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });
    const blob: Blob = new Blob([excelBuffer], {
      type: 'application/octet-stream',
    });

    FileSaver.saveAs(blob, 'Vendors.xlsx');
  }

  columns = [
    { name: 'S.no', key: '-', visible: false, fixright: false, fixleft: true },
    {
      name: 'Vendor Name',
      key: 'name',
      visible: true,
      fixright: false,
      fixleft: true,
    },
    {
      name: 'Company Name',
      key: 'company_name',
      visible: true,
      fixright: false,
      fixleft: false,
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
      name: 'Address',
      key: 'address',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'GST No',
      key: 'gst_no',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Documents',
      key: 'document_path',
      visible: true,
      fixright: true,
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
