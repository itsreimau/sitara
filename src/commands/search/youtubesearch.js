import { Utilities } from "@itsliaaa/starforge";
import { luna, pickItems } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireText } from "../../lib/helpers.js";

export default {
    name: "youtubesearch",
    aliases: ["youtube", "youtubes", "yt", "yts", "ytsearch"],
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
                text: "Download Audio",
                id: `${prefix}youtubeaudio ${input}`
            }, {
                text: "Download Video",
                id: `${prefix}youtubevideo ${input}`
            }], m, {
                text: "Terdeteksi URL YouTube, pilih format unduhan."
            }).catch(async () => await m.reply(`Gunakan ${prefix}youtubeaudio ${input} atau ${prefix}youtubevideo ${input}`));

        const res = await luna("/api/search/youtube", {
            query: input
        }).catch(() => null);
        const videos = pickItems(res);
        if (!Array.isArray(videos) || !videos.length) return await m.reply("Hasil tidak ditemukan.");

        const out = videos.map(item => [
            `${bold("Judul")}: ${item.title}`,
            `${bold("Channel")}: ${item.authorName}`,
            `${bold("URL")}: ${item.url}`
        ].join("\n")).join("\n\n");
        await m.reply(out);
    }
};