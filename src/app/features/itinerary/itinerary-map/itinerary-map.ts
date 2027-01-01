import { DatePipe } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  OnDestroy,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import * as L from 'leaflet';
import { ItineraryDay } from '../../../core/models/itinerary.dto';
import { formatSlot, isStay } from '../../../core/utils/itinerary-slot';

export interface MapStop {
  date: string;
  // null for accommodations, they are not part of the route
  order: number | null;
  until: string;
  title: string;
  time: string;
  lat: number;
  lon: number;
}

const stayColor = '#12355b';
const dayColors = ['#1565c0', '#c2185b', '#2e7d32', '#8f5300', '#5b3fb0', '#00838f'];

@Component({
  imports: [DatePipe],
  selector: 'app-itinerary-map',
  styleUrl: './itinerary-map.scss',
  templateUrl: './itinerary-map.html',
  encapsulation: ViewEncapsulation.None,
})
export class ItineraryMap implements OnDestroy {
  days = input.required<ItineraryDay[]>();

  private chosenDate = signal<string | null>(null);

  stops = computed<MapStop[]>(() =>
    this.days().flatMap((day) =>
      day.items
        .filter(
          (item) =>
            Number.isFinite(item.proposal.location_lat) &&
            Number.isFinite(item.proposal.location_lon),
        )
        .sort((a, b) => Number(isStay(a)) - Number(isStay(b)))
        .map((item, index) => ({
          date: day.date,
          order: isStay(item) ? null : index + 1,
          until: isStay(item) ? (item.end_date ?? day.date) : day.date,
          title: item.proposal.title,
          time: formatSlot(item),
          lat: item.proposal.location_lat!,
          lon: item.proposal.location_lon!,
        })),
    ),
  );

  mapDays = computed(() => {
    return this.days()
      .map((day, index) => ({ date: day.date, color: dayColors[index % dayColors.length] }))
      .filter((day) => this.stops().some((stop) => this.isOn(stop, day.date)));
  });

  selectedDate = computed(() => {
    const chosen = this.chosenDate();
    return this.mapDays().some((day) => day.date === chosen) ? chosen : null;
  });

  unlocated = computed(
    () => this.days().reduce((total, day) => total + day.items.length, 0) - this.stops().length,
  );

  private mapElement = viewChild.required<ElementRef<HTMLDivElement>>('map');
  private map = signal<L.Map | null>(null);
  private layers = L.layerGroup();

  constructor() {
    afterNextRender(() => this.createMap());

    effect((onCleanup) => {
      const map = this.map();
      const stops = this.stops();
      const selected = this.selectedDate();
      if (map) {
        const timer = setTimeout(() => this.draw(map, stops, selected));
        onCleanup(() => clearTimeout(timer));
      }
    });
  }

  selectDay(date: string | null): void {
    this.chosenDate.set(date);
  }

  ngOnDestroy(): void {
    this.map()?.remove();
  }

  private isOn(stop: MapStop, date: string): boolean {
    return stop.date <= date && date <= stop.until;
  }

  private createMap(): void {
    const map = L.map(this.mapElement().nativeElement, { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; colaboradores de OpenStreetMap',
    }).addTo(map);
    this.layers.addTo(map);
    this.map.set(map);
  }

  private draw(map: L.Map, stops: MapStop[], selected: string | null): void {
    map.invalidateSize();
    this.layers.clearLayers();
    const colors = new Map(this.mapDays().map((day) => [day.date, day.color]));
    const visible = stops.filter((stop) => !selected || this.isOn(stop, selected));

    for (const [date, color] of colors) {
      const route = visible.filter((stop) => stop.order !== null && stop.date === date);
      if (route.length > 1) {
        L.polyline(
          route.map((stop) => [stop.lat, stop.lon]),
          { color, weight: 3, opacity: 0.7, dashArray: '6 6' },
        ).addTo(this.layers);
      }
      for (const stop of route) {
        this.addMarker(stop, `${stop.order}`, color, `${stop.order}. ${stop.title}`);
      }
    }
    for (const stop of visible.filter((s) => s.order === null)) {
      this.addMarker(stop, '🏠', stayColor, `Alojamiento: ${stop.title}`);
    }

    if (visible.length > 0) {
      map.fitBounds(L.latLngBounds(visible.map((stop) => [stop.lat, stop.lon])), {
        padding: [30, 30],
        maxZoom: 15,
      });
    }
  }

  private addMarker(stop: MapStop, symbol: string, color: string, title: string): void {
    L.marker([stop.lat, stop.lon], {
      title,
      icon: L.divIcon({
        className: 'itinerary-map__marker',
        html: `<span style="background:${color}">${symbol}</span>`,
        iconSize: [26, 26],
      }),
    })
      .bindTooltip(`${title} · ${stop.time}`)
      .addTo(this.layers);
  }
}
