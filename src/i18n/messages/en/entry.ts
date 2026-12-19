const entry = {
  title: "Entry and visas",
  hint: "What each country on this trip asks of each traveler's passport.",
  you: "You",
  kinds: {
    home: "Home country",
    free: "No visa needed",
    freeDays: {
      one: "Visa-free, {count} day",
      other: "Visa-free, {count} days",
    },
    eta: "Needs an ETA online",
    arrival: "Visa on arrival",
    evisa: "Needs an e-visa",
    visa: "Needs a visa",
    refused: "Entry refused",
  },
  unknown: "No data",
  noPassport: "Passport not set",
  withPassport: "with {country} passport",
  expiry: {
    expired: "Your passport runs out on {date}, before the trip ends. Renew it before you go.",
    soon: "Your passport runs out on {date}. Many countries ask for 6 months left after you leave, so check before you go.",
  },
  official: "Check the official rules",
  addPassport: "Add your passport",
  confirmPassport: "Confirm your passport",
  disclaimer: "Rules change, so check before booking.",
  passports: {
    title: "Passports",
    hint: "The countries whose passports you hold. Trips use them to show what each country asks of you.",
    save: "Save passports",
    saved: "Saved.",
  },
};

export default entry;
