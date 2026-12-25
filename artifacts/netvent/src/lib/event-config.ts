// Single place to change the main event.
export const MAIN_EVENT = {
  name: "NetVent MUN 3.0 Vadodara",
  shortName: "NetVent MUN 3.0",
  dates: "17th & 18th April 2027",
  venue: "Navrachana University, Vadodara",
  registerUrl: "https://forms.gle/WKkMF59PrMSqK9op8", // early bird registration form
};

const isExternal = /^https?:\/\//.test(MAIN_EVENT.registerUrl);

export const registerLinkProps = isExternal
  ? { href: MAIN_EVENT.registerUrl, target: "_blank", rel: "noopener noreferrer" }
  : { href: MAIN_EVENT.registerUrl };

// Old events that must not appear on the website
export const HIDDEN_EVENT_IDS = [
  "0c915525-59ed-437c-896d-d043d5535c63",
  "5f2d26cc-cec9-4e89-8692-9d8097513951",
];
