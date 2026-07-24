import {
  type ChatInputApplicationCommandData,
  type ChatInputCommandInteraction,
} from "discord.js";
import { HelpEmbeds } from "../lib/embed";

export const data: ChatInputApplicationCommandData = {
  name: "help",
  description: "Help command on how to use the resources bot.",
  options: [],
};

export async function execute(cmd: ChatInputCommandInteraction) {
  const embed = HelpEmbeds(cmd.client.user);
  cmd.reply({ embeds: [embed] });
}
