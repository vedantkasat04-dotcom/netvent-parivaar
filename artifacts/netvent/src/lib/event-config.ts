// Single place to change the main event. Update registerUrl when the real link is ready.
export const MAIN_EVENT = {
  name: "NetVent MUN 3.0 Vadodara",
  shortName: "NetVent MUN 3.0",
  registerUrl: "/events", // PLACEHOLDER: replace with the real registration link
};

const isExternal = /^https?:\/\//.test(MAIN_EVENT.registerUrl);

export const registerLinkProps = isExternal
  ? { href: MAIN_EVENT.registerUrl, target: "_blank", rel: "noopener noreferrer" }
  : { href: MAIN_EVENT.registerUrl };
