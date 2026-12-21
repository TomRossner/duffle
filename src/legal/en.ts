import type { LegalText } from "./types";

/**
 * The original text: change it here first, then in every other language (legal.test.ts checks they match).
 * Keep it in step with the code: what's stored (prisma/schema.prisma), who it's sent to (the services called
 * from src/lib), what deleting removes (src/lib/account-deletion.ts, deleteFiles) and how long backups last
 * (deploy/backup.sh).
 */
const en: LegalText = {
  updated: "Last updated {date}",
  draft: "Draft for review. The highlighted parts still need to be filled in.",
  missing: { operator: "your name or company", email: "contact email", country: "your country" },
  translationNote: null,
  privacy: {
    title: "Privacy Policy",
    description: "What Packstork stores about you, who else handles it, and how to have it erased.",
    intro:
      "Packstork keeps what you and your group put into it so it can plan your trip. There are no ads and no analytics or tracking tools, and we don’t sell your data.",
    sections: [
      {
        title: "Who is responsible",
        body: [
          "Packstork is run by {operator}, who decides how your data is used (the “controller” in European law). For any question or request about your data, write to {email}.",
        ],
      },
      {
        title: "What we store",
        body: [
          [
            "<b>Your account:</b> name, email address and, if you use one, your password in scrambled (hashed) form. When you sign up, we ask for your birth date to check that you’re old enough. Signing up by email also asks for your gender, phone number, country, city and address.",
            "<b>Optional details:</b> a profile photo, the countries of your passports, and your PayPal, Bit or PayBox details so friends can pay you back.",
            "<b>Your trips:</b> places, dates, flights, stays, transport, activities, costs and who owes whom, to-dos, packing lists, and the email addresses you invite.",
            "<b>Files you upload:</b> passports, IDs, visas and other documents, insurance policies, receipts and closet photos, along with details such as document numbers and expiry dates.",
            "<b>What you ask the trip planner and assistant,</b> and what they answer.",
            "<b>Technical data:</b> your language and time zone, the address your browser gives us for notifications if you turn them on, and server logs with your IP address, browser and the pages requested.",
          ],
          "A few of these can be sensitive. A policy or receipt might mention your health, for example. Upload only what you want kept here.",
        ],
      },
      {
        title: "Signing in with Google",
        body: [
          "If you sign in with Google, we receive your name and email address, and use them only to create your account and sign you in. We don’t get your Google password or access to your Gmail, Calendar, Drive or contacts.",
        ],
      },
      {
        title: "Why we use it",
        body: [
          [
            "<b>To provide the app you signed up for:</b> your account, your trips, reminders and sharing with your group.",
            "<b>To keep it safe and working:</b> logs, backups and limits on repeated sign-in attempts. This is our legitimate interest.",
            "<b>Because you chose to:</b> notifications and the optional details above. You can turn notifications off and clear those details at any time.",
          ],
        ],
      },
      {
        title: "Who can see it",
        body: [
          [
            "<b>People on your trip</b> see your name, photo, passport countries, the payment details you haven’t hidden, and everything added to the trip, including its documents, receipts and costs. They don’t see your phone number, home address or date of birth.",
            "<b>Your own documents and closet</b> are private to you. A document you add to a trip can be opened by everyone on that trip.",
            "<b>Anyone with a trip’s family link</b> can see a read-only page with first names, places, booked flights and stays, and daily plans. It leaves out costs, documents, notes and confirmation numbers. A trip admin can turn it off.",
            "<b>Anyone with your calendar link</b> can see the events in it, so keep it to yourself.",
            "<b>Whoever runs the server</b> can technically reach stored data, and does so only to fix problems, answer your requests or meet a legal duty.",
          ],
        ],
      },
      {
        title: "Services that help run Packstork",
        body: [
          "We send each one only what it needs:",
          [
            "<b>Hostinger</b> hosts the server, database, uploaded files and backups, in France.",
            "<b>Resend</b> delivers account emails, such as the link that confirms your address.",
            "<b>Neon</b> connects us to AI models made by Google and Anthropic, described in the next section.",
            "<b>Google</b> provides sign-in, maps, place search and airline logos. Your browser loads the maps and logos directly, so Google receives your IP address. <googlePrivacy>Google’s Privacy Policy</googlePrivacy> applies to them.",
            "<b>Tavily</b> receives the web searches the planner and assistant make.",
            "<b>AeroDataBox, through RapidAPI,</b> receives flight numbers, airports and dates. <b>Open-Meteo</b> receives a place’s coordinates and dates. <b>Frankfurter</b> receives currency codes. <b>DuckDuckGo</b> receives the name of a website you link, to find its icon. None of them is told who you are.",
            "<b>Your browser’s maker,</b> such as Google, Apple or Mozilla, delivers notifications if you turn them on.",
          ],
          "If you add a closet photo by pasting a web address, your browser loads it from that website. Some of these companies are outside your country, including in the United States, where privacy law may differ from yours.",
        ],
      },
      {
        title: "How AI is used",
        body: [
          [
            "<b>Reading files:</b> when you add an identity document, insurance policy, receipt or clothing photo, the whole file may be sent to an AI model to fill in the form for you. That includes passport scans. The same goes for a budget spreadsheet you import.",
            "<b>Planning:</b> the trip planner gets the trip you describe. The assistant gets your question and the trip’s plans, with the number of travelers but not their names or emails.",
            "<b>Packing:</b> clothing suggestions use your closet list, the weather and your plans.",
          ],
          "AI only fills in forms and makes suggestions. You decide what to save, and it makes no decisions about you.",
        ],
      },
      {
        title: "Cookies and storage on your device",
        body: [
          "We use cookies to keep you signed in and to remember your language, theme and a few display choices. None are used for advertising. Your browser also remembers some choices, and keeps an offline copy of trips that are under way or about to start, including their documents. That copy is removed when you sign out, so sign out on a shared device.",
        ],
      },
      {
        title: "How long we keep it",
        body: [
          [
            "<b>Your account and trips:</b> until you delete them. Items you delete disappear from the app right away.",
            "<b>Uploaded files:</b> until you delete or replace them, or delete the trip or account they belong to.",
            "<b>Backups:</b> about two weeks, so deleted data and files stay in them for that long.",
            "<b>Web server logs:</b> about two weeks.",
          ],
        ],
      },
      {
        title: "Deleting your account",
        body: [
          "You can delete your account from the menu on your profile. Trips you own pass to another traveler, along with the documents and policies you added to them. If nobody else is on a trip, it’s deleted.",
          "Your profile, documents, closet, packing lists, saved trip plans and questions to the assistant are erased, along with their files. If you shared costs with others, those costs stay so their balances still add up, under the name “Deleted traveler” and without any of your profile details.",
        ],
      },
      {
        title: "Your rights",
        body: [
          "You can see and change most of your data in the app. Depending on where you live, you may also have the right to get a copy of it, have it corrected or erased, limit or object to how it’s used, or move it to another service. Write to {email} and we’ll answer within a month. You can also complain to your country’s data protection authority.",
        ],
      },
      {
        title: "Security",
        body: [
          "Connections are encrypted, passwords are hashed, and files can only be opened by people allowed to see them. No service is perfectly secure. If a breach puts your data at risk, we’ll tell you and the authorities as the law requires.",
        ],
      },
      {
        title: "Children",
        body: [
          "Accounts are for people aged 16 and over, and we check this against the birth date you give when you sign up. If you add details or documents for a child on your trip, do it as their parent or guardian, or with that person’s permission.",
        ],
      },
      {
        title: "Changes",
        body: [
          "If this policy changes, we’ll update the date at the top, and tell you in the app or by email when the change is important. See also the <terms>Terms of Use</terms>.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    description: "The rules for using Packstork, and what you can expect from it.",
    intro:
      "These terms are an agreement between you and {operator}, who runs Packstork. By creating an account or using the app, you accept them.",
    sections: [
      {
        title: "What Packstork is",
        body: [
          "Packstork helps groups plan trips together: places, bookings, costs, documents and packing. It’s free to use. It isn’t a travel agency, insurer or bank. It doesn’t book travel, sell insurance or move money.",
        ],
      },
      {
        title: "Your account",
        body: [
          [
            "You must be at least 16 years old.",
            "Give accurate details, and use an email address that belongs to you.",
            "Keep your password to yourself. Tell us if you think someone else has used your account.",
            "You can delete your account at any time from your profile.",
          ],
        ],
      },
      {
        title: "Planning with others",
        body: [
          "What you add to a trip is shared with everyone on it, and they can use, change or remove much of it. Trip admins can invite and remove people, share the trip’s family link and delete the trip. Invite people you trust, and check before you add a document to a trip.",
        ],
      },
      {
        title: "What you add",
        body: [
          "Your content stays yours. You allow us to store, copy, process and show it only as needed to run Packstork for you and your group, as the <privacy>Privacy Policy</privacy> describes.",
          "Add only what you have the right to share. Get permission before you add another person’s documents or personal details.",
        ],
      },
      {
        title: "Fair use",
        body: [
          "Please don’t:",
          [
            "break the law, or upload anything illegal, harmful or someone else’s without permission",
            "try to reach accounts, trips or files that aren’t shared with you",
            "disrupt the service, get around its limits, or collect data from it automatically",
            "use it to send spam or to harass anyone",
          ],
        ],
      },
      {
        title: "Check before you travel",
        body: [
          "Flight times, weather, exchange rates, prices, maps, visa and entry notes, and AI suggestions come from other sources or from automated tools. They can be wrong, incomplete or out of date. Confirm anything important with the airline, the place you’re staying, your insurer or the country’s embassy before you book or travel.",
          "The same goes for reminders and details read from your files. Check them, and don’t rely on Packstork as your only copy of a document or your only reminder of a deadline.",
        ],
      },
      {
        title: "Money between travelers",
        body: [
          "Balances are a record of what your group typed in. Paying each other happens outside Packstork, through services such as PayPal, Bit or PayBox, under their own terms. Check the person and the amount before you pay. Disagreements about costs are for your group to settle.",
        ],
      },
      {
        title: "Other companies’ services",
        body: [
          "Packstork links to and uses services we don’t control, such as booking sites, and their terms apply when you use them. Maps and place search come from Google, so using them means you also accept the <mapsTerms>Google Maps terms</mapsTerms> and <googlePrivacy>Google’s Privacy Policy</googlePrivacy>.",
        ],
      },
      {
        title: "Availability and changes to the app",
        body: [
          "We try to keep Packstork running well, but can’t promise it will always be available, free of errors, or keep every feature. If we decide to close it, we’ll try to give you enough notice to save what you need.",
        ],
      },
      {
        title: "Ending access",
        body: [
          "We may suspend or close an account that breaks these terms or puts others at risk. We’ll tell you why when we can, and you can write to us if you think we got it wrong.",
        ],
      },
      {
        title: "Our responsibility",
        body: [
          "Packstork is provided as it is. As far as the law allows, we aren’t responsible for indirect losses, or for losses such as missed flights, refused entry, booking costs or payments between travelers that come from relying on the app.",
          "Nothing here limits responsibility that can’t legally be limited, such as for fraud or for harm caused by gross negligence, or takes away rights you have as a consumer.",
        ],
      },
      {
        title: "Law and disputes",
        body: [
          "The law that applies to these terms is that of the following country: {country}. If you’re a consumer, you also keep the protections of the country you live in. Please write to us first, so we can try to sort things out.",
        ],
      },
      {
        title: "Changes and contact",
        body: [
          "We may update these terms. We’ll change the date at the top, and tell you in the app or by email before an important change takes effect. If you don’t agree with it, you can stop using Packstork and delete your account. Questions? Write to {email}.",
        ],
      },
    ],
  },
};

export default en;
