// Where the online game server lives.
//
// PUBLIC_SERVER_URL is the hosted server (Render, see render.yaml), used by
// the published web site and the store apps. If it's ever emptied, Online
// and Friend only say "coming soon" there.
export const PUBLIC_SERVER_URL = "https://linotte-web.onrender.com";

// The public web site: what an invite or friend link starts with. Inside the Android app the page is
// https://localhost, which nobody else can open, so the links are made with this instead.
export const SITE_URL = "https://playlinotte.com";

// A page served by the Node server itself -- `npm start` on this machine, or
// the same through an ngrok tunnel -- talks to that server (same origin).
// The store apps load from capacitor://localhost or https://localhost, so
// "http:" alone can't be mistaken for them.
const SERVED_BY_NODE = location.protocol === "http:" ||
    /\.ngrok(-free)?\.(app|dev|io)$/.test(location.hostname);

export const SERVER_URL = SERVED_BY_NODE ? "" : PUBLIC_SERVER_URL;

// Online play is offered whenever there is a server to talk to.
export const ONLINE_AVAILABLE = SERVED_BY_NODE || PUBLIC_SERVER_URL !== "";

// Shown in the help page's credits, for rights holders of a piece design and
// for commercial enquiries. Empty: the text just says "contact the developer".
export const CONTACT_EMAIL = "support@playlinotte.com";

// Public pages the consent screen links to.
export const TERMS_URL = "legal/terms.html";
export const PRIVACY_URL = "legal/privacy.html";

// Linotte Pro: one purchase, for life, bought in the store apps (Apple/Google
// through RevenueCat) and tied to the player's account. The web shows the
// price and points to the app. In the apps the store's own localized price
// replaces this one.
export const PRO_PRICE = "€3.30";
