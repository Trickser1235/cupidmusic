import express from "express";
import cors from "cors";
import { Innertube } from "youtubei.js";

const app = express();
app.use(cors());

let yt;

async function init() {
    yt = await Innertube.create();
    console.log("YouTube backend ready");
}

app.get("/stream", async (req, res) => {
    try {
        const url = req.query.url;
        if (!url) return res.status(400).json({ error: "Missing url" });

        const match =
            url.match(/v=([^&]+)/) ||
            url.match(/youtu\.be\/([^?]+)/);

        if (!match) return res.status(400).json({ error: "Invalid YouTube URL" });

        const videoId = match[1];

        const info = await yt.getInfo(videoId);
        const formats = info?.streaming_data?.adaptive_formats || [];
        const audio = formats.find(f => f.mime_type?.includes("audio"));

        if (!audio?.url) {
            return res.status(500).json({ error: "No audio stream found" });
        }

        return res.json({
            audioUrl: audio.url,
            title: info.basic_info?.title || "Unknown title"
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to get stream" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`cupidmusic backend listening on ${PORT}`);
    init();
});