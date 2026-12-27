import { luna } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireText } from "../../lib/helpers.js";

export default {
    name: "lyrics",
    aliases: ["lirik"],
    category: "tools",
    run: async ({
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

        const result = await luna("/api/search/lyrics", {
            query: input
        }).catch(() => null);
        const lyrics = result?.items?.[0];
        if (!lyrics?.lyrics) return await m.reply("Lirik tidak ditemukan.");

        await m.reply([
            `${lyrics.lyrics}`,
            "",
            `${bold("Judul")}: ${lyrics.title}`,
            `${bold("Artis")}: ${lyrics.artist || lyrics.authorName || "-"}`
        ].join("\n"));
    }
};