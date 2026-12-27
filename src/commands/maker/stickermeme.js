import { luna } from "../../lib/request.js";
import { requireMedia, requireText, uploadMedia } from "../../lib/helpers.js";

export default {
    name: "stickermeme",
    aliases: ["smeme", "stikermeme"],
    category: "maker",
    run: async ({
        client,
        m,
        text,
        prefix,
        command,
        config
    }) => {
        const input = await requireText(m, text, "get in the fucking robot|shinji!", {
            prefix,
            command,
            allowQuoted: false
        });
        if (!input) return;

        const media = await requireMedia(m, ["image", "sticker"], {
            prefix,
            command
        });
        if (!media) return;

        let [top, bottom] = input.split("|");
        [top, bottom] = bottom ? [top || " ", bottom] : [" ", top || " "];

        const uploadUrl = await uploadMedia(client, m);
        if (!uploadUrl) return await m.reply("Gagal mengunggah media.");

        const result = await luna("/api/maker/smeme", {
            topText: top,
            bottomText: bottom,
            background: uploadUrl
        }).catch(() => null);
        if (!result) return await m.reply("Gagal membuat stiker.");

        await client.sendSticker(m.chat, result, m, {
            name: config.stickerPack,
            publisher: config.stickerAuthor
        });
    }
};