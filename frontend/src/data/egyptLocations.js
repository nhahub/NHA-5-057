import localityNames from './egyptLocalities.json';

export const EGYPT_GOVERNORATES = [
  { name: 'Alexandria', boundary: 'Alexandria Governorate' },
  { name: 'Aswan', boundary: 'Aswan Governorate' },
  { name: 'Asyut', boundary: 'Asyut Governorate' },
  { name: 'Beheira', boundary: 'Beheira Governorate' },
  { name: 'Beni Suef', boundary: 'Beni Suef Governorate' },
  { name: 'Cairo', boundary: 'Cairo Governorate' },
  { name: 'Dakahlia', boundary: 'Dakahlia Governorate' },
  { name: 'Damietta', boundary: 'Damietta Governorate' },
  { name: 'Faiyum', boundary: 'Faiyum Governorate' },
  { name: 'Gharbiyya', boundary: 'Gharbiyya Governorate' },
  { name: 'Giza', boundary: 'Giza Governorate' },
  { name: 'Ismailia', boundary: 'Ismailia Governorate' },
  { name: 'Kafr el-Sheikh', boundary: 'Kafr el-Sheikh Governorate' },
  { name: 'Luxor', boundary: 'Luxor Governate' },
  { name: 'Matrouh', boundary: 'Matrouh Governorate' },
  { name: 'Minya', boundary: 'Minya Governate' },
  { name: 'Monufia', boundary: 'Monufia Governorate' },
  { name: 'New Valley', boundary: 'New Valley Governorate' },
  { name: 'North Sinai', boundary: 'North Sinai Governorate' },
  { name: 'Port Said', boundary: 'Port Said Governorate' },
  { name: 'Qalyubia', boundary: 'Qalyubia Governorate' },
  { name: 'Qena', boundary: 'Qena Governorate' },
  { name: 'Red Sea', boundary: 'Red Sea Governorate' },
  { name: 'Sohag', boundary: 'Sohag Governorate' },
  { name: 'South Sinai', boundary: 'South Sinai Governorate' },
  { name: 'Suez', boundary: 'Suez Governorate' },
  { name: 'Al Sharqia', boundary: 'Al Sharqia Governorate' },
].sort((a, b) => a.name.localeCompare(b.name));

const localitiesByGovernorate = localityNames
  .filter((locality) => !/police (department|station)/i.test(locality.name))
  .reduce((index, locality) => {
  const key = locality.governorateBoundary;
  index[key] ||= [];
  index[key].push(locality.name);
  return index;
}, {});

export function getGovernorate(name) {
  const governorate = EGYPT_GOVERNORATES.find((item) => item.name === name);
  if (!governorate) return null;
  return { ...governorate, cities: localitiesByGovernorate[governorate.boundary] || [] };
}

export function formatLocation(city = '', governorate = '') {
  const cleanCity = String(city || '').trim();
  const cleanGovernorate = String(governorate || '').trim();
  if (!cleanGovernorate) return cleanCity;
  if (!cleanCity || cleanCity.toLocaleLowerCase() === cleanGovernorate.toLocaleLowerCase()) return cleanGovernorate;
  return `${cleanCity}, ${cleanGovernorate}`;
}

export function inferGovernorate(location = '') {
  const parts = String(location).split(',').map((part) => part.trim().toLocaleLowerCase()).filter(Boolean);
  for (const part of parts) {
    const match = EGYPT_GOVERNORATES.find((governorate) =>
      governorate.name.toLocaleLowerCase() === part ||
      (localitiesByGovernorate[governorate.boundary] || []).some((city) => city.toLocaleLowerCase() === part)
    );
    if (match) return match.name;
  }
  return '';
}

export function inferCity(location = '', governorate = '') {
  const cities = getGovernorate(governorate)?.cities || [];
  return cities.find((city) => String(location).split(',').some((part) => part.trim().toLocaleLowerCase() === city.toLocaleLowerCase())) || '';
}
