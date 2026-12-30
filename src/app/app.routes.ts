import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/suggestions/suggestions').then(m => m.SuggestionsComponent),
  },
  {
    path: 'suggestions/:slug',
    loadComponent: () => import('./features/suggestions/province-detail/province-detail').then(m => m.ProvinceDetailComponent),
  },
  {
    path: 'flights',
    loadComponent: () => import('./features/flights/flights').then(m => m.FlightsComponent),
  },
  {
    path: 'buses',
    loadComponent: () => import('./features/buses/buses').then(m => m.BusesComponent),
  },
  {
    path: 'explore',
    loadComponent: () => import('./features/explore/explore').then(m => m.ExploreComponent),
  },
  {
    path: 'planner',
    loadComponent: () => import('./features/planner/planner').then(m => m.PlannerComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
