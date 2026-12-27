import { Utilities } from "@itsliaaa/starforge";
import { luna, pickItems } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireText } from "../../lib/helpers.js";

export default {
    name: "spotifysearch",
    aliases: ["spotify", "spotifys"],
    category: "search",
    run: async ({
        client,
        m,
        text,
        prefix,
        command
    }) => {
        const input = await requireText(m, text, "one last kiss - hikaru utada", {
            prefix,
            command,
            allowQuoted: false
        });
        if (!input) return;

        if (Utilities.isURL(input))
            return await client.sendInteractive(m.chat, [{
                text: "Download",
                id: `${prefix}spotifydl ${input}`
            }], m, {
                text: "Terdeteksi URL Spotify, klik tombol di bawah untuk mengunduh.",
            }).catch(async () => await m.reply(`Gunakan ${prefix}spotifydl ${input}`));

        const res = await luna("/api/search/spotify", {
            query: input
        }).catch(() => null);
        const tracks = pickItems(res);
        if (!Array.isArray(tracks) || !tracks.length) return await m.reply("Hasil tidak ditemukan.");

        const out = tracks.map(item => [
            `${bold("Judul")}: ${item.title}`,
            `${bold("Artis")}: ${item.artist || item.authorName || "-"}`,
            `${bold("URL")}: ${item.url}`
        ].join("\n")).join("\n\n");
        await m.reply(out);
    }
};