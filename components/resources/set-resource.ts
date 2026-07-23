import { MessageFlags, type ModalSubmitInteraction } from "discord.js";
import { insertResource } from "../../lib/db/resources";

export async function execute(cmd: ModalSubmitInteraction) {
  const continent = cmd.fields.getTextInputValue("continent");
  const country = cmd.fields.getTextInputValue("country");
  const data = cmd.fields.getTextInputValue("content");
  const title = cmd.fields.getTextInputValue("title");

  await insertResource(country, continent, title, data);
  await cmd.reply({
    content: `New resource for country **${country}** has been made with title: **${title}**.`,
    flags: MessageFlags.Ephemeral,
  });
}
