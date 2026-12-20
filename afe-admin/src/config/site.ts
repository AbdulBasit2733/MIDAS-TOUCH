export const siteConfig = {
  name: "A.F.E Admin",
  organization: "Academy of Financial Engineering",
  description:
    "Unified administration console and API platform for Academy of Financial Engineering.",
  links: {
    privacy: "/privacy",
    terms: "/terms",
    accountDeletion: "/user/delete-account",
  },
  pagination: {
    defaultPageSize: 10,
    maxPageSize: 100,
  },
} as const;
