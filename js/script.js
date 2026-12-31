'use strict';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const TIMEOUT_MS = 10000;
const CACHE_MS = 5 * 60 * 1000; // the same search within 5 minutes is not repeated

// WMO weather codes used by Open-Meteo: code -> [description, icon name]
const WEATHER_CODES = {
  0: ['Clear sky', 'clear'],
  1: ['Mainly clear', 'clear'],
  2: ['Partly cloudy', 'partly'],
  3: ['Overcast', 'cloud'],
  45: ['Fog', 'fog'],
  48: ['Freezing fog', 'fog'],
  51: ['Light drizzle', 'drizzle'],
  53: ['Drizzle', 'drizzle'],
  55: ['Heavy drizzle', 'drizzle'],
  56: ['Light freezing drizzle', 'drizzle'],
  57: ['Freezing drizzle', 'drizzle'],
  61: ['Light rain', 'rain'],
  63: ['Rain', 'rain'],
  65: ['Heavy rain', 'rain'],
  66: ['Light freezing rain', 'rain'],
  67: ['Freezing rain', 'rain'],
  71: ['Light snow', 'snow'],
  73: ['Snow', 'snow'],
  75: ['Heavy snow', 'snow'],
  77: ['Snow grains', 'snow'],
  80: ['Light rain showers', 'rain'],
  81: ['Rain showers', 'rain'],
  82: ['Violent rain showers', 'rain'],
  85: ['Light snow showers', 'snow'],
  86: ['Heavy snow showers', 'snow'],
  95: ['Thunderstorm', 'thunder'],
  96: ['Thunderstorm with hail', 'thunder'],
  99: ['Thunderstorm with heavy hail', 'thunder']
};

const $ = (id) => document.getElementById(id);
const form = $('search-form');
const input = $('city-input');
const button = $('search-button');

let isLoading = false;
let lastSearch = { query: '', time: 0 };

/* An error whose message is safe to show to the user */
class AppError extends Error {}

/* ---------- API ---------- */
async function fetchJson(baseUrl, params) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl}?${new URLSearchParams(params)}`, { signal: controller.signal });
    if (response.status === 429) {
      throw new AppError('Too many requests. Please wait a minute and try again.');
    }
    if (!response.ok) {
      throw new AppError('The weather service is not responding properly. Please try again later.');
    }
    return await response.json();
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error.name === 'AbortError') {
      throw new AppError('The request took too long. Please try again.');
    }
    if (error instanceof SyntaxError) {
      throw new AppError('The weather service sent an unreadable reply. Please try again.');
    }
    throw new AppError('Could not connect. Check your internet connection and try again.');
  } finally {
    clearTimeout(timer);
  }
}

/* Accepts "London" or "London, Canada" */
async function findCity(query) {
  const [name, ...rest] = query.split(',').map((part) => part.trim());
  const filter = rest.join(' ').toLowerCase();

  const data = await fetchJson(GEOCODING_URL, {
    name,
    count: filter ? 20 : 1,
    language: 'en',
    format: 'json'
  });

  const results = Array.isArray(data?.results) ? data.results : [];
  const city = results.find((item) => !filter || [item.country, item.admin1, item.country_code]
    .some((value) => value?.toLowerCase() === filter));

  if (!city) {
    throw new AppError(`We couldn't find "${query}". Check the spelling and try again.`);
  }
  if (!city.name || !Number.isFinite(city.latitude) || !Number.isFinite(city.longitude)) {
    throw new AppError('The location details are incomplete. Please try another city.');
  }
  return city;
}

async function getWeather({ latitude, longitude }) {
  const data = await fetchJson(FORECAST_URL, {
    latitude,
    longitude,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    hourly: 'temperature_2m,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    forecast_days: 6,
    timezone: 'auto'
  });

  const current = data?.current;
  // Without these three values there is nothing truthful to show
  if (!current || !Number.isFinite(current.temperature_2m) ||
      !Number.isFinite(current.weather_code) || typeof current.time !== 'string') {
    throw new AppError('Weather information is not available for this city right now.');
  }
  return data;
}

/* ---------- Formatting ---------- */
function formatValue(value, unit) {
  return Number.isFinite(value) ? `${Math.round(value)}${unit}` : 'Not available';
}

function formatDegrees(value) {
  return Number.isFinite(value) ? `${Math.round(value)}°` : '–';
}

/* Open-Meteo sends the city's local time without a zone, so read and print it as UTC */
function formatTime(isoText, options) {
  const date = new Date(`${isoText.length === 10 ? `${isoText}T00:00` : isoText}Z`);
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(date);
}

function describeWeather(code, isDay) {
  const [text, icon] = WEATHER_CODES[code] ?? ['Condition not available', 'unknown'];
  const needsDayOrNight = icon === 'clear' || icon === 'partly';
  const file = needsDayOrNight ? `${icon}-${isDay === 0 ? 'night' : 'day'}` : icon;
  return { text, src: `assets/icons/${file}.svg` };
}

/* ---------- Rendering (textContent only, never innerHTML) ---------- */
function createElement(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function createIcon(code, isDay) {
  const { text, src } = describeWeather(code, isDay);
  const image = createElement('img');
  image.src = src;
  image.alt = text;
  image.title = text;
  image.width = 32;
  image.height = 32;
  return image;
}

function renderCurrent(city, data) {
  const { current, daily } = data;
  const weather = describeWeather(current.weather_code, current.is_day);
  const high = daily?.temperature_2m_max?.[0];
  const low = daily?.temperature_2m_min?.[0];

  $('city-name').textContent = city.name;
  $('country-name').textContent = [city.admin1 !== city.name && city.admin1, city.country]
    .filter(Boolean).join(', ') || 'Country not available';
  $('temperature').textContent = `${Math.round(current.temperature_2m)}°C`;
  $('condition').textContent = weather.text;
  $('weather-icon').src = weather.src;
  $('high-low').textContent = Number.isFinite(high) && Number.isFinite(low)
    ? `High ${formatDegrees(high)} · Low ${formatDegrees(low)}` : '';
  $('local-time').textContent = `Local time: ${formatTime(current.time, {
    weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true
  })}`;
  $('feels-like').textContent = formatValue(current.apparent_temperature, '°C');
  $('humidity').textContent = formatValue(current.relative_humidity_2m, '%');
  $('wind').textContent = formatValue(current.wind_speed_10m, ' km/h');
}

function renderHourly({ current, hourly }) {
  const times = hourly?.time ?? [];
  const currentHour = current.time.slice(0, 13);
  const start = times.findIndex((time) => time.slice(0, 13) > currentHour);
  const items = start < 0 ? [] : times.slice(start, start + 12).map((time, offset) => {
    const index = start + offset;
    const item = createElement('li');
    item.append(
      createElement('span', formatTime(time, { hour: 'numeric', hour12: true })),
      createIcon(hourly.weather_code?.[index], hourly.is_day?.[index]),
      createElement('strong', formatDegrees(hourly.temperature_2m?.[index]))
    );
    return item;
  });

  $('hourly-list').replaceChildren(...items);
  $('hourly-list').scrollLeft = 0;
  $('hourly-card').hidden = items.length === 0;
}

function renderDaily({ daily }) {
  const items = (daily?.time ?? []).map((day, index) => {
    const chance = daily.precipitation_probability_max?.[index];
    const item = createElement('li');
    item.append(
      createElement('span', index === 0 ? 'Today' : formatTime(day, { weekday: 'long' })),
      createElement('span', Number.isFinite(chance) ? `${chance}% rain` : '', 'rain'),
      createIcon(daily.weather_code?.[index], 1),
      createElement('span',
        `${formatDegrees(daily.temperature_2m_max?.[index])} / ${formatDegrees(daily.temperature_2m_min?.[index])}`,
        'range')
    );
    return item;
  });

  $('daily-list').replaceChildren(...items);
  $('daily-card').hidden = items.length === 0;
}

/* ---------- UI state ---------- */
function showView(name) {
  ['welcome', 'loading', 'error', 'results'].forEach((id) => {
    $(id).hidden = id !== name;
  });
}

function showFormError(message) {
  $('form-error').textContent = message;
  $('form-error').hidden = !message;
  input.setAttribute('aria-invalid', String(Boolean(message)));
  if (message) input.setAttribute('aria-describedby', 'form-error');
  else input.removeAttribute('aria-describedby');
}

function setLoading(loading) {
  isLoading = loading;
  button.disabled = loading;
  button.textContent = loading ? 'Searching…' : 'Search';
  document.querySelectorAll('.chip').forEach((chip) => { chip.disabled = loading; });
}

/* ---------- Search ---------- */
async function searchCity(rawQuery) {
  if (isLoading) return;

  const query = rawQuery.trim().replace(/\s+/g, ' ');
  input.value = query;

  if (!query.split(',')[0].trim()) {
    showFormError('Please enter a city name.');
    input.focus();
    return;
  }
  if (!/\p{L}/u.test(query)) {
    showFormError('A city name needs letters. Please try again.');
    input.focus();
    return;
  }
  showFormError('');

  const key = query.toLowerCase();
  const isRepeat = key === lastSearch.query && Date.now() - lastSearch.time < CACHE_MS;
  if (isRepeat && !$('results').hidden) return;

  setLoading(true);
  showView('loading');
  $('announcer').textContent = 'Loading weather';

  try {
    const city = await findCity(query);
    const data = await getWeather(city);
    renderCurrent(city, data);
    renderHourly(data);
    renderDaily(data);
    showView('results');
    lastSearch = { query: key, time: Date.now() };
    $('announcer').textContent =
      `${city.name}: ${$('temperature').textContent}, ${$('condition').textContent}`;
  } catch (error) {
    $('error-message').textContent = error instanceof AppError
      ? error.message
      : 'We could not show the weather. Please try again.';
    $('announcer').textContent = '';
    showView('error');
  } finally {
    setLoading(false);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault(); // stops the page from reloading
  searchCity(input.value);
});

input.addEventListener('input', () => showFormError(''));

document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', () => searchCity(chip.dataset.city));
});
