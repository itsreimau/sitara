import { Utilities } from "@itsliaaa/starforge";
import { luna } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireText } from "../../lib/helpers.js";

export default {
    name: "pinterest",
    aliases: ["pin"],
    category: "tools",
    run: async ({
        client,
        m,
        text,
        prefix,
        command
    }) => {
        const input = await requireText(m, text, "rei ayanami", {
            prefix,
            command,
            allowQuoted: false
        });
        if (!input) return;

        const res = await luna("/api/search/pinterest", {
            query: input
        }).catch(() => null);
        const selected = Utilities.randomValue(res);
        const mediaUrl = selected?.images?.orig?.url || selected?.url || selected?.image || selected?.thumbnail;
        if (!mediaUrl) return await m.reply("Gambar tidak ditemukan.");

        const caption = `${bold("Kueri")}: ${input}`;
        await client.sendInteractive(m.chat, [{
            text: "Ambil Lagi",
            id: `${prefix + command} ${input}`
        }], m, {
            media: mediaUrl,
            text: caption
        }).catch(async () => await client.sendMedia(m.chat, mediaUrl, caption, m));
    }
};