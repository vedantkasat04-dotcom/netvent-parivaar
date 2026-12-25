// Single place to change the main event.
export const MAIN_EVENT = {
  name: "NetVent MUN 3.0 Vadodara",
  shortName: "NetVent MUN 3.0",
  registerUrl: "https://forms.gle/WKkMF59PrMSqK9op8", // early bird registration form
};

const isExternal = /^https?:\/\//.test(MAIN_EVENT.registerUrl);

export const registerLinkProps = isExternal
  ? { href: MAIN_EVENT.registerUrl, target: "_blank", rel: "noopener noreferrer" }
  : { href: MAIN_EVENT.registerUrl };
