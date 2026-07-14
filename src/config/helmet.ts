import helmet from "helmet";

export const secureApp = helmet({
  // Removes X-Powered-By header
  hidePoweredBy: true,

  // Prevent MIME sniffing
  noSniff: true,

  // HSTS
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },

  // Cross Origin Embedder
  crossOriginEmbedderPolicy: false,

  // Cross Origin Opener
  crossOriginOpenerPolicy: {
    policy: "same-origin",
  },

  // Cross Origin Resource
  crossOriginResourcePolicy: {
    policy: "same-origin",
  },

  // DNS Prefetch
  xDnsPrefetchControl: {
    allow: false,
  },

  // Frame protection
  frameguard: {
    action: "deny",
  },

  // Referrer
  referrerPolicy: {
    policy: "no-referrer",
  },

  // CSP
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: [],
    },
  },
});
