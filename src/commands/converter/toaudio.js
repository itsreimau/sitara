import { convertMedia } from "../../lib/helpers.js";

export default {
    name: "toaudio",
    aliases: ["toaud", "tomp3"],
    category: "converter",
    run: async ({
        client,
        m,
        prefix,
        command
    }) => {
        const resultUrl = await convertMedia(client, m, "mp3", {
            prefix,
            command
        });
        if (!resultUrl) return;

        await client.sendMedia(m.chat, resultUrl, "", m, {
            audio: true,
            mimetype: "audio/mpeg",
        });
    }
};