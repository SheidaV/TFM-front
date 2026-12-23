import { Component, OnInit, signal } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Users } from '../../core/services/users';
import { getErrorMessage } from '../../core/utils/api-error';

type ProfileFormModel = {
  name: FormControl<string>;
  surname: FormControl<string>;
  alias: FormControl<string>;
  birth_date: FormControl<string>;
  email: FormControl<string>;
  password: FormControl<string>;
};

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  selector: 'app-profile',
  styleUrl: './profile.scss',
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  name: FormControl<string>;
  surname: FormControl<string>;
  alias: FormControl<string>;
  birth_date: FormControl<string>;
  email: FormControl<string>;
  password: FormControl<string>;
  // not sent to the API, only checked here
  confirmPassword: FormControl<string>;
  profileForm: FormGroup<ProfileFormModel>;

  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  constructor(
    private formBuilder: FormBuilder,
    private users: Users,
  ) {
    this.name = new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    });
    this.surname = new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    });
    this.alias = new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(50)],
    });
    this.birth_date = new FormControl('', { nonNullable: true, validators: [Validators.required] });
    this.email = new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    });
    // optional: empty keeps the current password
    this.password = new FormControl('', {
      nonNullable: true,
      validators: [Validators.minLength(8), Validators.maxLength(16)],
    });
    this.confirmPassword = new FormControl('', {
      nonNullable: true,
      validators: [
        (control) => (control.value === this.password.value ? null : { mismatch: true }),
      ],
    });

    this.profileForm = this.formBuilder.group({
      name: this.name,
      surname: this.surname,
      alias: this.alias,
      birth_date: this.birth_date,
      email: this.email,
      password: this.password,
    });
  }

  async ngOnInit(): Promise<void> {
    try {
      const user = await this.users.getMe();
      this.profileForm.patchValue({
        name: user.name,
        surname: user.surname,
        alias: user.alias,
        birth_date: user.birth_date,
        email: user.email,
      });
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    }
  }

  async updateUser(): Promise<void> {
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.confirmPassword.updateValueAndValidity();
    if (this.profileForm.invalid || this.confirmPassword.invalid) {
      this.confirmPassword.markAsTouched();
      return;
    }

    const { password, ...data } = this.profileForm.getRawValue();
    try {
      await this.users.updateMe(password ? { ...data, password } : data);
      this.password.reset();
      this.confirmPassword.reset();
      this.successMessage.set('Perfil actualizado correctamente.');
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    }
  }
}
