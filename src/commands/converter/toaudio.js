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
        const result = await convertMedia(client, m, "mp3", {
            prefix,
            command
        });
        if (!result) return;

        await client.sendMedia(m.chat, result, "", m, {
            audio: true,
            mimetype: "audio/mpeg"
        });
    }
};