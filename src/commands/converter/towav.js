import { convertMedia } from "../../lib/helpers.js";

export default {
    name: "towav",
    category: "converter",
    run: async ({
        client,
        m,
        prefix,
        command
    }) => {
        const resultUrl = await convertMedia(client, m, "wav", {
            prefix,
            command
        });
        if (!resultUrl) return;

        await client.sendMedia(m.chat, resultUrl, "", m, {
            audio: true,
            mimetype: "audio/wav"
        });
    }
};