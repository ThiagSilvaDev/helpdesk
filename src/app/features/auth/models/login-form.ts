import { FieldTree } from '@angular/forms/signals';
import { LoginRequest } from '../../../api/models/login-request';

export type LoginForm = FieldTree<LoginRequest>;
