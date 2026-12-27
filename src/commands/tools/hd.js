import { luna } from "../../lib/request.js";
import { requireMedia, uploadMedia } from "../../lib/helpers.js";

export default [{
    name: "hd",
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

        const result = await luna("/api/tools/hdphoto", {
            url: uploadUrl
        }).catch(() => null);
        const mediaUrl = result?.url || result;
        if (!mediaUrl) return await m.reply("Gambar tidak dapat diproses.");

        await client.sendMedia(m.chat, mediaUrl, "", m);
    }
}, {
    name: "hdvideo",
    aliases: ["hdvid"],
    category: "tools",
    permissions: {
        premium: true
    },
    run: async ({
        client,
        m,
        prefix,
        command
    }) => {
        const media = await requireMedia(m, ["video"], {
            prefix,
            command
        });
        if (!media) return;

        const uploadUrl = await uploadMedia(client, m);
        if (!uploadUrl) return await m.reply("Gagal mengunggah video.");

        const result = await luna("/api/tools/hdvideo", {
            url: uploadUrl
        }).catch(() => null);
        const mediaUrl = result?.url || result?.downloadUrl || null;
        if (!mediaUrl) return await m.reply("Video tidak dapat diproses.");

        await client.sendMedia(m.chat, mediaUrl, "", m);
    }
}];