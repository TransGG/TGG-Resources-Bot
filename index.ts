import {
  ApplicationCommandType,
  AutocompleteInteraction,
  Client,
  Events,
  GatewayIntentBits,
  type ApplicationCommandData,
  type ChatInputApplicationCommandData,
  type Interaction,
  type MessageApplicationCommandData,
  type UserApplicationCommandData,
} from "discord.js";
import fs from "node:fs/promises";

process.on("uncaughtException", (err) => {
  console.error(err);
});

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const promise = new Promise<Client<true>>((res) =>
  client.once(Events.ClientReady, res),
);
await client.login(Bun.env.TOKEN);
const bot = await promise;

console.log(`Logged in as ${bot.user.tag}`);

console.log(`Loading commands...`);

const commandDir = await fs.readdir("./commands", { recursive: false });
const commandData: ApplicationCommandData[] = [];
const commandExecutes: Partial<
  Record<ApplicationCommandType, Record<string, (cmd: Interaction) => unknown>>
> = {};
const commandAutoCompletes: Record<
  string,
  (cmd: AutocompleteInteraction) => unknown
> = {};

for (const filename of commandDir) {
  if (!filename.endsWith(".ts")) continue;

  const { data, execute, autocomplete } = (await import(
    `./commands/${filename}`
  )) as {
    data:
      | ChatInputApplicationCommandData
      | MessageApplicationCommandData
      | UserApplicationCommandData;
    execute: (cmd: Interaction) => unknown;
    autocomplete?: (cmd: AutocompleteInteraction) => unknown;
  };

  commandData.push(data);
  (commandExecutes[data.type ?? ApplicationCommandType.ChatInput] ??= {})[
    data.name
  ] = execute;
  if (autocomplete) commandAutoCompletes[data.name] = autocomplete;
}

await bot.application.commands.set(commandData);
console.log(
  `Set commands: ${commandData.map((datum) => datum.name).join(" + ")}`,
);

bot.on(Events.InteractionCreate, async (cmd) => {
  if (cmd.isChatInputCommand() || cmd.isContextMenuCommand()) {
    await commandExecutes[cmd.commandType]?.[cmd.commandName]?.(cmd);
  } else if (cmd.isMessageComponent() || cmd.isModalSubmit()) {
    if (!cmd.customId.startsWith(":")) return;

    const [, requiredUserId, path, ...args] = cmd.customId.split(":");
    if (requiredUserId && cmd.user.id !== requiredUserId) return;

    const handler = (await import(`./components/${path}.ts`).catch(
      () => null,
    )) as { execute: (cmd: Interaction, ...args: string[]) => unknown } | null;
    if (!handler) return;

    await handler.execute(cmd, ...args);
  } else if (cmd.isAutocomplete()) {
    await commandAutoCompletes[cmd.commandName]?.(cmd);
  }
});

console.log("[Process Startup Complete]");
