import { FieldTree } from '@angular/forms/signals';
import type { AuthLoginRequest } from '../../../api/generated/models';

export type LoginForm = FieldTree<AuthLoginRequest>;
