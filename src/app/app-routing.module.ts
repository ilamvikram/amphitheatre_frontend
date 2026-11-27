import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LandingComponent } from './shared/components/landing/landing.component';
import { ContactComponent } from './shared/components/contact/contact.component';
import { BookingsComponent } from './shared/components/bookings/bookings.component';
import { VendorsComponent } from './shared/components/vendors/vendors.component';
import { VendorFormComponent } from './shared/components/vendor-form/vendor-form.component';
import { LoginComponent } from './login/login.component';
import { AdminComponent } from './admin/admin.component';
import { AuthGuard } from './auth.guard';
import { GalleryComponent } from './shared/components/gallery/gallery.component';
import { CalenderComponent } from './shared/components/calender/calender.component';
import { FeedbackComponent } from './shared/feedback/feedback.component';
import { FeedbackviewComponent } from './shared/feedbackview/feedbackview.component';

const routes: Routes = [
  { path: '', component: LandingComponent },
  // { path: 'contact', component: ContactComponent },
  { path: 'login', component: LoginComponent },
  // { path: 'feedback', component: FeedbackComponent },
  // { path: 'feedbackview', component: FeedbackviewComponent },
  // { path: 'booking', component: BookingsComponent },
  // { path: 'vendor', component: VendorsComponent },
  // { path: 'vendorForm', component: VendorFormComponent },
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'contact', pathMatch: 'full' },
      {
        path: 'contact',
        component: ContactComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'booking',
        component: BookingsComponent,
        canActivate: [AuthGuard],
      },
      { path: 'vendor', component: VendorsComponent, canActivate: [AuthGuard] },
      {
        path: 'gallery',
        component: GalleryComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'calender',
        component: CalenderComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'feedback',
        component: FeedbackviewComponent,
        canActivate: [AuthGuard],
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
