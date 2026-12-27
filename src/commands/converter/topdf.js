import { convertMedia } from "../../lib/helpers.js";

export default {
    name: "topdf",
    category: "converter",
    run: async ({
        client,
        m,
        prefix,
        command
    }) => {
        const result = await convertMedia(client, m, "pdf", {
            prefix,
            command
        });
        if (!result) return;

        await client.sendMedia(m.chat, result, "", m, {
            document: true,
            mimetype: "application/pdf",
            fileName: "result.pdf"
        });
    }
};