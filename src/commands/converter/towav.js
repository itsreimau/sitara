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
        const result = await convertMedia(client, m, "wav", {
            prefix,
            command
        });
        if (!result) return;

        await client.sendMedia(m.chat, result, "", m, {
            audio: true,
            mimetype: "audio/wav"
        });
    }
};