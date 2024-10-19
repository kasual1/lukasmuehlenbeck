import { AfterViewInit, Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterModule,
  ],
  template: `
  <div id="log"></div>
  <router-outlet></router-outlet>`,
  styles: `
  #log {
    position: fixed;
    top: 10px;
    right: 10px;
    white-space: pre-wrap; /* Preserve whitespace and line breaks */
    background-color: #f0f0f0;
    padding: 10px;
    border: 1px solid #ccc;
    height: 200px;
    width: 300px;
    overflow-y: scroll;
    z-index: 1000; /* Ensure it is on top of other elements */
  }
  `
})
export class AppComponent implements AfterViewInit {
  // test

  ngAfterViewInit(): void {
    const originalConsoleLog = console.log;
  const logElement = document.getElementById('log');

  console.log = function(...args) {
    // Call the original console.log function
    originalConsoleLog.apply(console, args);

    // Convert the arguments to a string and append to the log element
    const message = args.map(arg => (typeof arg === 'object' ? JSON.stringify(arg) : arg)).join(' ');
    const logMessage = document.createElement('div');
    logMessage.textContent = message;
    logElement!.appendChild(logMessage);

    // Scroll to the bottom of the log element
    logElement!.scrollTop = logElement!.scrollHeight;
  };
  }

}
