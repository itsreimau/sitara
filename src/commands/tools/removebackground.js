import { luna } from "../../lib/request.js";
import { requireMedia, uploadMedia } from "../../lib/helpers.js";

export default {
    name: "removebackground",
    aliases: ["removebg"],
    category: "tools",
    run: async ({
        client,
        m,
        prefix,
        command
    }) => {
        const media = await requireMedia(m, ["image"], {
            prefix,
            command
        });
        if (!media) return;

        const uploadUrl = await uploadMedia(client, m);
        if (!uploadUrl) return await m.reply("Gagal mengunggah gambar.");

        const result = await luna("/api/tools/removebg", {
            url: uploadUrl
        }).catch(() => null);
        if (!result) return await m.reply("Gagal menghapus background.");

        await client.sendMedia(m.chat, result, "", m);
    }
};