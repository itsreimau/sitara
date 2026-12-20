import { Scraper, Utilities } from "@itsliaaa/starforge";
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

        const res = await Scraper.pinsearch(input);
        const selected = Utilities.randomValue(res);
        if (!selected?.images?.orig?.url) return await m.reply("Gambar tidak ditemukan.");

        const caption = `${bold("Kueri")}: ${input}`;
        await client.sendInteractive(m.chat, [{
            text: "Ambil Lagi",
            id: `${prefix + command} ${input}`
        }], m, {
            media: selected.images.orig.url,
            text: caption
        }).catch(async () => await client.sendMedia(m.chat, selected.images.orig.url, caption, m));
    }
};