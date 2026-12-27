import { luna } from "../../lib/request.js";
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
            const searchRes = await luna("/api/search/spotify", {
                query: input
            }).catch(() => null);
            const tracks = searchRes?.tracks || [];
            const searchResult = tracks[searchIndex];

            trackUrl = searchResult?.url;
            title = searchResult?.title;
            artist = searchResult?.artist;
        } else {
            const searchRes = await luna("/api/search/youtube", {
                query: input
            }).catch(() => null);
            const videos = searchRes?.video || [];
            const searchResult = videos[searchIndex];

            trackUrl = searchResult?.url;
            title = searchResult?.title;
            artist = searchResult?.authorName;
        }

        if (!trackUrl) return await m.reply("Tidak ditemukan.");

        await m.reply([
            `${bold("Judul")}: ${title}`,
            `${bold("Artis")}: ${artist}`,
            `${bold("URL")}: ${trackUrl}`
        ].join("\n"));

        const endpoint = isSpotify ? "/api/downloader/spotify" : "/api/downloader/ytmp3";
        const dlRes = await luna(endpoint, {
            url: trackUrl
        }).catch(() => null);
        const downloadUrl = isSpotify ? (dlRes?.downloads?.find(d => d.type === "audio")?.url || dlRes?.url) : dlRes?.url;
        if (!downloadUrl) return await m.reply("Audio gagal diunduh.");

        await client.sendMedia(m.chat, downloadUrl, "", m, {
            audio: true,
            mimetype: "audio/mpeg"
        });
    }
};