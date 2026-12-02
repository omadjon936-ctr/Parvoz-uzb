"""
Ixtiyoriy skript: O'zbek tilidagi chiroyli ayol ovozini (uz-UZ-MadinaNeural)
simulyator uchun MP3 fayllar qilib yaratib beradi.

Ishlatish:
  pip install edge-tts
  python uzbek_ovoz_yaratish.py
"""
import asyncio
import os

try:
    import edge_tts
except ImportError:
    print("Avval kutubxonani o'rnating:  pip install edge-tts")
    raise SystemExit(1)

VOICE = "uz-UZ-MadinaNeural"
OUT_DIR = os.path.join("audio", "uz")
os.makedirs(OUT_DIR, exist_ok=True)

LINES = {
    "welcome": "Xush kelibsiz! Siz Uzbekistan Helicopters, Airbus H130 vertolyoti oldidasiz. Samarqand xalqaro aeroporti.",
    "door_open": "Uchuvchi eshigi ochildi.",
    "door_close": "Eshik yopildi va mahkam qulflandi.",
    "enter": "Kabinaga xush kelibsiz. Parvozga tayyorlanish uchun dvigatelni ishga tushiring.",
    "exit": "Vertolyotdan tushdingiz.",
    "engine_start": "Dvigatel ishga tushmoqda. Asosiy parrak yuz foiz quvvatga chiqmoqda.",
    "engine_ready": "Dvigatel tayyor. Ko'tarilishga ruxsat berildi.",
    "engine_stop": "Dvigatel o'chirildi.",
    "liftoff": "Samarqand aeroportidan muvaffaqiyatli ko'tarildik. Xayrli parvoz!",
    "route_set": "Yangi marshrut belgilandi. Xaritadagi yo'nalish bo'ylab uching.",
    "autopilot_on": "Avtopilot yoqildi. Vertolyot belgilangan manzil tomon tekis uchmoqda.",
    "autopilot_off": "Avtopilot o'chirildi. Qo'lda boshqaruv faol.",
    "rain": "Yomg'ir boshlandi. Oyna tozalagichni yoqishingiz mumkin.",
    "wiper": "Oyna tozalagich yoqildi.",
    "arrived": "Belgilangan manzilga yetib keldik. Xavfsiz qo'nishingiz mumkin.",
    "landed": "Qo'nish muvaffaqiyatli amalga oshirildi. Ajoyib parvoz!",
}

async def main():
    for key, text in LINES.items():
        path = os.path.join(OUT_DIR, f"{key}.mp3")
        print(f"Yaratilmoqda: {path}")
        comm = edge_tts.Communicate(text, VOICE, rate="-3%", pitch="+2Hz")
        await comm.save(path)
    print("\nBarcha o'zbekcha ayol ovozi fayllari audio/uz/ papkasiga saqlandi!")

if __name__ == "__main__":
    asyncio.run(main())
