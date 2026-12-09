import { PEOPLE, GROWTH } from './people'

// Every counter is a yearly figure divided evenly over 31,536,000 seconds.
// Baselines are rounded public estimates; the source and year show in each card's (i) popover.
export type Page = 'wealth' | 'tech' | 'earth'
export type Counter = {
  id: string; label: string; annual: number; unit: string; money: boolean
  page: Page; group: string; source: string; year: string; note?: string
}
export const YEAR_S = 31_536_000

type Row = [id: string, label: string, annual: number, unit: string, source: string, year: string, note?: string]
const G = (page: Page, group: string, rows: Row[]): Counter[] =>
  rows.map(([id, label, annual, unit, source, year, note]) => ({ id, label, annual, unit, money: unit === '$', page, group, source, year, note }))

const rich: Counter[] = PEOPLE.map(p => ({
  id: 'p-' + p.id, label: `${p.name}'s fortune grows`, annual: p.worth * GROWTH, unit: '$', money: true,
  page: 'wealth', group: 'The rich list', source: 'Public rich lists, rounded', year: 'late 2025',
  note: `Modelled, not reported: an estimated $${(p.worth / 1e9).toFixed(1)}B fortune (${p.source}) growing ${Math.round(GROWTH * 100)}% a year, the long-run stock market average. Real fortunes jump and fall with share prices.`
}))

export const COUNTERS: Counter[] = [
  ...rich,
  ...G('wealth', 'Company revenue', [
    ['walmart', 'Walmart revenue', 681e9, '$', 'Walmart annual report', 'FY2025'],
    ['amazon', 'Amazon revenue', 638e9, '$', 'Amazon annual report', '2024'],
    ['aramco', 'Saudi Aramco revenue', 480e9, '$', 'Aramco annual results', '2024'],
    ['apple', 'Apple revenue', 391e9, '$', 'Apple 10-K', 'FY2024'],
    ['alphabet', 'Alphabet (Google) revenue', 350e9, '$', 'Alphabet 10-K', '2024'],
    ['microsoft', 'Microsoft revenue', 245e9, '$', 'Microsoft 10-K', 'FY2024'],
    ['samsung', 'Samsung Electronics revenue', 220e9, '$', 'Samsung results, converted', '2024'],
    ['meta', 'Meta revenue', 165e9, '$', 'Meta 10-K', '2024'],
    ['nvidia', 'Nvidia revenue', 130e9, '$', 'Nvidia 10-K', 'FY2025'],
    ['tesla', 'Tesla revenue', 97e9, '$', 'Tesla 10-K', '2024'],
    ['disney', 'Disney revenue', 91e9, '$', 'Disney 10-K', 'FY2024'],
    ['nike', 'Nike revenue', 51e9, '$', 'Nike 10-K', 'FY2024'],
    ['coke', 'Coca-Cola revenue', 47e9, '$', 'Coca-Cola 10-K', '2024'],
    ['netflix', 'Netflix revenue', 39e9, '$', 'Netflix 10-K', '2024'],
    ['mcd', "McDonald's revenue", 26e9, '$', "McDonald's 10-K", '2024'],
    ['spotify', 'Spotify revenue', 17e9, '$', 'Spotify results, converted', '2024'],
  ]),
  ...G('wealth', 'Company profit', [
    ['aramco-p', 'Saudi Aramco net income', 106e9, '$', 'Aramco annual results', '2024'],
    ['alphabet-p', 'Alphabet net income', 100e9, '$', 'Alphabet 10-K', '2024'],
    ['apple-p', 'Apple net income', 94e9, '$', 'Apple 10-K', 'FY2024'],
    ['microsoft-p', 'Microsoft net income', 88e9, '$', 'Microsoft 10-K', 'FY2024'],
    ['nvidia-p', 'Nvidia net income', 73e9, '$', 'Nvidia 10-K', 'FY2025'],
    ['meta-p', 'Meta net income', 62e9, '$', 'Meta 10-K', '2024'],
  ]),
  ...G('wealth', 'Governments and the economy', [
    ['gdp', 'World GDP', 110e12, '$', 'IMF World Economic Outlook', '2024'],
    ['health', 'Global health spending', 9.8e12, '$', 'WHO global health expenditure', '2021'],
    ['usspend', 'US federal spending', 6.75e12, '$', 'US Treasury', 'FY2024'],
    ['ecom', 'Global online shopping', 6.3e12, '$', 'eMarketer estimate', '2024'],
    ['ustax', 'US federal revenue collected', 4.92e12, '$', 'US Treasury', 'FY2024'],
    ['energyinv', 'Global energy investment', 3e12, '$', 'IEA World Energy Investment', '2024'],
    ['military', 'World military spending', 2.72e12, '$', 'SIPRI', '2024'],
    ['usdebt', 'US national debt added', 1.83e12, '$', 'US Treasury deficit', 'FY2024', 'Uses the FY2024 federal deficit as the yearly growth of the debt.'],
    ['usmil', 'US military spending', 997e9, '$', 'SIPRI', '2024'],
    ['usint', 'US interest on the debt', 881e9, '$', 'US Treasury, net interest', 'FY2024'],
    ['remit', 'Money sent home by migrants', 685e9, '$', 'World Bank, to low and middle income countries', '2024'],
    ['semis', 'Semiconductor sales', 627e9, '$', 'WSTS', '2024'],
    ['btc', 'New bitcoin mined', 164_250, 'BTC', 'Bitcoin protocol: 3.125 BTC a block, about 144 blocks a day', '2024 halving'],
  ]),
  ...G('tech', 'Devices and hardware', [
    ['phones', 'Smartphones shipped', 1.24e9, 'phones', 'IDC', '2024'],
    ['iphones', 'iPhones shipped', 232e6, 'iPhones', 'IDC estimate', '2024'],
    ['pcs', 'PCs shipped', 263e6, 'PCs', 'IDC', '2024'],
    ['tvs', 'TVs shipped', 200e6, 'TVs', 'Industry estimates (Omdia)', '2024'],
    ['tablets', 'Tablets shipped', 147e6, 'tablets', 'IDC', '2024'],
    ['watches', 'Smartwatches shipped', 150e6, 'watches', 'Counterpoint estimate', '2024'],
    ['ps5', 'PlayStation 5 consoles shipped', 18.5e6, 'consoles', 'Sony results', 'FY2024'],
    ['switch', 'Nintendo Switch consoles shipped', 11e6, 'consoles', 'Nintendo results', 'FY2024'],
    ['cars', 'Cars and trucks built', 92e6, 'vehicles', 'OICA', '2024'],
    ['evs', 'Electric cars sold', 17e6, 'EVs', 'IEA Global EV Outlook', '2024'],
    ['teslas', 'Teslas delivered', 1.79e6, 'Teslas', 'Tesla deliveries report', '2024'],
    ['robots', 'Industrial robots installed', 541_000, 'robots', 'IFR World Robotics', '2023'],
    ['solar', 'Solar panel capacity installed', 597e9, 'watts', 'Global solar market estimates', '2024', 'About 597 gigawatts of new solar capacity.'],
    ['sats', 'Satellites launched', 2_900, 'satellites', 'Orbital launch trackers', '2024'],
    ['launches', 'Orbital rocket launches', 259, 'launches', 'Orbital launch logs', '2024'],
    ['steel', 'Steel produced', 1.88e9, 'tonnes', 'worldsteel', '2024'],
  ]),
  ...G('tech', 'Internet', [
    ['emails', 'Emails sent', 131.8e12, 'emails', 'Radicati Group estimate', '2024', 'About 361 billion a day, most of it automated or spam.'],
    ['whatsapp', 'WhatsApp messages', 36.5e12, 'messages', 'Meta, 100 billion a day', '2020'],
    ['google', 'Google searches', 5e12, 'searches', 'Google, "more than 5 trillion" a year', '2025'],
    ['chatgpt', 'ChatGPT prompts', 912e9, 'prompts', 'OpenAI, 2.5 billion a day', '2025'],
    ['ytwatch', 'Hours of YouTube watched', 365e9, 'hours', 'YouTube, 1 billion hours a day', '2017'],
    ['netflixh', 'Hours of Netflix watched', 190e9, 'hours', 'Netflix engagement reports, doubled half-year', '2024'],
    ['visa', 'Visa card payments', 234e9, 'payments', 'Visa annual report', 'FY2024'],
    ['apps', 'Apps downloaded', 136e9, 'downloads', 'Sensor Tower estimate', '2024'],
    ['uber', 'Uber trips', 11.3e9, 'trips', 'Uber annual report', '2024'],
    ['amzpkg', 'Amazon packages delivered', 6.3e9, 'packages', 'Pitney Bowes estimate', '2024'],
    ['ytupload', 'Hours of video uploaded to YouTube', 263e6, 'hours', 'YouTube, 500 hours a minute', '2019'],
    ['airbnb', 'Airbnb nights booked', 444e6, 'nights', 'Airbnb annual report', '2024'],
    ['data', 'Data created', 147e21, 'bytes', 'Statista / IDC estimate', '2024', 'About 147 zettabytes.'],
  ]),
  ...G('tech', 'Entertainment', [
    ['streams', 'Songs streamed on demand', 4.8e12, 'streams', 'Luminate year-end report', '2024'],
    ['games', 'Spent on video games', 187e9, '$', 'Newzoo', '2024'],
    ['boxoffice', 'Global box office', 30.5e9, '$', 'Gower Street Analytics', '2024'],
    ['music', 'Recorded music revenue', 29.6e9, '$', 'IFPI Global Music Report', '2024'],
    ['books', 'Print books sold in the US', 782e6, 'books', 'Circana BookScan', '2024'],
  ]),
  ...G('earth', 'People', [
    ['heartbeats', 'Human heartbeats', 8.2e9 * 70 * 60 * 24 * 365, 'beats', 'Model: 8.2 billion people at 70 beats a minute', '2025'],
    ['breaths', 'Human breaths', 8.2e9 * 15 * 60 * 24 * 365, 'breaths', 'Model: 8.2 billion people at 15 breaths a minute', '2025'],
    ['births', 'Babies born', 132e6, 'babies', 'UN World Population Prospects', '2024'],
    ['deaths', 'Deaths', 62e6, 'deaths', 'UN World Population Prospects', '2024'],
    ['popgrowth', 'Net population growth', 70e6, 'people', 'UN World Population Prospects', '2024'],
    ['surgeries', 'Surgeries performed', 310e6, 'operations', 'The Lancet Commission on Global Surgery', '2015'],
    ['malaria', 'Malaria cases', 263e6, 'cases', 'WHO World Malaria Report', '2023'],
    ['blood', 'Blood donations', 118.5e6, 'donations', 'WHO', '2021'],
    ['road', 'Road traffic deaths', 1.19e6, 'deaths', 'WHO', '2023'],
    ['cigs', 'Cigarettes smoked', 5.2e12, 'cigarettes', 'Tobacco Atlas estimate', '2022'],
    ['airpax', 'Airline passenger trips', 4.96e9, 'passengers', 'IATA', '2024'],
    ['flights', 'Commercial flights', 38.7e6, 'flights', 'IATA / OAG estimate', '2024'],
    ['cruise', 'Cruise passengers', 34.6e6, 'passengers', 'CLIA', '2024'],
  ]),
  ...G('earth', 'Food and drink', [
    ['coffee', 'Cups of coffee drunk', 821e9, 'cups', 'Common industry estimate, 2.25 billion a day', '2020s'],
    ['coke-s', 'Coca-Cola drinks served', 803e9, 'servings', 'Coca-Cola, 2.2 billion a day', '2024'],
    ['water', 'Plastic drink bottles bought', 525.6e9, 'bottles', 'Euromonitor, 1 million a minute', '2017'],
    ['beer', 'Beer brewed', 189e9, 'litres', 'Barth-Haas report', '2023'],
    ['eggs', 'Eggs laid on farms', 1.5e12, 'eggs', 'FAO, about 93 million tonnes', '2022'],
    ['mcdcust', "McDonald's customers served", 25e9, 'customers', "McDonald's, 69 million a day", '2024'],
    ['wine', 'Wine drunk', 22.1e9, 'litres', 'OIV', '2024'],
    ['milk', 'Milk produced', 960e6, 'tonnes', 'FAO', '2023'],
    ['rice', 'Rice produced', 520e6, 'tonnes', 'FAO / USDA', '2024'],
    ['potatoes', 'Potatoes grown', 383e6, 'tonnes', 'FAO', '2022'],
    ['meat', 'Meat produced', 360e6, 'tonnes', 'FAO', '2023'],
    ['sugar', 'Sugar produced', 180e6, 'tonnes', 'USDA', '2024'],
    ['bananas', 'Bananas grown', 135e6, 'tonnes', 'FAO', '2022'],
    ['fish', 'Wild fish caught', 90e6, 'tonnes', 'FAO SOFIA', '2022'],
    ['avocado', 'Avocados grown', 10e6, 'tonnes', 'FAO', '2022'],
    ['honey', 'Honey produced', 1.8e6, 'tonnes', 'FAO', '2022'],
    ['waste', 'Food wasted', 1.05e9, 'tonnes', 'UNEP Food Waste Index', '2024'],
  ]),
  ...G('earth', 'Energy and resources', [
    ['oil', 'Barrels of oil used', 37.6e9, 'barrels', 'IEA, 103 million a day', '2024'],
    ['coal', 'Coal used', 8.8e9, 'tonnes', 'IEA', '2024'],
    ['co2', 'CO2 from fossil fuels', 37.4e9, 'tonnes', 'Global Carbon Project', '2024'],
    ['power', 'Electricity generated', 30_850e9, 'kWh', 'Ember Global Electricity Review', '2024'],
    ['wind', 'Wind electricity generated', 2_500e9, 'kWh', 'Ember', '2024'],
    ['solarpow', 'Solar electricity generated', 2_130e9, 'kWh', 'Ember', '2024'],
    ['gold', 'Gold mined', 3_300, 'tonnes', 'World Gold Council', '2024'],
    ['lithium', 'Lithium mined', 240_000, 'tonnes', 'USGS', '2024'],
    ['cement', 'Cement made', 4.1e9, 'tonnes', 'USGS', '2024'],
    ['plastic', 'Plastic produced', 400e6, 'tonnes', 'Plastics Europe', '2022'],
    ['containers', 'Shipping containers handled at ports', 866e6, 'TEU', 'UNCTAD', '2023'],
  ]),
  ...G('earth', 'Nature and space', [
    ['orbit', 'Distance Earth travels around the Sun', 29.78 * YEAR_S, 'km', 'NASA, 29.78 km a second', 'constant'],
    ['spin', 'Distance the equator spins', 0.4651 * YEAR_S, 'km', 'Earth rotation, 465 m a second', 'constant'],
    ['galaxy', 'Distance the Sun travels around the galaxy', 230 * YEAR_S, 'km', 'About 230 km a second', 'constant'],
    ['light', 'Distance light travels', 299_792.458 * YEAR_S, 'km', 'Speed of light, exact', 'constant'],
    ['sunmass', 'Mass the Sun turns into energy', 4.26e6 * YEAR_S, 'tonnes', 'Solar luminosity ÷ c²', 'constant'],
    ['lightning', 'Lightning flashes', 44 * YEAR_S, 'flashes', 'NOAA, about 44 a second', 'average'],
    ['niagara', 'Water over Niagara Falls', 2_400 * YEAR_S, 'm³', 'Niagara Parks, about 2,400 m³ a second', 'average'],
    ['amazonr', 'Water out of the Amazon River', 209_000 * YEAR_S, 'm³', 'About 209,000 m³ a second', 'average'],
    ['rain', 'Rain and snow falling on Earth', 505_000e9, 'm³', 'Global water cycle estimate', 'average'],
    ['quakes', 'Earthquakes detected', 500_000, 'quakes', 'USGS estimate', 'average'],
    ['meteorites', 'Meteorites hitting Earth', 17_000, 'meteorites', 'Evatt et al., Geology', '2020'],
    ['greenland', 'Greenland ice melted', 270e9, 'tonnes', 'NASA, average loss', '2002-2023'],
    ['antarctica', 'Antarctic ice melted', 150e9, 'tonnes', 'NASA, average loss', '2002-2023'],
    ['trees', 'Trees cut down', 15e9, 'trees', 'Crowther et al., Nature', '2015'],
    ['forest', 'Tropical primary forest lost', 6.7e6, 'hectares', 'Global Forest Watch', '2024'],
    ['oceanplastic', 'Plastic entering the ocean', 11e6, 'tonnes', 'Pew Charitable Trusts', '2020'],
    ['moon', 'Distance the Moon drifts away', 0.038, 'm', 'Lunar laser ranging, 3.8 cm a year', 'constant'],
  ]),
]

export const counterById = (id: string) => COUNTERS.find(c => c.id === id)
export const GROUPS = (page: Page) => [...new Set(COUNTERS.filter(c => c.page === page).map(c => c.group))]
