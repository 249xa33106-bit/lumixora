import asyncio
import os
import edge_tts

# Audio scenes definition matching the 90-second cinematic master timeline
VOICEOVER_TRACKS = [
    {
        "id": "scene_01_cold_open",
        "text": "What if your potential had no limits?",
        "voice": "en-US-ChristopherNeural",
        "rate": "-4%",
        "pitch": "-2Hz"
    },
    {
        "id": "scene_02_intro_brand",
        "text": "Introducing Lumixora. One ecosystem. Endless possibilities.",
        "voice": "en-US-ChristopherNeural",
        "rate": "-2%",
        "pitch": "-1Hz"
    },
    {
        "id": "scene_03_placement_commander",
        "text": "Prepare for your career with AI Placement Commander.",
        "voice": "en-US-ChristopherNeural",
        "rate": "+0%",
        "pitch": "+0Hz"
    },
    {
        "id": "scene_04_boloclass",
        "text": "Experience a new dimension of learning with BoloClass.",
        "voice": "en-US-ChristopherNeural",
        "rate": "+0%",
        "pitch": "+0Hz"
    },
    {
        "id": "scene_05_mock_interview",
        "text": "Build interview confidence with AI-powered mock interviews.",
        "voice": "en-US-ChristopherNeural",
        "rate": "+0%",
        "pitch": "+0Hz"
    },
    {
        "id": "scene_06_student_perks",
        "text": "Discover more opportunities with Student Perks.",
        "voice": "en-US-ChristopherNeural",
        "rate": "+1%",
        "pitch": "+0Hz"
    },
    {
        "id": "scene_07_hackathons",
        "text": "Explore challenges, innovation, and competition through Hackathons.",
        "voice": "en-US-ChristopherNeural",
        "rate": "+0%",
        "pitch": "+0Hz"
    },
    {
        "id": "scene_08_montage_tools",
        "text": "And discover an entire world of tools designed to support your journey.",
        "voice": "en-US-ChristopherNeural",
        "rate": "+1%",
        "pitch": "+0Hz"
    },
    {
        "id": "scene_09_outro_finale",
        "text": "One platform. More possibilities. A future waiting to be created. Lumixora. Your potential. Without limits. A Product of Vyomra.",
        "voice": "en-US-ChristopherNeural",
        "rate": "-3%",
        "pitch": "-2Hz"
    }
]

async def generate_voiceovers():
    out_dir = os.path.join(os.path.dirname(__file__), "..", "demo_production", "audio")
    os.makedirs(out_dir, exist_ok=True)
    print(f"Generating voiceover files in: {out_dir}")

    for track in VOICEOVER_TRACKS:
        out_path = os.path.join(out_dir, f"{track['id']}.mp3")
        communicate = edge_tts.Communicate(
            track["text"],
            voice=track["voice"],
            rate=track["rate"],
            pitch=track["pitch"]
        )
        await communicate.save(out_path)
        file_size = os.path.getsize(out_path)
        print(f"Generated {track['id']}.mp3 ({file_size} bytes)")

if __name__ == "__main__":
    asyncio.run(generate_voiceovers())
