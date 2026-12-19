const copy = {
  trigger: "Copy",
  useAsTemplate: "Use as template",
  title: "Copy {name}",
  description: "A new trip like this one ({dates}), at new dates. You'll be its only traveler until you invite others.",
  name: "New trip's name",
  defaultName: "{name} (copy)",
  startDate: "New start date",
  bring: "Bring along",
  submit: "Create the copy",
  left: "Expenses, documents, confirmation numbers, seats and ticked boxes stay with the original.",
  parts: {
    plans: {
      title: "Places and plans",
      hint: "Destinations, activities and day plans, moved to the new dates.",
    },
    bookings: {
      title: "Bookings",
      hint: "Flights, trains and stays, without confirmation numbers or seats.",
    },
    todos: {
      title: "To-dos",
      hint: "The to-do list and its reminders, all unticked.",
    },
    packing: {
      title: "Shared packing list",
      hint: "What everyone should bring.",
    },
    budget: {
      title: "Budget plan",
      hint: "The budget sheets and their rows, without payments.",
    },
  },
  template: {
    title: "Start from an earlier trip",
    hint: "Copy a trip you've planned before, with its places, plans and lists, to new dates.",
  },
  errors: {
    name: "Give the new trip a name.",
    date: "Choose the new start date.",
  },
};

export default copy;
