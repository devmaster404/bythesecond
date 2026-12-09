// Approximate net worths, rounded, as reported by public rich lists in late 2025.
// Fortunes move daily with share prices; every figure on the site is labelled as an estimate.
export type Person = { id: string; name: string; worth: number; source: string; group: 'Tech' | 'Business' | 'Finance' | 'Culture' | 'Sport' }

export const GROWTH = 0.07 // model: fortune grows 7% a year, roughly the long-run stock market average

export const PEOPLE: Person[] = [
  ['musk', 'Elon Musk', 450e9, 'Tesla, SpaceX', 'Tech'],
  ['ellison', 'Larry Ellison', 300e9, 'Oracle', 'Tech'],
  ['bezos', 'Jeff Bezos', 240e9, 'Amazon', 'Tech'],
  ['zuckerberg', 'Mark Zuckerberg', 230e9, 'Meta', 'Tech'],
  ['page', 'Larry Page', 200e9, 'Google', 'Tech'],
  ['brin', 'Sergey Brin', 185e9, 'Google', 'Tech'],
  ['arnault', 'Bernard Arnault', 160e9, 'LVMH', 'Business'],
  ['huang', 'Jensen Huang', 150e9, 'Nvidia', 'Tech'],
  ['ballmer', 'Steve Ballmer', 145e9, 'Microsoft', 'Tech'],
  ['buffett', 'Warren Buffett', 145e9, 'Berkshire Hathaway', 'Finance'],
  ['dell', 'Michael Dell', 130e9, 'Dell Technologies', 'Tech'],
  ['ortega', 'Amancio Ortega', 120e9, 'Inditex (Zara)', 'Business'],
  ['rwalton', 'Rob Walton', 110e9, 'Walmart', 'Business'],
  ['gates', 'Bill Gates', 105e9, 'Microsoft', 'Tech'],
  ['bloomberg', 'Michael Bloomberg', 105e9, 'Bloomberg LP', 'Finance'],
  ['ambani', 'Mukesh Ambani', 105e9, 'Reliance Industries', 'Business'],
  ['slim', 'Carlos Slim', 100e9, 'América Movil', 'Business'],
  ['bettencourt', 'Françoise Bettencourt Meyers', 80e9, "L'Oréal", 'Business'],
  ['adani', 'Gautam Adani', 70e9, 'Adani Group', 'Business'],
  ['jordan', 'Michael Jordan', 3.5e9, 'Basketball, Nike deal', 'Sport'],
  ['oprah', 'Oprah Winfrey', 3e9, 'Media', 'Culture'],
  ['jayz', 'Jay-Z', 2.5e9, 'Music, spirits', 'Culture'],
  ['kim', 'Kim Kardashian', 1.7e9, 'Skims', 'Culture'],
  ['swift', 'Taylor Swift', 1.6e9, 'Music', 'Culture'],
  ['ronaldo', 'Cristiano Ronaldo', 1.4e9, 'Football', 'Sport'],
  ['rihanna', 'Rihanna', 1.4e9, 'Fenty Beauty', 'Culture'],
  ['lebron', 'LeBron James', 1.2e9, 'Basketball', 'Sport'],
].map(([id, name, worth, source, group]) => ({ id, name, worth, source, group }) as Person)

export const personById = (id: string) => PEOPLE.find(p => p.id === id)
