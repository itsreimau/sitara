import { bold } from "../../lib/format.js";
import { requireMedia, uploadMedia } from "../../lib/helpers.js";

export default {
    name: "upload",
    aliases: ["up", "tourl"],
    category: "tools",
    run: async ({
        client,
        m,
        prefix,
        command
    }) => {
        const media = await requireMedia(m, ["audio", "document", "image", "sticker", "video"], {
            prefix,
            command
        });
        if (!media) return;

        const resultUrl = await uploadMedia(client, m);
        if (!resultUrl) return await m.reply("Gagal mengunggah file.");

        const caption = [`${bold("URL")}: ${resultUrl}`, "File tidak akan kedaluwarsa."];
        await client.sendInteractive(m.chat, [{
            text: "Salin URL",
            copy: resultUrl
        }], m, {
            text: caption[0],
            footer: caption[1]
        }).catch(async () => await m.reply(caption.join("\n")));
    }
};