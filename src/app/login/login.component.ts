import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ClientService } from '../shared/components/client.service';
import { NzMessageService } from 'ng-zorro-antd/message';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  showPassword: boolean = false;

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  loginForm = this.fb.group({
    phone_number: [
      '',
      Validators.required,
      Validators.pattern('^[6-9]\\d{9}$'),
    ],
    password: ['', Validators.required],
  });

  constructor(
    private fb: FormBuilder,
    private service: ClientService,
    private router: Router,
    private message: NzMessageService
  ) {}

  onLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const formValue = this.loginForm.value;
    const loginData = {
      username: formValue.phone_number, // ✅ Map phone_number to username
      password: formValue.password,
    };

    this.service.superuserLogin(loginData).subscribe({
      next: (res) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('role', res.role);

        if (res.role === 'admin') {
          this.router.navigate(['/admin']);
        } else {
          const type = 'error';
          this.message.create(
            type,
            'Unauthorized: Only admin can log in from here.',
            {
              nzDuration: 3000,
            }
          );
        }
      },
      error: (err) => {
        const type = 'error';
        this.message.create(type, 'Invalid credentials or not a superuser', {
          nzDuration: 3000,
        });
      },
    });
  }

  slidePosition: string = '0vh';

  ngOnInit() {
    setTimeout(() => {
      this.slidePosition = '-80vh'; // Slides up leaving 20vh visible
    }, 0);
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    alert('Logged out successfully!');
  }

  onMobilenumberInput(event: any): void {
    let inputValue = event.target.value;
    inputValue = inputValue.replace(/\D/g, '');
    this.loginForm.get('phone_number')?.setValue(inputValue);
  }
}
