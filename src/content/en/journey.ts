/**
 * The journey on the home page: one order travels from the client's shop to the client's
 * door and stops at the work on the way. Every sentence is taken from, or shortens, the
 * evidenced copy in profile, approach, case-study, projects and contact.
 * `status` is the record's stage at each stop.
 */
export const journey = {
  label: "Stops of the journey",
  hint: "Scroll to move the order",
  skip: "Skip to selected work",
  roleLabel: "My role",
  shop: {
    name: "The shop",
    title: "Every order has a journey",
    body: "I'm Gaber Ahmed, a software engineer who builds ERP systems and web applications for companies. Follow this order from the shop to the client's door and see what I build along the way.",
    picture: "A small shop lit at night. Its shopkeeper hands order REC-001 over the counter while a delivery bike waits outside.",
    status: "Request",
  },
  workflow: {
    name: "The workflow",
    picture: "Loose notes settled on a board with three columns: requirements, business rules and permissions.",
    status: "Understood",
  },
  prsso: {
    name: "PRSSO ERP",
    title: "PRSSO ERP",
    body: "Sales, purchasing, inventory and manufacturing are connected decisions. This portal keeps them in one place, with review and approval before any consequential action.",
    role: "Lead requirements and workflow design, and coordinate validation",
    picture: "A factory cut open to show five departments, sales, purchasing, inventory, manufacturing and approvals, joined by one line, under the PRSSO ERP dashboard.",
    status: "Connected",
  },
  mizan: {
    name: "Mizan ERP",
    title: "Mizan ERP",
    body: "The internet drops and the sale goes on. A cloud ERP for supermarkets and wholesale traders in Sudan, whose point of sale syncs each invoice exactly once when the connection returns.",
    role: "Requirements, data model and building the platform",
    picture: "A supermarket that keeps selling: invoices rise to a radio tower once the connection is back, under the Mizan ERP owner dashboard.",
    status: "Validated",
  },
  sites: {
    name: "Company websites",
    title: "Company websites",
    items: [
      { title: "PRSSO.com", body: "Products and retail locations", href: "https://prsso.com/" },
      { title: "Saudi Flavor House", body: "Flavor and laboratory, in two languages", href: "https://saudi-flavor.sa/" },
      { title: "TRP.sa", body: "IT services and ERP implementation", href: "https://trp.sa/" },
    ],
    picture: "Three shopfronts whose windows show the real websites of PRSSO.com, Saudi Flavor House and TRP.sa.",
    status: "Reviewed",
  },
  delivery: {
    name: "The client's door",
    title: "The next order is yours",
    body: "Hiring for a software engineering role, or planning a system or a web application? Tell me about the team, the problem, and what you need to build.",
    action: "Let's talk",
    picture: "Morning at the client's door. The box is open and a working dashboard stands above it, beside a blank new request form.",
    status: "Delivered",
  },
} as const;
