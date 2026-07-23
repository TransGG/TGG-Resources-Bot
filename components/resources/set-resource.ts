import { MessageFlags, type ModalSubmitInteraction } from "discord.js";
import { insertResource } from "../../lib/db/resources";

export async function execute(cmd: ModalSubmitInteraction) {
  const continent = cmd.fields.getTextInputValue("continent");
  const country = cmd.fields.getTextInputValue("country");
  const data = cmd.fields.getTextInputValue("content");
  const title = cmd.fields.getTextInputValue("title");
  const type = cmd.fields.getStringSelectValues("type");

  await insertResource(country, continent, title, data, type[0] as any);
  await cmd.reply({
    content: `New resource for country **${country}** has been made with title: **${title}**.`,
    flags: MessageFlags.Ephemeral,
  });
}
