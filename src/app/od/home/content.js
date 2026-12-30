// Landing page copy and settings. Keep all visible text here.
//
// SITE_SETTINGS values that are empty are NOT published: the matching link,
// section or line is hidden until the value is provided.

export const SITE_SETTINGS = {
  // Leave a value empty until it is confirmed. Empty values hide the matching link, line or section.
  bookingUrl: "", // "Book a 20-minute call" link. Opens in a new tab when set.
  contactEmail: "", // Footer, and the review form error message.
  businessAddress: "", // Footer.
  linkedinUrl: "", // Footer and founder section.
  founder: {
    name: "", // Founder section introduction, for example "Hi, I'm Name." Empty hides the founder section.
    photoSrc: "", // Path under /public, for example /images/od/founder.jpg. Empty: no photo yet.
    photoAlt: "",
  },
};

export const siteMetadata = {
  title: "OmniDue | Get your agency's overdue invoices paid",
  description:
    "OmniDue helps small agencies see who owes them, send scheduled payment reminders and know who to follow up with next.",
};

export const navigation = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Contact", href: "#contact" },
];

export const hero = {
  label: "FOR SMALL AGENCIES TRACKING INVOICES IN EXCEL",
  headline: "Get your agency's overdue invoices paid, without the awkward chasing.",
  text: "OmniDue shows who owes you, sends polite reminders on your schedule, and tells you who to follow up with next.",
  primaryCta: "Get a free overdue invoice review",
  secondaryCta: "Book a 20-minute call",
  pilotNote: "Now accepting five pilot agencies.",
  imageCaption: "Example data",
};

export const problem = {
  heading: "Your spreadsheet knows who owes you. It doesn't follow up.",
  points: [
    "Invoices slip past their due date without anyone noticing.",
    "Part-payments make it hard to know what is still owed.",
    "Follow-ups depend on someone remembering to send them.",
  ],
};

export const benefits = [
  {
    title: "Send reminders on schedule",
    text: "Choose which clients receive reminder emails and when they go out.",
  },
  {
    title: "Know who to chase next",
    text: "See overdue invoices and upcoming follow-ups in one worklist.",
  },
  {
    title: "Track partial payments",
    text: "Record part-payments against each invoice so the remaining balance stays accurate.",
  },
  {
    title: "Keep every follow-up in one place",
    text: "Log client conversations and outcomes so nothing gets forgotten.",
  },
];

export const howItWorks = {
  heading: "From spreadsheet to follow-up in three steps",
  steps: [
    {
      title: "Share your open invoices",
      text: "We'll help you set up your customers and invoices during the pilot.",
    },
    {
      title: "Set your reminders",
      text: "Choose your schedule, wording and which clients to include.",
    },
    {
      title: "Follow up and record payments",
      text: "See what's overdue, contact the right client and keep balances up to date.",
    },
  ],
};

export const reviewSection = {
  label: "FREE REVIEW",
  heading: "Find out which invoices to chase first.",
  text: "Request a review and we'll email you simple instructions for sharing your unpaid invoice list with client names removed. We'll reply with who to follow up with first and why.",
  formTitle: "Get your free review",
  submitLabel: "Request my free review",
  consentText: "We'll use your details to respond to your request and share OmniDue updates. You can opt out at any time.",
  successMessage: "Thanks, we've got your request. We'll email you the next steps.",
  errorMessage: "Something went wrong. Please try again or email",
  errorMessageWithoutEmail: "Something went wrong. Please try again.",
};

export const founderSection = {
  heading: "Built by a founder you can talk to",
  text: "I'm building OmniDue to help small agencies follow up on unpaid invoices without the stress. I'll personally work with each of our first five pilot agencies.",
};

