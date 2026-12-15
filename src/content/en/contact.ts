/** Contact — the form opens an email draft; it never claims to send a message. */
export const contact = {
  eyebrow: "Start a conversation",
  title: ["Discuss a Role", "or Project"],
  body: "Hiring for a software engineering role, or planning a web application? Tell me about the team, the problem, and what you need to build.",
  status: "Ready to discuss",
  form: {
    note: "This form opens a draft in your email app. It does not send a message automatically.",
    name: "Your name",
    email: "Email address",
    topic: "I'd like to discuss",
    topics: ["A role", "A project", "Something else"],
    message: "Your message",
    submit: "Open Email Draft",
  },
} as const;
