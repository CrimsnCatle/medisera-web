// API klaidų pranešimai yra angliški (API skirtas programoms). Naudotojui jie rodomi lietuviškai.
const EXACT = {
  'This time slot is already booked for the service': 'Šis laikas jau užimtas. Pasirinkite kitą laiką.',
  'Appointment time must be in the future': 'Vizito laikas turi būti ateityje',
  'A user with this email already exists': 'Šis el. paštas jau užregistruotas',
  'Invalid email or password': 'Neteisingas el. paštas arba slaptažodis',
  'Authentication required': 'Prisijunkite, kad galėtumėte tęsti',
  'Session has been revoked, please log in again': 'Sesija baigėsi. Prisijunkite iš naujo.',
  'Session expired or revoked, please log in again': 'Sesija baigėsi. Prisijunkite iš naujo.',
  'You do not have permission to perform this action': 'Šiam veiksmui neturite teisių',
  'You cannot change your own role': 'Savo rolės pakeisti negalima',
  'Only pending appointments can be changed by a patient': 'Pakeisti galima tik laukiamą vizitą',
  'A patient cannot mark an appointment as completed': 'Pacientas negali pažymėti vizito kaip įvykusio',
  'You can only edit your own services': 'Galite redaguoti tik savo paslaugas',
  'You can only change your own appointments': 'Galite keisti tik savo vizitus',
  'You can only delete your own appointments': 'Galite ištrinti tik savo vizitus',
  'User does not exist or is not a doctor': 'Pasirinktas naudotojas nėra gydytojas',
  'User does not exist or is not a patient': 'Pasirinktas naudotojas nėra pacientas',
  'Required when an administrator books an appointment': 'Pasirinkite pacientą',
  'Phone must contain 6-20 digits, optionally starting with +': 'Telefono numeris: 6–20 skaitmenų, gali prasidėti +',
  'Password must contain at least one letter': 'Slaptažodyje turi būti bent viena raidė',
  'Password must contain at least one digit': 'Slaptažodyje turi būti bent vienas skaitmuo',
  'Invalid email address': 'Neteisingas el. pašto adresas',
  'Request body too large': 'Per daug duomenų',
  'Clinic not found': 'Klinika nerasta',
  'Service not found': 'Paslauga nerasta',
  'Appointment not found': 'Vizitas nerastas',
  'User not found': 'Naudotojas nerastas',
  'Failed to fetch': 'Nepavyko susisiekti su serveriu. Patikrinkite, ar veikia API.',
};

const PATTERNS = [
  [/^Too small: expected string to have >=(\d+) characters?$/, (n) => (n === '1' ? 'Laukas privalomas' : `Per trumpas: bent ${n} simboliai`)],
  [/^Too big: expected string to have <=(\d+) characters?$/, (n) => `Per ilgas: daugiausia ${n} simbolių`],
  [/^Too small: expected number to be >=(\S+)$/, (n) => `Turi būti ne mažiau kaip ${n}`],
  [/^Too big: expected number to be <=(\S+)$/, (n) => `Turi būti ne daugiau kaip ${n}`],
  [/^Invalid input: expected (\w+), received undefined$/, () => 'Laukas privalomas'],
  [/^Invalid input/, () => 'Neteisinga reikšmė'],
  [/^Invalid ISO datetime/, () => 'Neteisinga data'],
];

export function translate(message) {
  if (!message) return message;
  if (EXACT[message]) return EXACT[message];
  for (const [re, fn] of PATTERNS) {
    const m = message.match(re);
    if (m) return fn(m[1]);
  }
  return message;
}
