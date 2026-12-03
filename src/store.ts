import { create } from 'zustand'
import type { BookingFormValues, BookingRecord } from '#/schema'

type BookingStore = {
  bookings: BookingRecord[]
  addBooking: (data: BookingFormValues) => void
  updateBooking: (id: string, data: BookingFormValues) => void
  deleteBooking: (id: string) => void
}

export const useBookingStore = create<BookingStore>()((set) => ({
  bookings: [],
  addBooking: (data) =>
    set((s) => ({ bookings: [{ ...data, id: String(Date.now()) }, ...s.bookings] })),
  updateBooking: (id, data) =>
    set((s) => ({
      bookings: s.bookings.map((b) => (b.id === id ? { ...data, id } : b)),
    })),
  deleteBooking: (id) =>
    set((s) => ({ bookings: s.bookings.filter((b) => b.id !== id) })),
}))