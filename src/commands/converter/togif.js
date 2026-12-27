import { convertMedia } from "../../lib/helpers.js";

export default {
    name: "togif",
    category: "converter",
    run: async ({
        client,
        m,
        prefix,
        command
    }) => {
        const result = await convertMedia(client, m, "gif", {
            prefix,
            command
        });
        if (!result) return;

        await client.sendMedia(m.chat, result, "", m, {
            gifPlayback: true
        });
    }
};