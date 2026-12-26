# Called by scripts/welcome-voice.mjs: reads the texts, speaks each one with Kokoro, saves small mono MP3 clips and
# voice/manifest.json (length in ms and fingerprint of the text of each clip).
import json, os, subprocess, sys, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro

texts_path, out_dir, model_dir = sys.argv[1], sys.argv[2], sys.argv[3]
VOICES = {'en': ('af_heart', 'en-us'), 'fr': ('ff_siwis', 'fr-fr'), 'es': ('ef_dora', 'es'), 'pt': ('pf_dora', 'pt-br')}
SPEED = 0.92  # a little slower than normal speech: people read along (Martin: "don't make it too fast")
k = Kokoro(os.path.join(model_dir, 'kokoro-v1.0.onnx'), os.path.join(model_dir, 'voices-v1.0.bin'))
texts = json.load(open(texts_path))
manifest = {}
for lang, clips in texts.items():
    voice, code = VOICES[lang]
    os.makedirs(os.path.join(out_dir, lang), exist_ok=True)
    manifest[lang] = {}
    for clip, item in clips.items():
        samples, rate = k.create(item['text'], voice=voice, speed=SPEED, lang=code)
        with tempfile.NamedTemporaryFile(suffix='.wav') as wav:
            sf.write(wav.name, samples, rate)
            mp3 = os.path.join(out_dir, lang, f'{clip}.mp3')
            # Soft fade in/out, loudness evened out, 24 kHz mono at 48 kb/s: about 6 KB a second.
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav.name, '-af', 'loudnorm=I=-18:TP=-2,afade=t=in:d=0.04',
                            '-ac', '1', '-ar', '24000', '-codec:a', 'libmp3lame', '-b:a', '48k', mp3], check=True)
            ms = int(round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3])) * 1000))
        manifest[lang][clip] = {'ms': ms, 'fp': item['fp']}
        print(lang, clip, ms, 'ms')
json.dump(manifest, open(os.path.join(out_dir, 'manifest.json'), 'w'), indent=1, sort_keys=True)
