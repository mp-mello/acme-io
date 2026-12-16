export const site_config = {
  name: "My Mello Site",
  description: "A chat-first help guide for building your Mello site",
  theme: {
    primary_color: "#7a6b2e",
    secondary_color: "#5A3A2D",
    background_url: "",
    logo_url: "/logo.svg",
  },
  content_sections: [
    "hero",
    "how_it_works",
    "customize",
    "content_answers",
    "publishing",
    "pricing",
    "faq",
    "contact",
    "privacy",
    "terms",
  ],
  agent_persona:
    "You are a friendly Mello Sites guide. Help the visitor understand how their site answers questions, what they can customize, how to write content, and how to publish. Prefer short answers and point to the relevant page.",
  suggested_chips: [
    "How does it work?",
    "What can I customize?",
    "How do answers stay instant?",
    "How do I publish?",
    "Talk to a human",
  ],
};

export default site_config;
