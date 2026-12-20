import { Utilities } from "@itsliaaa/starforge";
import { zellrayy } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireText } from "../../lib/helpers.js";

export default {
    name: "tiktoksearch",
    aliases: ["tiktoks", "ttsearch"],
    category: "search",
    run: async ({
        client,
        m,
        text,
        prefix,
        command
    }) => {
        const input = await requireText(m, text, "evangelion", {
            prefix,
            command,
            allowQuoted: false
        });
        if (!input) return;

        const res = await zellrayy("/search/tiktok", {
            q: input
        });
        const selected = Utilities.randomValue(res?.result);
        if (!selected?.play) return await m.reply("Video tidak ditemukan.");

        const caption = `${bold("Kueri")}: ${input}`;
        await client.sendInteractive(m.chat, [{
            text: "Ambil Lagi",
            id: `${prefix + command} ${input}`
        }], m, {
            media: selected.play,
            text: caption
        }).catch(async () => await client.sendMedia(m.chat, selected.play, caption, m));
    }
};