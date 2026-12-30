import { Injectable, signal, Signal } from '@angular/core';
import { Trip, TripDay, TripItem } from '../models/trip.model';

@Injectable({ providedIn: 'root' })
export class TripService {
  private readonly KEY = 'vn_trips';
  private _trips = signal<Trip[]>(this.load());

  getAll(): Signal<Trip[]> {
    return this._trips.asReadonly();
  }

  getById(id: string): Trip | undefined {
    return this._trips().find(t => t.id === id);
  }

  create(data: { name: string; destination: string; startDate: string; endDate: string; coverEmoji: string }): Trip {
    const trip: Trip = {
      id: this.generateId(),
      name: data.name,
      destination: data.destination,
      startDate: data.startDate,
      endDate: data.endDate,
      coverEmoji: data.coverEmoji,
      days: this.generateDays(data.startDate, data.endDate),
      createdAt: new Date().toISOString(),
    };
    this._trips.update(list => [...list, trip]);
    this.save();
    return trip;
  }

  delete(id: string): void {
    this._trips.update(list => list.filter(t => t.id !== id));
    this.save();
  }

  addItem(tripId: string, date: string, item: Omit<TripItem, 'id'>): void {
    this._trips.update(list => list.map(trip => {
      if (trip.id !== tripId) return trip;
      return {
        ...trip,
        days: trip.days.map(day => {
          if (day.date !== date) return day;
          return { ...day, items: [...day.items, { ...item, id: this.generateId() }] };
        }),
      };
    }));
    this.save();
  }

  removeItem(tripId: string, date: string, itemId: string): void {
    this._trips.update(list => list.map(trip => {
      if (trip.id !== tripId) return trip;
      return {
        ...trip,
        days: trip.days.map(day => {
          if (day.date !== date) return day;
          return { ...day, items: day.items.filter(i => i.id !== itemId) };
        }),
      };
    }));
    this.save();
  }

  updateItem(tripId: string, date: string, item: TripItem): void {
    this._trips.update(list => list.map(trip => {
      if (trip.id !== tripId) return trip;
      return {
        ...trip,
        days: trip.days.map(day => {
          if (day.date !== date) return day;
          return { ...day, items: day.items.map(i => i.id === item.id ? item : i) };
        }),
      };
    }));
    this.save();
  }

  generateDays(start: string, end: string): TripDay[] {
    const days: TripDay[] = [];
    const startDate = new Date(start);
    const endDate = new Date(end);
    const current = new Date(startDate);
    while (current <= endDate) {
      days.push({ date: current.toISOString().split('T')[0], items: [] });
      current.setDate(current.getDate() + 1);
    }
    return days;
  }

  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  private load(): Trip[] {
    try {
      return JSON.parse(localStorage.getItem(this.KEY) ?? '[]');
    } catch {
      return [];
    }
  }

  private save(): void {
    localStorage.setItem(this.KEY, JSON.stringify(this._trips()));
  }
}
