const weather = {
  heading: "Forecast",
  sub: "Daily conditions from Open-Meteo for each destination's dates.",
  emptyTitle: "No forecast yet",
  addDestination: "Add a destination",
  emptyBody: "The forecast follows your destinations. Add the places you're going on the map, with their dates, and their daily weather shows up here.",
  mm: "{value} mm",
  kmh: "{value} km/h",
  load: "Load forecast",
  loading: "Loading forecast...",
  saved: {
    one: "Saved {count} day.",
    other: "Saved {count} days.",
  },
  errors: {
    noDestinations: "Add a destination before loading weather.",
    tooEarly: "It's too early for a forecast. Check back about two weeks before your trip.",
    failed: "Couldn't load the forecast right now. Try again in a little while.",
  },
  page: {
    title: "Weather",
    intro: "The daily forecast for each stop, on the days you're there.",
    rainDays: {
      one: "{count} day with rain",
      other: "{count} days with rain",
    },
    dry: "Dry all the way",
    rain: "Rain",
    wind: "Wind",
  },
  waiting: {
    title: "Forecast coming later",
    body: "Forecasts reach about two weeks ahead. Load the forecast again closer to these dates.",
  },
  extremes: {
    warmest: "Warmest",
    coldest: "Coldest",
  },
};

export default weather;
