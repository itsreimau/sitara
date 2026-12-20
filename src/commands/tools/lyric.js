import { nexray } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireText } from "../../lib/helpers.js";

export default {
    name: "lyric",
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

        const res = await nexray("/search/lyrics", {
            q: input
        });
        const result = res?.result;
        if (!result?.lyrics?.plain_lyrics) return await m.reply("Lirik tidak ditemukan.");

        await m.reply([
            `${result.lyrics.plain_lyrics}`,
            "",
            `${bold("Judul")}: ${result.title}`,
            `${bold("Artis")}: ${result.artist}`
        ].join("\n"));
    }
};