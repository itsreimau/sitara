import { Scraper } from "@itsliaaa/starforge";
import { nexray, zellrayy } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { parseFlag, requireText } from "../../lib/helpers.js";

export default {
    name: "play",
    category: "downloader",
    run: async ({
        client,
        m,
        text,
        prefix,
        command
    }) => {
        const flag = parseFlag(text, {
            index: {
                type: "string",
                short: "i",
                default: "0"
            },
            source: {
                type: "string",
                short: "s",
                default: "youtube"
            }
        });

        const input = await requireText(m, flag.input, "one last kiss - hikaru utada -i 0 -s spotify", {
            prefix,
            command,
            allowQuoted: false,
            flags: {
                "-i <number>": "Indeks hasil",
                "-s <text>": "Sumber: spotify, youtube (default: youtube)"
            }
        });
        if (!input) return;

        const searchIndex = Math.max(0, Number(flag.index) || 0);
        const isSpotify = String(flag.source || "youtube").toLowerCase() === "spotify";

        let trackUrl, title, artist;

        if (isSpotify) {
            const searchRes = await zellrayy("/search/spotify", {
                q: input
            });
            const searchResult = searchRes?.result?.[searchIndex];

            trackUrl = searchResult?.spotifyUrl;
            title = searchResult?.title;
            artist = searchResult?.artist;
        } else {
            const results = await Scraper.ytsearch(input);
            const searchResult = Array.isArray(results) ? results[searchIndex] : null;

            trackUrl = searchResult?.link;
            title = searchResult?.title;
            artist = searchResult?.channel;
        }

        if (!trackUrl) return await m.reply("Tidak ditemukan.");

        await m.reply([
            `${bold("Judul")}: ${title}`,
            `${bold("Artis")}: ${artist}`,
            `${bold("URL")}: ${trackUrl}`
        ].join("\n"));

        const dlRes = await nexray(isSpotify ? "/downloader/spotify" : "/downloader/ytmp3", {
            url: trackUrl
        });
        const downloadUrl = dlRes?.result?.url;
        if (!downloadUrl) return await m.reply("Audio gagal diunduh.");

        await client.sendMedia(m.chat, downloadUrl, "", m, {
            audio: true,
            mimetype: "audio/mpeg"
        });
    }
};