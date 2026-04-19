import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
})
export class App {
  // Ensure the root auth watcher is active even when no guarded route or HTTP call runs.
  private readonly authService = inject(AuthService);
}
