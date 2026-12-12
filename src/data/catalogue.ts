import { tools } from "./tools.generated";
import { plugins } from "./plugins.generated";
import { templates } from "./templates.generated";

export const collections = [
  { id: "homebrew-tools", label: "Homebrew tools", route: "tools", entries: tools },
  { id: "neovim-plugins", label: "Neovim plugins", route: "plugins", entries: plugins },
  { id: "public-templates", label: "Public templates", route: "templates", entries: templates },
] as const;

const stories = [
  { id: "deadwood", route: "tools", name: "Deadwood", title: "Find dead code" },
  { id: "crap", route: "tools", name: "CRAP", title: "Calculate code risk" },
  { id: "waystone.nvim", route: "plugins", name: "Waystone", title: "Navigate a project" },
] as const;

export const featured = stories.filter((story) =>
  collections.some((c) => c.route === story.route && c.entries.some((e) => e.slug === story.id)),
);
