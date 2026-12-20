import { andre, nexray } from "../../lib/request.js";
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

        const result = await andre("/api", {
            endpoint: "hdphoto",
            imageUrl: uploadUrl
        });

        await client.sendMedia(m.chat, result, "", m);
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

        const res = await nexray("/tools/v1/hdvideo", {
            url: uploadUrl
        });
        const result = res?.result;
        if (!result) return await m.reply("Video tidak dapat diproses.");

        await client.sendMedia(m.chat, result, "", m);
    }
}];