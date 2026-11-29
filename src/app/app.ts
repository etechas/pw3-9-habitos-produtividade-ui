import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="topbar">
      <div class="topbar-inner">
        <a class="marca" routerLink="/habitos">🏷️ Hábitos e Produtividade</a>
        <a class="btn btn-claro" routerLink="/habitos/novo">➕ Novo hábito</a>
      </div>
    </header>
    <main class="container">
      <router-outlet />
    </main>
  `
})
export class App {}
