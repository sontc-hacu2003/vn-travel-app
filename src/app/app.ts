import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BottomNavComponent } from './shared/components/bottom-nav/bottom-nav';
import { InstallPromptComponent } from './shared/components/install-prompt/install-prompt';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, BottomNavComponent, InstallPromptComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}
