import { Scraper, Utilities } from "@itsliaaa/starforge";
import { execFile } from "node:child_process";
import { Jimp } from "jimp";
import { parseArgs } from "node:util";
import * as format from "./format.js";

const ffmpegPath = process.env.FFMPEG_PATH || "ffmpeg";
const ffmpegTimeoutMs = Number(process.env.FFMPEG_TIMEOUT) || 120000;
const imageSignatures = [
    [0x89, 0x50, 0x4e, 0x47],
    [0xff, 0xd8, 0xff],
    [0x47, 0x49, 0x46, 0x38],
    [0x52, 0x49, 0x46, 0x46]
];

export function getJidUser(jid) {
    if (!jid) return "";
    return Utilities.parseJidAddress(jid).user;
}

export function extractUrl(text) {
    if (!text || typeof text !== "string") return null;
    const match = text.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/i);
    return match ? match[0] : null;
}

export function parseFlag(text, rules = {}) {
    const raw = (text || "").trim();
    const parsed = parseArgs({
        args: raw ? raw.split(/\s+/) : [],
        options: rules,
        allowPositionals: true,
        strict: false
    });
    return {
        input: parsed.positionals.join(" "),
        ...parsed.values
    };
}

export async function resolveJid(client, jid) {
    if (!jid)
        return {
            phoneNumber: null,
            lid: null
        };
    try {
        return await client.resolveUserJid(jid);
    } catch {
        return {
            phoneNumber: Utilities.isJidPn(jid) ? jid : null,
            lid: Utilities.isJidLid(jid) ? jid : null
        };
    }
}

export async function getTarget(client, m, args = [], priority = ["quoted", "mentioned", "text"]) {
    const strategies = {
        mentioned: () => {
            const mentioned = m.mentionedJid?.[0];
            return mentioned ? {
                id: mentioned,
                source: "mentioned"
            } : null;
        },
        text: () => {
            const num = args[0]?.replace(/[^\d]/g, "");
            return num ? {
                id: `${num}@s.whatsapp.net`,
                source: "text"
            } : null;
        },
        text_group: () => {
            const num = args[0]?.replace(/[^\d]/g, "");
            return num ? {
                id: `${num}@g.us`,
                source: "text_group"
            } : null;
        },
        quoted: () => {
            const qid = m.quoted?.senderLid || m.quoted?.sender;
            return qid ? {
                id: qid,
                source: "quoted"
            } : null;
        }
    };

    for (const type of priority) {
        const result = strategies[type]?.();
        if (!result) continue;

        if (Utilities.isJidPn(result.id)) {
            const resolved = await resolveJid(client, result.id);
            if (resolved?.lid) result.id = resolved.lid;
        }
        return result;
    }

    return {
        id: null,
        source: null
    };
}

export function detectMedia(m, types = [], sources = ["primary", "quoted"]) {
    const mediaTypes = {
        audio: ["audioMessage"],
        document: ["documentMessage", "documentWithCaptionMessage"],
        image: ["imageMessage"],
        sticker: ["stickerMessage"],
        text: ["conversation", "extendedTextMessage"],
        video: ["videoMessage"]
    };

    for (const source of sources) {
        const msgType = source === "primary" ? m.msgType : m.quoted?.msgType;
        if (!msgType) continue;
        for (const type of types) {
            const mapped = mediaTypes[type];
            if (mapped?.includes(msgType)) return type;
        }
    }
    return null;
}

export async function usage(m, {
    prefix = ".",
    command = "",
    actions = ["send"],
    types = ["text"],
    example,
    notes,
    flags
} = {}) {
    const actionLabels = {
        send: "Kirim",
        reply: "Balas"
    };
    const typeLabels = {
        audio: "audio",
        document: "dokumen",
        image: "gambar",
        sticker: "stiker",
        text: "teks",
        video: "video",
        viewOnce: "sekali lihat"
    };

    const joinList = (items) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} atau ${items.at(-1)}` : items[0]);

    const actionText = actions.map(a => actionLabels[a] || a).join("/");
    const typeText = joinList(types.map(t => typeLabels[t] || t));

    const lines = [`${actionText} ${typeText}.`];
    if (example && command) lines.push(`Contoh: ${format.inlineCode(`${prefix + command} ${example}`)}`);
    if (Array.isArray(notes) && notes.length) {
        lines.push("Catatan:");
        for (const note of notes) lines.push(`- ${note}`);
    }
    if (flags && Object.keys(flags).length) {
        lines.push("Flag:");
        for (const [flag, desc] of Object.entries(flags)) lines.push(`- ${format.inlineCode(flag)}: ${desc}`);
    }

    const text = lines.join("\n");
    const mentions = [...(example?.match(/@(\d+)/g) || [])].map(x => `${x.slice(1)}@s.whatsapp.net`);
    await m.reply(text, mentions.length ? {
        mentions
    } : undefined);
    return null;
}

export async function requireText(m, text, example, {
    prefix = ".",
    command = "",
    allowQuoted = true,
    notes,
    flags
} = {}) {
    const value = (text || "").trim() || (allowQuoted ? (m.quoted?.text || "").trim() : "");
    if (value) return value;
    await usage(m, {
        prefix,
        command,
        example,
        notes,
        flags
    });
    return null;
}

export async function requireUrl(m, rawUrl, example, {
    prefix = ".",
    command = "",
    notes,
    flags
} = {}) {
    const candidate = (rawUrl || "").trim() || extractUrl(m.quoted?.text);
    if (!candidate) {
        await usage(m, {
            prefix,
            command,
            example,
            notes,
            flags
        });
        return null;
    }
    if (!Utilities.isURL(candidate)) {
        await m.reply("URL tidak valid.");
        return null;
    }
    return candidate;
}

export async function requireMedia(m, types, {
    prefix = ".",
    command = "",
    sources = ["primary", "quoted"],
    example,
    notes,
    flags
} = {}) {
    const detected = detectMedia(m, types, sources);
    if (detected) return detected;
    await usage(m, {
        prefix,
        command,
        actions: sources.map(s => (s === "primary" ? "send" : "reply")),
        types,
        example,
        notes,
        flags
    });
    return null;
}

export async function downloadMedia(m, sources = ["primary", "quoted"]) {
    for (const source of sources) {
        try {
            if (source === "primary" && m.isMedia) {
                const buf = await m.download();
                if (buf?.length) return Buffer.from(buf);
            }
            if (source === "quoted" && m.quoted?.isMedia) {
                const buf = await m.quoted.download();
                if (buf?.length) return Buffer.from(buf);
            }
        } catch {}
    }
    return null;
}

function runProcess(command, args, {
    input,
    timeout = ffmpegTimeoutMs
} = {}) {
    return new Promise((resolve, reject) => {
        const child = execFile(command, args, {
            encoding: "buffer",
            timeout,
            maxBuffer: 512 * 1024 * 1024,
            windowsHide: true
        }, (error, stdout, stderr) => {
            if (error) {
                const detail = (stderr?.toString() || error.message || "").trim().split("\n").slice(-3).join(" ");
                return reject(new Error(detail || "Proses gagal."));
            }
            resolve(Buffer.from(stdout));
        });

        if (input) {
            child.stdin.on("error", () => {});
            child.stdin.end(input);
        }
    });
}

function isImageBuffer(buffer) {
    if (!buffer?.length) return false;
    return imageSignatures.some(sig => sig.every((byte, i) => buffer[i] === byte));
}

export async function convertBuffer(buffer, target) {
    if (!buffer?.length) throw new Error("Media kosong.");

    const pre = ["-hide_banner", "-loglevel", "error", "-y"];
    const common = [...pre, "-i", "pipe:0"];
    const toOutput = (...args) => runProcess(ffmpegPath, [...common, ...args, "pipe:1"], {
        input: buffer
    });
    const toOutputPre = (beforeInput, ...args) => runProcess(ffmpegPath, [...pre, ...beforeInput, "-i", "pipe:0", ...args, "pipe:1"], {
        input: buffer
    });

    switch (target) {
        case "png":
            return toOutput("-frames:v", "1", "-f", "image2", "-c:v", "png");
        case "jpg":
            return toOutput("-frames:v", "1", "-f", "image2", "-c:v", "mjpeg", "-q:v", "2");
        case "gif":
            return toOutput("-vf", "fps=10,scale=320:-1:flags=lanczos", "-loop", "0", "-f", "gif");
        case "mp3":
            return toOutput("-vn", "-c:a", "libmp3lame", "-q:a", "4", "-f", "mp3");
        case "mp4": {
            const video = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+frag_keyframe+empty_moov+default_base_moof", "-f", "mp4"];
            if (isImageBuffer(buffer)) return toOutputPre(["-loop", "1"], "-t", "3", "-r", "25", ...video, "-an");
            try {
                return await toOutput(...video, "-c:a", "aac");
            } catch {
                return await toOutput(...video, "-an");
            }
        }
        default:
            throw new Error(`Target konversi tidak didukung: ${target}`);
    }
}

export async function uploadMedia(client, m, sources = ["primary", "quoted"]) {
    const buffer = await downloadMedia(m, sources);
    if (!buffer) return null;

    try {
        const url = await Scraper.nekohime(buffer);
        if (typeof url === "string" && /^https?:\/\//.test(url)) return url;
    } catch {}

    if (isImageBuffer(buffer)) {
        try {
            const url = await Scraper.imgbb(buffer);
            if (typeof url === "string" && /^https?:\/\//.test(url)) return url;
        } catch {}
    }

    return null;
}

export async function convertMedia(client, m, target, {
    prefix,
    command,
    sources = ["quoted", "direct"],
    expectedTypes,
} = {}) {
    const convertTargets = {
        png: {
            to: "png",
            type: "sticker"
        },
        jpg: {
            to: "jpg",
            type: "sticker"
        },
        gif: {
            to: "gif",
            type: "sticker"
        },
        mp4: {
            to: "mp4",
            type: "sticker"
        },
        mp3: {
            to: "mp3",
            type: "video"
        }
    };

    const cfg = convertTargets[target];
    if (!cfg) {
        await m.reply(`Target konversi tidak didukung: ${target}`);
        return null;
    }

    const types = expectedTypes ?? (cfg.type === "any" ? ["image", "video", "sticker", "document"] : [cfg.type]);

    const media = await requireMedia(m, types, {
        prefix,
        command,
        sources
    });
    if (!media) return null;

    const buffer = await downloadMedia(m, ["primary", "quoted"]);
    if (!buffer) {
        await m.reply("Gagal mengunduh media.");
        return null;
    }

    try {
        return await convertBuffer(buffer, cfg.to);
    } catch (error) {
        await m.reply(`Konversi gagal: ${error.message}`);
        return null;
    }
}

export function isOwner(jid, ownerJids = [], fromMe = false) {
    if (fromMe) return true;
    if (!jid) return false;
    return ownerJids.some(owner => Utilities.isSameUserJid(owner, jid));
}

export async function syncOwnerLids(client, ownerJids = []) {
    const resolvedSet = new Set(ownerJids.filter(Boolean));
    for (const jid of ownerJids) {
        const pair = await resolveJid(client, jid);
        if (pair?.phoneNumber) resolvedSet.add(pair.phoneNumber);
        if (pair?.lid) resolvedSet.add(pair.lid);
    }
    return [...resolvedSet];
}

export function isGroupParticipantMatch(participant, jid) {
    if (!participant || !jid) return false;
    return [participant.jid, participant.lid, participant.phoneNumber].some(id => id && Utilities.isSameUserJid(id, jid));
}

export function isGroupAdmin(metadata, jid) {
    const p = metadata?.participants?.find(item => isGroupParticipantMatch(item, jid));
    return Boolean(p && (p.isAdmin || p.isSuperAdmin));
}

export function isGroupOwner(metadata, jid) {
    const p = metadata?.participants?.find(item => isGroupParticipantMatch(item, jid));
    return Boolean(p?.isSuperAdmin);
}

export function isBotGroupAdmin(metadata, client) {
    const creds = client.getCredentials?.();
    const candidates = [creds?.meJid, creds?.meLid].filter(Boolean);
    return candidates.some(id => isGroupAdmin(metadata, id));
}

export function getTimeInfo(timeZone = "Asia/Jakarta") {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        hour: "2-digit",
        hour12: false
    });
    const parts = Object.fromEntries(fmt.formatToParts(now).map(p => [p.type, p.value]));
    return {
        yearMonth: `${parts.year}-${parts.month}`,
        hour: Number(parts.hour) % 24
    };
}

export function isNightRestricted(config, isOwnerUser, isPremium) {
    if (!config.unavailableAtNight || isOwnerUser || isPremium) return false;
    const {
        hour
    } = getTimeInfo(config.timeZone);
    return hour >= 0 && hour < 6;
}

export function isModeAllowed(mode, {
    isOwnerUser,
    isPremium,
    isGroup,
    isPrivate
}) {
    if (mode === "premium" && !isOwnerUser && !isPremium) return false;
    if (mode === "group" && isPrivate && !isOwnerUser && !isPremium) return false;
    if (mode === "private" && isGroup && !isOwnerUser && !isPremium) return false;
    if (mode === "self" && !isOwnerUser) return false;
    return true;
}

export function parseDaysDuration(rawArg) {
    if (rawArg === undefined || rawArg === null || rawArg === "")
        return {
            valid: true,
            days: null
        };
    const days = Number(rawArg);
    if (!Number.isFinite(days) || days <= 0)
        return {
            valid: false,
            days: null
        };
    return {
        valid: true,
        days
    };
}

export function formatExpiration(expirationMs, suffix = "tersisa") {
    if (!expirationMs) return "Permanen";
    const remaining = Math.max(0, expirationMs - Date.now());
    return `${format.formatDuration(remaining, ["hari", "jam"])} ${suffix}`;
}

export function getUserStatus(user, isOwnerUser) {
    if (isOwnerUser) return "Owner";
    if (user?.premium) return `Premium (${formatExpiration(user.premiumExp)})`;
    return "Freemium";
}

export function applyTemplate(text, vars = {}) {
    if (!text || typeof text !== "string") return "";
    let result = text;
    for (const [key, value] of Object.entries(vars)) {
        if (value === undefined || value === null) continue;
        result = result.replace(new RegExp(`%${key}%`, "g"), String(value));
    }
    return result;
}

export function applyBotTemplate(template, {
    m,
    prefix,
    command,
    config
}) {
    return applyTemplate(template, {
        tag: `@${getJidUser(m.senderLid || m.sender)}`,
        name: config.botName,
        prefix,
        command,
        footer: config.botName,
        readmore: "\u200E".repeat(4001)
    });
}

export function calculateDelays(totalTargets) {
    if (!totalTargets || totalTargets <= 0)
        return {
            delays: [],
            duration: 0
        };
    const base = totalTargets <= 5 ? 3000 : totalTargets <= 15 ? 6000 : totalTargets <= 30 ? 12000 : 20000;
    const delays = Array.from({
        length: totalTargets
    }, () => Math.floor((base + Math.random() * base) * (0.8 + Math.random() * 0.6)));
    return {
        delays,
        duration: delays.reduce((a, b) => a + b, 0)
    };
}

export async function resizeProfilePicture(buffer) {
    const image = await Jimp.read(buffer);
    image.cover({
        w: 640,
        h: 640
    });
    return await image.getBuffer("image/jpeg", {
        quality: 90
    });
}

export async function replyMedia(client, m, {
    url,
    mediaUrl,
    title,
    document = false,
    audio = true
}) {
    const ext = audio ? "mp3" : "mp4";
    const mimetype = audio ? "audio/mpeg" : "video/mp4";

    if (document)
        return await client.sendMedia(m.chat, mediaUrl, `URL: ${url}`, m, {
            document: true,
            fileName: `${title || (audio ? "audio" : "video")}.${ext}`,
            mimetype
        });

    if (audio)
        return await client.sendMedia(m.chat, mediaUrl, "", m, {
            audio: true,
            mimetype
        });

    return await client.sendMedia(m.chat, mediaUrl, `URL: ${url}`, m, {
        mimetype
    });
}

export async function handleSetText(m, {
    targetObj,
    validKeys,
    prefix,
    command,
    example,
    listText,
    onSave
}) {
    const args = (m.text || "").trim().split(/\s+/).slice(1);
    const key = args[0];
    const rest = args.slice(1).join(" ") || m.quoted?.text || "";

    if (key?.toLowerCase() === "list") return await m.reply(listText);

    if (!key || !rest)
        return await usage(m, {
            prefix,
            command,
            example,
            notes: [
                `Ketik ${format.inlineCode(`${prefix + command} list`)} untuk daftar`,
                `Gunakan ${format.inlineCode("delete")} untuk menghapus`
            ]
        });

    const setKey = key.toLowerCase();
    if (!validKeys.includes(setKey)) return await m.reply(`Teks "${key}" tidak valid.`);

    targetObj.text ||= {};
    if (rest.toLowerCase() === "delete") {
        delete targetObj.text[setKey];
        onSave();
        return await m.reply(`Teks "${setKey}" dihapus.`);
    }

    targetObj.text[setKey] = rest;
    onSave();
    await m.reply(`Teks "${setKey}" disimpan.`);
}

export async function getBroadcastableGroups(client, blacklist = []) {
    const groups = await client.group.queryAllGroups();
    return groups.filter(g => !blacklist.includes(g.jid) && !g.announce && !g.isParentGroup && !g.defaultSubgroup);
}