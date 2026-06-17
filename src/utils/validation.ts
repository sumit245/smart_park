export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPassword(password: string): boolean {
  return password.length >= 8;
}

export function isValidLicensePlate(plate: string): boolean {
  return plate.trim().length >= 2 && plate.trim().length <= 10;
}

export function isValidYear(year: number): boolean {
  const currentYear = new Date().getFullYear();
  return year >= 1990 && year <= currentYear + 1;
}

export function isValidPhone(phone: string): boolean {
  return /^\+?[\d\s\-()]{7,15}$/.test(phone);
}

export function isValidSeats(seats: number): boolean {
  return Number.isInteger(seats) && seats >= 1 && seats <= 9;
}
