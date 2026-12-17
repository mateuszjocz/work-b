import type { Booking } from "@rezerwo/api-client";

/** Najbliższa potwierdzona rezerwacja sali, która jeszcze się nie skończyła (trwająca też się liczy). */
export function nextBooking(bookings: Booking[], roomId: string, now: Date): Booking | undefined {
  const nowMs = now.getTime();
  let best: Booking | undefined;
  for (const booking of bookings) {
    if (booking.status !== "confirmed" || booking.roomId !== roomId) continue;
    if (new Date(booking.endsAt).getTime() <= nowMs) continue;
    if (!best || new Date(booking.startsAt).getTime() < new Date(best.startsAt).getTime()) best = booking;
  }
  return best;
}
