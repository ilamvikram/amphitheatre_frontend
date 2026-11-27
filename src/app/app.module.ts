import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LandingComponent } from './shared/components/landing/landing.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  HTTP_INTERCEPTORS,
  HttpClientModule,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { CommonModule, registerLocaleData } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { DemoNgZorroAntdModule } from './shared/ng-zorro-antd/ng-zorro-antd.module';
import en from '@angular/common/locales/en';
import { NZ_I18N, en_US } from 'ng-zorro-antd/i18n';
import { ContactComponent } from './shared/components/contact/contact.component';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMentionModule } from 'ng-zorro-antd/mention';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { BookingsComponent } from './shared/components/bookings/bookings.component';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { BookingFormComponent } from './shared/components/booking-form/booking-form.component';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { EditBookingModalComponent } from './shared/components/edit-booking-modal/edit-booking-modal.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { NZ_ICONS } from 'ng-zorro-antd/icon';
import { VendorsComponent } from './shared/components/vendors/vendors.component';
import { VendorFormComponent } from './shared/components/vendor-form/vendor-form.component';
import { EditVendorComponent } from './shared/components/edit-vendor/edit-vendor.component';
import { GalleryComponent } from './shared/components/gallery/gallery.component';
import { AdminComponent } from './admin/admin.component';
import { WhatsappComponent } from './shared/whatsapp/whatsapp.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CalendarModule } from 'angular-calendar';
import { DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { VideoComponent } from './shared/video/video.component';
import { CalenderComponent } from './shared/components/calender/calender.component';
import {
  UserOutline,
  PhoneOutline,
  CalendarOutline,
  ShopOutline,
  PictureOutline,
  LaptopOutline,
  LogoutOutline,
  ArrowLeftOutline,
  ArrowRightOutline,
  StarTwoTone,
  StarOutline,
  StarFill,
} from '@ant-design/icons-angular/icons';
import { NzRateModule } from 'ng-zorro-antd/rate';
import { NzMessageModule } from 'ng-zorro-antd/message';
import { FeedbackComponent } from './shared/feedback/feedback.component';
import { NzListModule } from 'ng-zorro-antd/list';
import { FeedbackviewComponent } from './shared/feedbackview/feedbackview.component';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';

const icons = [
  UserOutline,
  PhoneOutline,
  CalendarOutline,
  ShopOutline,
  PictureOutline,
  LaptopOutline,
  LogoutOutline,
  ArrowLeftOutline,
  ArrowRightOutline,
  StarFill,
  StarOutline,
  StarTwoTone,
];

registerLocaleData(en);
@NgModule({
  declarations: [
    AppComponent,
    LandingComponent,
    ContactComponent,
    BookingsComponent,
    BookingFormComponent,
    EditBookingModalComponent,
    VendorsComponent,
    VendorFormComponent,
    EditVendorComponent,
    AdminComponent,
    LoginComponent,
    GalleryComponent,
    WhatsappComponent,
    VideoComponent,
    CalenderComponent,
    EditVendorComponent,
    FeedbackComponent,
    FeedbackviewComponent,
  ],
  imports: [
    CalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,
    }),
    HttpClientModule,
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    DemoNgZorroAntdModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    DemoNgZorroAntdModule,
    CommonModule,
    FormsModule,
    NzButtonModule,
    NzIconModule,
    NzMentionModule,
    NzDropDownModule,
    NzMenuModule,
    NzTableModule,
    NzInputModule,
    NzPaginationModule,
    NzModalModule,
    NzDatePickerModule,
    DragDropModule,
    NzTableModule,
    NzDropDownModule,
    NzButtonModule,
    NzRateModule,
    NzMessageModule,
    NzListModule,
    NzRateModule,
    NzIconModule,
    NzToolTipModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    { provide: NZ_I18N, useValue: en_US },
    { provide: NZ_ICONS, useValue: icons },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
