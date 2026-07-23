import { ComponentType, MessageFlags } from "discord.js";

export function textDisplay(content: string, ephemeral: boolean = false) {
  return {
    flags:
      (ephemeral ? MessageFlags.Ephemeral : 0) | MessageFlags.IsComponentsV2,
    components: [{ type: ComponentType.TextDisplay, content }],
  };
}

export function fuzzyMatch(term: string, query: string) {
  if (query === "") return { diff: 0, offset: 0 };

  term = term.toLowerCase();
  query = query.toLowerCase();

  let diff = 0;
  let offset = 0;
  let atStart = true;

  for (const char of term) {
    if (char === query[0]) {
      atStart = false;
      query = query.slice(1);
      if (query === "") return { diff, offset };
    } else if (atStart) offset++;
    else diff++;
  }

  return { diff: -1, offset: -1 };
}

export const AvatarURL =
  "https://cdn.discordapp.com/attachments/1529339658784215162/1529397126818299934/pfp.webp?ex=6a627251&is=6a6120d1&hm=53695afe78cd43608252072f1d76f246c9b3cc0ce4ae8bdbae8e991915d0936d&";
