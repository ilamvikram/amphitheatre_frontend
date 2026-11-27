import { Component } from '@angular/core';
import { ClientService } from '../components/client.service';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-feedbackview',
  templateUrl: './feedbackview.component.html',
  styleUrl: './feedbackview.component.scss',
})
export class FeedbackviewComponent {
  feedbacks: any[] = [];
  pageSize: number = 10;
  currentPage: number = 1;
  originalfeedback: any[] = [];
  totalfeedback: number = 0;
  isUpdateFeedback: boolean = false;
  id: any;
  dataa: any;
  confirmmsg: any;
  isdeleteFeedback: boolean = false;
  allfeedbacks: any[] = [];
  filteredFeedbacks: any;
  constructor(
    private clientService: ClientService,
    private message: NzMessageService
  ) {}
  columns = [
    { name: 'S.no', key: '-', visible: false, fixright: false, fixleft: true },
    {
      name: 'Customer',
      key: 'name',
      visible: true,
      fixright: false,
      fixleft: true,
    },
    {
      name: 'Email ID',
      key: 'email',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Contact No.',
      key: 'mobile',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Date',
      key: 'submitted_at',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Comments',
      key: 'message',
      visible: true,
      fixright: false,
      fixleft: false,
    },
    {
      name: 'Star',
      key: 'rating',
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

  onPageIndexChange(page: number): void {
    this.currentPage = page;
    this.updatePageData();
  }
  updatePageData(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.feedbacks = this.originalfeedback.slice(start, end); // Slice data based on the page index
  }
  toggleColumn(key: string): void {
    const column = this.columns.find((col) => col.key === key);
    if (column) column.visible = !column.visible;
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    const filtered = this.allfeedbacks.filter(
      (feedbacks: any) =>
        feedbacks.name?.toLowerCase().includes(value) ||
        feedbacks.company_name?.toLowerCase().includes(value) ||
        feedbacks.email?.toLowerCase().includes(value) ||
        feedbacks.id?.toString().includes(value) ||
        feedbacks.mobile?.toLowerCase().includes(value) ||
        feedbacks.country_code?.toLowerCase().includes(value) ||
        feedbacks.address?.toLowerCase().includes(value) ||
        feedbacks.gst_no?.toLowerCase().includes(value) ||
        feedbacks.document?.toLowerCase().includes(value)
    );

    this.originalfeedback = filtered;
    this.totalfeedback = filtered.length;

    const totalPages = Math.ceil(this.totalfeedback / this.pageSize);
    if (this.currentPage > totalPages) {
      this.currentPage = 1;
    }
    this.updatePageData();
  }

  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.columns, event.previousIndex, event.currentIndex);
  }
  trackByIndex(index: number): number {
    return index;
  }

  deleteFeedbackCancel() {
    this.isdeleteFeedback = false;
    this.id = null;
  }

  deleteFeedback(data: any) {
    this.id = data.id;
    this.isdeleteFeedback = true;
  }

  deleteFeedbackConfirm() {
    this.isdeleteFeedback = false;
    this.clientService.delete_feedback(this.id).subscribe((data) => {
      const type = 'success';
      this.message.create(type, 'Feedback Deleted Successfully', {
        nzDuration: 3000,
      });
      setTimeout(() => {
        this.initiate();
      }, 2000);
      this.id = null;
    });
  }

  displayFeedback(data: any) {
    this.id = data.id;
    this.dataa = {
      id: data.id,
      feedback_status: !data.feedback_status,
    };
    if (data.feedback_status) {
      this.confirmmsg =
        'Are you sure you want to Remove this feedback from Landing Page?';
    } else if (this.filteredFeedbacks >= 9) {
      this.message.success(
        'Already 9 Feedbacks are displayed on the Landing Page'
      );
      return;
    } else {
      this.confirmmsg =
        'Are you sure you want to Add this feedback to the Landing Page?';
    }

    this.isUpdateFeedback = true;
  }

  initiate() {
    this.clientService.getFeedbacks().subscribe((data) => {
      this.feedbacks = data;
      this.allfeedbacks = data;
      this.originalfeedback = [...data];
      this.totalfeedback = data.length;
      this.filteredFeedbacks = data.filter(
        (item: any) => item.feedback_status == true
      ).length;

      console.log(this.filteredFeedbacks);
    });
  }

  updateFeedbackCancel() {
    this.isUpdateFeedback = false;
    this.id = null;
    this.dataa = null;
  }

  updateFeedback() {
    this.isUpdateFeedback = false;
    this.clientService
      .manage_feedback(this.id, this.dataa)
      .subscribe((data) => {
        if (data.feedback_status) {
          const type = 'success';
          this.message.create(
            type,
            'Feedback is Add to Display in Landing Page',
            {
              nzDuration: 3000,
            }
          );
        } else {
          const type = 'success';
          this.message.create(type, 'Feedback is Removed from Landing Page', {
            nzDuration: 3000,
          });
        }
        setTimeout(() => {
          this.initiate();
        }, 2000);
        this.id = null;
        this.dataa = null;
      });
  }

  ngOnInit(): void {
    this.initiate();
  }
}
