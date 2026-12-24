import os
import sys
import json
import shutil
import subprocess
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
SKILL_DIR = ROOT / "faceless-shorts"
AUTOMATION_DIR = ROOT / "automation"
PIPELINE_DIR = AUTOMATION_DIR / "pipeline"
MODEL_DIR = ROOT / "models" / "architectural_retention_loop"

def run_cmd(cmd, cwd=None):
    print(f"Running: {' '.join(cmd) if isinstance(cmd, list) else cmd}")
    res = subprocess.run(cmd, cwd=cwd, shell=isinstance(cmd, str), capture_output=True, text=True)
    if res.returncode != 0:
        print(f"STDOUT: {res.stdout}")
        print(f"STDERR: {res.stderr}")
        raise RuntimeError(f"Command failed with code {res.returncode}")
    return res.stdout

def get_target_slots(now_utc=None):
    if now_utc is None:
        now_utc = datetime.now(timezone.utc)

    slots = []
    # 1 Peak Short/day (Day 0, Day 1, Day 2) so YouTube Shorts Shelf isn't flooded
    for day_offset in [0, 1, 2]:
        target_date = (now_utc + timedelta(days=day_offset)).date()
        is_weekend = target_date.weekday() >= 5
        times = [(19, 30)] if is_weekend else [(23, 0)]

        for i, (hour, minute) in enumerate(times, 1):
            slot_dt = datetime(target_date.year, target_date.month, target_date.day, hour, minute, tzinfo=timezone.utc)
            if slot_dt > now_utc + timedelta(minutes=15):
                slot_id = f"{target_date.strftime('%Y-%m-%d')}_peak{i}"
                slots.append({
                    "id": slot_id,
                    "date": str(target_date),
                    "slot_num": i,
                    "iso": slot_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "dt": slot_dt
                })

    return slots


def load_active_strategy():
    strat_file = PIPELINE_DIR / "strategy_state.json"
    if strat_file.exists():
        try:
            strat = json.loads(strat_file.read_text(encoding="utf-8"))
            method = strat.get("active_method", "WHAT_IF_SURVIVAL_3D")
            profile = strat.get("method_profiles", {}).get(method, {})
            return method, profile
        except Exception:
            pass
    return "WHAT_IF_SURVIVAL_3D", {}

def build_short(topic, output_mp4):
    slot_id = output_mp4.stem
    proj_dir = ROOT / "runs" / f"run_{slot_id}"

    if proj_dir.exists():
        shutil.rmtree(proj_dir)

    # Use the 9-Cut Architectural Retention Loop Model as base
    shutil.copytree(MODEL_DIR, proj_dir, ignore=shutil.ignore_patterns('renders', 'review', '*.mp4', 'automated_thumbnail.jpg'))
    print(f"\n[BUILD] Building '{topic['title']}' using 9-Cut Architectural Model at {proj_dir}")

    # Inject topic's dedicated script and blueprint into script.json
    script_data = topic.get("script")
    if not script_data:
        # Fallback to model's base script if topic didn't specify one
        with open(MODEL_DIR / "script.json", encoding="utf-8") as f:
            script_data = json.load(f)
        script_data["title"] = topic["title"]

    if "blueprint" in topic:
        script_data["blueprint"] = topic["blueprint"]

    # Write fresh script.json
    with open(proj_dir / "script.json", "w", encoding="utf-8") as f:
        json.dump(script_data, f, indent=2)

    # Clean old audio artifacts to guarantee 100% fresh synthesis
    for stale in ["data/voice.wav", "data/narration.wav", "data/lines.json", "data/words.json", "data/words.txt", "data/cues.json", "data/mix.wav"]:
        p = proj_dir / stale
        if p.exists():
            try:
                p.unlink()
            except Exception:
                pass

    py_bin = sys.executable
    voice_py = SKILL_DIR / "scripts" / "voice.py"
    words_py = SKILL_DIR / "scripts" / "words.py"

    # Step 1: Synthesize real AI voice with Kokoro
    print("1. Synthesizing voiceover with Kokoro (am_michael)...")
    run_cmd([py_bin, str(voice_py), "."], cwd=proj_dir)

    # Step 2: Compute word timings with Whisper
    print("2. Computing word-level timing cues with Whisper...")
    run_cmd([py_bin, str(words_py), "."], cwd=proj_dir)

    # Step 3: Extract scene cues & verify timeline
    print("3. Checking timeline and cues...")
    run_cmd(["node", "tools/capture.mjs", "check"], cwd=proj_dir)
    run_cmd(["node", "tools/capture.mjs", "cues"], cwd=proj_dir)

    # Step 4: Mix voice + background music + sound effects
    print("4. Mixing soundtrack (voice + music ducking + sound effects)...")
    run_cmd([py_bin, str(proj_dir / "tools" / "mix.py"), "."], cwd=proj_dir)

    # Step 5: Render video via Headless Chrome with audio merged
    output_mp4.parent.mkdir(parents=True, exist_ok=True)
    print("5. Rendering final MP4 via Chrome and FFmpeg (optimized fast preset)...")
    run_cmd(["node", "tools/capture.mjs", "video", str(output_mp4), "--draft"], cwd=proj_dir)
    print(f"SUCCESS: Rendered architectural short: {output_mp4} ({output_mp4.stat().st_size} bytes)")

def maintain_schedule_buffer(max_to_schedule=1):
    topics_file = PIPELINE_DIR / "topics.json"
    state_file = PIPELINE_DIR / "state.json"

    with open(topics_file) as f:
        topics_data = json.load(f)
    topics = topics_data.get("topics", [])

    state = {
        "next_index": 0,
        "scheduled_slots": {},
        "used_topic_ids": [],
        "used_titles": []
    }
    if state_file.exists():
        try:
            with open(state_file) as f:
                state = json.load(f)
        except Exception:
            pass

    scheduled_slots = state.get("scheduled_slots", {})
    used_topic_ids = set(state.get("used_topic_ids", []))
    used_titles = set(state.get("used_titles", []))

    # Synchronize used topics from all previously recorded slots
    for s_info in scheduled_slots.values():
        if "topic_id" in s_info:
            used_topic_ids.add(s_info["topic_id"])
        if "title" in s_info:
            used_titles.add(s_info["title"].lower().strip())

    state["used_topic_ids"] = list(used_topic_ids)
    state["used_titles"] = list(used_titles)

    target_slots = get_target_slots()
    print(f"\n==========================================")
    print(f"Current Target Slots for 2-Day Buffer:")
    for s in target_slots:
        status = "SCHEDULED" if s["id"] in scheduled_slots else "MISSING"
        print(f"  [{status}] {s['id']} -> {s['iso']}")
    print(f"==========================================\n")

    unfilled_slots = [s for s in target_slots if s["id"] not in scheduled_slots]
    if not unfilled_slots:
        print("2-Day Buffer is 100% full! All videos for today, tomorrow, and day after tomorrow are scheduled.")
        return

    from uploader import upload_to_youtube, upload_to_facebook_reel
    from thumb_generator import generate_thumbnail
    from fresh_topics import get_next_fresh_topic

    active_method, profile = load_active_strategy()
    slots_to_process = unfilled_slots[:max_to_schedule]
    print(f"Scheduling {len(slots_to_process)} slot(s) via [{active_method}] (1/day peak pacing)...")

    for slot in slots_to_process:
        # Guarantee 100% fresh, non-repeated topic matched to active strategy
        topic = get_next_fresh_topic(state, topics, active_method=active_method)
        if profile:
            bp = topic.setdefault("blueprint", {})
            bp.setdefault("bg_color", profile.get("bg_color"))
            bp.setdefault("bg_color2", profile.get("bg_color2"))
            bp.setdefault("accent_color", profile.get("accent_color"))
            sc = topic.setdefault("script", {})
            if profile.get("voice"):
                sc["voice"] = profile["voice"]
            if profile.get("speed"):
                sc["speed"] = profile["speed"]
        
        # Record usage immediately
        used_topic_ids.add(topic["id"])
        used_titles.add(topic["title"].lower().strip())
        state["used_topic_ids"] = list(used_topic_ids)
        state["used_titles"] = list(used_titles)

        print(f"\n--- Scheduling Slot: {slot['id']} ({slot['iso']}) ---")
        print(f"FRESH TOPIC: {topic['title']} (ID: {topic['id']})")

        video_file = ROOT / "renders" / f"{slot['id']}.mp4"
        thumb_file = ROOT / "renders" / f"{slot['id']}_thumb.jpg"
        build_short(topic, video_file)

        # Generate automated high-CTR thumbnail from video content
        print(f"Generating automated thumbnail from video content for {slot['id']}...")
        try:
            generate_thumbnail(video_file, topic, thumb_file, peak_sec=12.0)
        except Exception as e:
            print(f"Notice: Thumbnail generation fallback: {e}")

        # Upload and schedule on YouTube
        yt_id = upload_to_youtube(
            str(video_file),
            topic["title"],
            topic["hook"],
            topic.get("tags", []),
            publish_at_iso=slot["iso"],
            thumbnail_path=str(thumb_file) if thumb_file.exists() else None
        )

        fb_id = upload_to_facebook_reel(
            str(video_file),
            topic["title"],
            topic["hook"]
        )

        scheduled_slots[slot["id"]] = {
            "topic_id": topic["id"],
            "title": topic["title"],
            "style": f"retention-9cut-{active_method.lower()}",
            "method": active_method,
            "publish_at": slot["iso"],
            "youtube_id": yt_id,
            "facebook_id": fb_id,
            "thumbnail": str(thumb_file) if thumb_file.exists() else None,
            "scheduled_at": datetime.now(timezone.utc).isoformat()
        }

        # Save state progressively
        state["scheduled_slots"] = scheduled_slots
        with open(state_file, "w") as f:
            json.dump(state, f, indent=2)

    print("\nBuffer maintenance pass complete. State updated with fresh content.")

if __name__ == "__main__":
    count = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    maintain_schedule_buffer(max_to_schedule=count)
