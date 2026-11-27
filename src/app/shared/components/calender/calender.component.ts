import { Component, OnInit } from '@angular/core';
import {
  CalendarEvent,
  CalendarMonthViewDay,
  CalendarView,
} from 'angular-calendar';
import { Subject } from 'rxjs';
import { ClientService } from '../client.service';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  startOfMonth,
  subMonths,
} from 'date-fns';

@Component({
  selector: 'app-calender',
  templateUrl: './calender.component.html',
  styleUrl: './calender.component.scss',
})
export class CalenderComponent implements OnInit {
  viewDate: Date = new Date();
  calendarEvents: CalendarEvent[] = [];
  refresh: Subject<any> = new Subject();
  bookedSlotsByDate: { [date: string]: string[] } = {};
  readonly SLOT_TYPES: string[] = ['morning', 'evening', 'full day'];
  maxMonthOffset = 2;
today: Date = new Date(new Date().setHours(0, 0, 0, 0));

previousYear(): void {
  this.viewDate = subMonths(this.viewDate, 12);
}

nextYear(): void {
  const nextYear = addMonths(this.viewDate, 12);
  const maxAllowedDate = addMonths(new Date(), this.maxMonthOffset * 12);
  if (nextYear <= maxAllowedDate) {
    this.viewDate = nextYear;
  }
}
bookings: any[] = [];

  constructor(private clientService: ClientService) {}

  ngOnInit(): void {
    this.loadBookedDatesFromAPI();
  }
isFutureOrToday(date: Date): boolean {
  const d = new Date(date);
  const t = new Date(this.today);
  d.setHours(0, 0, 0, 0);
  t.setHours(0, 0, 0, 0);
  return d.getTime() >= t.getTime();
}
todayBookings: any[] = [];
tomorrowBookings: any[] = [];
otherBookings: any[] = [];

loadBookedDatesFromAPI(): void {
  this.clientService.getBookings().subscribe(
    (bookings: any[]) => {
      this.bookings = bookings;
      this.bookedSlotsByDate = {};
      this.todayBookings = [];
      this.tomorrowBookings = [];
      this.otherBookings = [];

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);

      bookings.forEach((booking: any) => {
        const start = new Date(booking.start_date);
        start.setHours(0, 0, 0, 0);

        const end = new Date(booking.end_date);
        const slot = booking.slot || 'full day';

        const allDates = eachDayOfInterval({ start, end });
        allDates.forEach((date) => {
          const dateKey = date.toDateString();
          if (!this.bookedSlotsByDate[dateKey]) {
            this.bookedSlotsByDate[dateKey] = [];
          }
          this.bookedSlotsByDate[dateKey].push(slot.toLowerCase());
        });

        // Categorize bookings
        if (start.getTime() === today.getTime()) {
          this.todayBookings.push(booking);
        } else if (start.getTime() === tomorrow.getTime()) {
          this.tomorrowBookings.push(booking);
        } else if (start.getTime() > tomorrow.getTime()) {
          this.otherBookings.push(booking);
        }
      });

      // Create calendar events for angular-calendar
      this.calendarEvents = bookings.map((booking: any) => ({
        start: new Date(booking.start_date),
        end: new Date(booking.end_date),
        title: `Booked (${booking.slot || 'full day'})`,
        color: { primary: '#d32f2f', secondary: '#ffcdd2' },
        allDay: true,
        cssClass: 'booked-event',
      }));

      this.refresh.next(null);
    },
    (error) => {
      console.error('Error loading bookings:', error);
    }
  );
}

  previousMonth(): void {
    this.viewDate = subMonths(this.viewDate, 1);
  }

  nextMonth(): void {
    const today = new Date();
    const maxAllowedDate = new Date(
      today.getFullYear(),
      today.getMonth() + this.maxMonthOffset,
      1
    );
    const nextMonth = new Date(
      this.viewDate.getFullYear(),
      this.viewDate.getMonth() + 1,
      1
    );
    if (nextMonth <= maxAllowedDate) {
      this.viewDate = nextMonth;
    }
  }

  canGoNext(): boolean {
    const today = new Date();
    const maxAllowedDate = new Date(
      today.getFullYear(),
      today.getMonth() + this.maxMonthOffset,
      1
    );
    const nextMonth = new Date(
      this.viewDate.getFullYear(),
      this.viewDate.getMonth() + 1,
      1
    );
    return nextMonth <= maxAllowedDate;
  }

isSlotBooked(date: Date, slot: 'morning' | 'evening'): boolean {
  const dateKey = date.toDateString();
  const slots = this.bookedSlotsByDate[dateKey]?.map(s => s.toLowerCase()) || [];
  return slots.includes(slot) || slots.includes('full day');
}
  shouldShowFullDayBooked(date: Date): boolean {
    const dateKey = date.toDateString();
    const slots = this.bookedSlotsByDate[dateKey] || [];

    const morningBooked = slots.includes('morning') || slots.includes('full day');
    const eveningBooked = slots.includes('evening') || slots.includes('full day');

    return morningBooked && eveningBooked;
  }

  shouldShowFullDayAvailable(date: Date): boolean {
    if (date < this.today) return false;

    const dateKey = date.toDateString();
    const slots = this.bookedSlotsByDate[dateKey] || [];

    const morningBooked = slots.includes('morning') || slots.includes('full day');
    const eveningBooked = slots.includes('evening') || slots.includes('full day');

    return !morningBooked && !eveningBooked;
  }

  dayModifier = (day: CalendarMonthViewDay): void => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dayDate = new Date(day.date);
    dayDate.setHours(0, 0, 0, 0);

    if (dayDate.getTime() === today.getTime()) {
      day.cssClass = (day.cssClass || '') + ' today-cell';
    }

    if (day.date.getMonth() !== this.viewDate.getMonth()) {
      day.cssClass = (day.cssClass || '') + ' outside-month';
    }
  };



}
