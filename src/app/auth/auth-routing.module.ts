import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from '../login/login.component';
import { AuthGuard } from '../auth.guard';
import { AdminComponent } from '../admin/admin.component';
import { ContactComponent } from '../shared/components/contact/contact.component';
import { BookingsComponent } from '../shared/components/bookings/bookings.component';
import { VendorsComponent } from '../shared/components/vendors/vendors.component';
import { FeedbackviewComponent } from '../shared/feedbackview/feedbackview.component';

const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'login', component: LoginComponent },

  {
    path: 'admin',
    component: AdminComponent,
    children: [
      { path: 'contact', component: ContactComponent },
      { path: 'booking', component: BookingsComponent },
      { path: 'vendor', component: VendorsComponent },
      { path: 'feedback', component: FeedbackviewComponent },
    ],
    canActivate: [AuthGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AuthRoutingModule {}
