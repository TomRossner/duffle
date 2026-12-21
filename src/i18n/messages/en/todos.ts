const todos = {
  head: {
    title: "To-dos",
    intro: "Things to sort out before you go, with a reminder when each one is due.",
    reminderHint: "Reminders arrive at 9:00 your time, in the bell and as a push alert where alerts are on. Ticking a to-do off stops them.",
    progress: "{done} of {total} done",
  },
  add: "Add a to-do",
  addDescription: "Everyone on the trip sees it. Choose who does it and when they get a reminder.",
  editTitle: "Edit {name}",
  editDescription: "Changes apply for everyone on the trip.",
  confirmDelete: "Are you sure you want to delete \"{name}\"?",
  empty: {
    title: "Nothing to do yet",
    body: "Add things like setting up an eSIM, buying travel insurance or booking the airport transfer, and Packstork reminds whoever needs to do them.",
  },
  fields: {
    title: "To-do",
    titlePlaceholder: "Set up eSIM",
    note: "Note",
    notePlaceholder: "Optional details or a link",
    who: "Who does it",
    everyone: "Everyone, each on their own",
    due: "Due",
    none: "No due date",
    onTheDay: "On the first day of the trip",
    daysBefore: {
      one: "{count} day before the trip",
      other: "{count} days before the trip",
    },
    alsoRemind: "Also remind",
    early: {
      week: "1 week earlier",
      twoWeeks: "2 weeks earlier",
      month: "1 month earlier",
    },
    dayOne: "Nudge on the first day of the trip if it's still not done",
    alsoRemindHint: "Earlier reminders count back from the due date.",
    alsoRemindNeedsDue: "Pick a due date to add reminders.",
  },
  sections: {
    open: "To do",
    done: "Done",
  },
  who: {
    everyone: "Everyone",
    unassigned: "Unassigned",
    you: "You",
  },
  status: {
    overdue: "Overdue since {date}",
    today: "Due today",
    upcoming: "Due {date}",
    none: "No due date",
  },
  when: {
    zero: "on day one",
    one: "{count} day before",
    other: "{count} days before",
  },
  extraReminders: {
    one: "+{count} reminder",
    other: "+{count} reminders",
  },
  mark: "Mark {name} done",
  travelersDone: "{count} of {total} travelers done",
  onlyAssignee: "Only {name} can tick this off.",
  home: {
    title: "Due soon",
    seeAll: "See to-dos",
    empty: "Nothing on the list yet. Add things to sort out before the trip.",
    add: "Add to-dos",
    allDone: "You're all set. Nothing left for you to do.",
    more: {
      one: "{count} more to do",
      other: "{count} more to do",
    },
  },
  errors: {
    title: "Say what needs doing.",
    daysBefore: "Choose when to remind, up to 90 days before the trip.",
    who: "Choose someone on the trip.",
    notFound: "That to-do is not on this trip.",
    notYours: "Only the person it's for can tick this off.",
  },
};

export default todos;
