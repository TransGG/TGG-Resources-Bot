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
  "https://cdn.discordapp.com/attachments/1505517308364324928/1529753326957363270/pfp.webp?ex=6a63154e&is=6a61c3ce&hm=40d980ca27d7389343bd1f17f53d4b5c48af552f58dc7332eac678d5ace00a6d&";
