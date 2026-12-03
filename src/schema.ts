import * as z from 'zod'

export const THERAPISTS = [
  'Иван иванов',
  'Эдуард Петров',
  'Алексей Сидоров',
] as const

export const TIME_SLOTS = ['09:15', '10:00', '12:30', '14:15', '15:45'] as const

export function formatPhone(value: string): string {
  let digits = value.replace(/\D/g, '')
  if (digits.startsWith('7') || digits.startsWith('8')) {
    digits = digits.slice(1)
  }
  digits = digits.slice(0, 10)
  if (!digits) return '+7 ('
  let res = `+7 (${digits.slice(0, 3)}`
  if (digits.length >= 4) res += `) ${digits.slice(3, 6)}`
  if (digits.length >= 7) res += `-${digits.slice(6, 8)}`
  if (digits.length >= 9) res += `-${digits.slice(8, 10)}`
  return res
}

export const bookingSchema = z.object({
  fullName: z.string().min(1, 'Введите имя'),
  phone: z
    .string()
    .regex(/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/, 'Формат: +7 (xxx) xxx-xx-xx'),
  birthDate: z.string().min(1, 'Выберите дату рождения'),
  therapist: z.string().min(1, 'Выберите терапевта'),
  bookingDate: z.string().min(1, 'Выберите дату'),
  bookingTime: z.string().min(1, 'Выберите время'),
  paymentType: z.enum(['cash', 'card']),
  agreement: z.boolean().refine((v) => v, 'Примите условия'),
})

export const step1Schema = bookingSchema.pick({
  fullName: true,
  phone: true,
  birthDate: true,
})

export const step2Schema = bookingSchema.pick({
  therapist: true,
  bookingDate: true,
  bookingTime: true,
})

export type BookingFormInput = z.input<typeof bookingSchema>
export type BookingFormValues = z.output<typeof bookingSchema>
export type BookingRecord = BookingFormValues & { id: string }