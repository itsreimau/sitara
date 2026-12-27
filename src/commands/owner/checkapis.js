import { requestRaw, listApis } from "../../lib/request.js";

export default {
    name: "checkapis",
    aliases: ["cekapi", "checkapi"],
    category: "owner",
    permissions: {
        owner: true
    },
    run: async ({
        m
    }) => {
        const apis = Object.values(listApis());
        const results = await Promise.all(apis.map(async (api) => {
            try {
                const res = await requestRaw(api.openapi, {
                    timeout: 5000
                });
                const ok = res.status >= 200 && res.status < 300;
                return `- ${api.baseURL}: ${ok ? "OK" : "Error"} (${res.status})`;
            } catch (error) {
                return `- ${api.baseURL}: Offline (${error.message || "No response"})`;
            }
        }));

        await m.reply(results.join("\n"));
    }
};