import { andre } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireMedia, requireText, uploadMedia } from "../../lib/helpers.js";

export default {
    name: "nanobanana",
    aliases: ["nano"],
    category: "ai",
    permissions: {
        premium: true
    },
    run: async ({
        client,
        m,
        text,
        prefix,
        command
    }) => {
        const input = await requireText(m, text, "make it evangelion art style", {
            prefix,
            command,
            allowQuoted: false
        });
        if (!input) return;

        const media = await requireMedia(m, ["image"], {
            prefix,
            command
        });
        if (!media) return;

        const imageUrl = await uploadMedia(client, m);
        if (!imageUrl) return await m.reply("Gagal mengunggah gambar.");

        const result = await andre("/api", {
            endpoint: "editimg",
            prompt: input,
            imageUrl
        });

        await client.sendMedia(m.chat, result, `${bold("Prompt")}: ${input}`, m);
    }
};