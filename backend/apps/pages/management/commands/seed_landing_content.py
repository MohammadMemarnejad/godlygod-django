"""Idempotent seed command for full bilingual CMS parity with reference Next.js data."""

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.pages.models import (
    LandingStoryItem,
    LandingStorySection,
    NavigationLink,
    SiteConfig,
)
from apps.pages.signals import invalidate_landing_cache, invalidate_site_chrome_cache


def _upsert_item(
    section: LandingStorySection,
    item_type: str,
    order: int,
    *,
    metric_fa: str = "",
    metric_en: str = "",
    tag_fa: str = "",
    tag_en: str = "",
    title_fa: str = "",
    title_en: str = "",
    desc_fa: str = "",
    desc_en: str = "",
    cta_fa: str = "",
    cta_en: str = "",
    cta_href: str = "",
    extra_data: dict | None = None,
) -> None:
    LandingStoryItem.objects.update_or_create(
        section=section,
        item_type=item_type,
        order=order,
        defaults={
            "metric_value_fa": metric_fa,
            "metric_value_en": metric_en,
            "tag_fa": tag_fa,
            "tag_en": tag_en,
            "title_fa": title_fa,
            "title_en": title_en,
            "description_fa": desc_fa,
            "description_en": desc_en,
            "cta_label_fa": cta_fa,
            "cta_label_en": cta_en,
            "cta_href": cta_href,
            "extra_data": extra_data or {},
            "is_published": True,
        },
    )


class Command(BaseCommand):
    help = "Seed full bilingual FA/EN CMS content (content.js, roadData.js, wisdomData.js, pins)."

    @transaction.atomic
    def handle(self, *args, **options) -> None:
        SiteConfig.objects.update_or_create(
            key="default",
            defaults={
                "brand_name_fa": "خدایی که خدایی میکند",
                "brand_name_en": "Project MADAR",
                "brand_subtitle_fa": "جهان شبیه‌سازی‌شده خرد و حقیقت",
                "brand_subtitle_en": "Simulated World of Truth & Wisdom",
                "header_cta_label_fa": "دریافت دعوت‌نامه و همکاری",
                "header_cta_label_en": "Get Early Invitation",
                "header_cta_url": "/collaborate/",
                "footer_description_fa": (
                    "پلتفرمی تعاملی برای بازتعریف پیوند انسان با خرد، حقیقت و آرامش؛ "
                    "عاری از تعصبات مذهبی و قضاوت‌های روزمره، با تجسم فضایی-جغرافیایی "
                    "روی کره زمین و شریان‌های سه‌بعدی تمدن."
                ),
                "footer_description_en": (
                    "An interactive sanctuary reconnecting humanity with wisdom, truth, and "
                    "serenity; free of dogmatic prejudice and grounded on the global landscape "
                    "and 3D civilizational highways."
                ),
                "footer_copyright_fa": (
                    "خدایی که خدایی میکند (جهان شبیه‌سازی‌شده خرد و حقیقت) — تمامی حقوق محفوظ است."
                ),
                "footer_copyright_en": (
                    "Project Madar (The Simulated World of Truth & Wisdom). All rights reserved."
                ),
                "footer_mission_fa": (
                    "طراحی‌شده با عشق و احترام برای ارتقای آرامش روان، خرد و همدلی میان "
                    "تمام انسان‌ها."
                ),
                "footer_mission_en": (
                    "Crafted with reverence to nurture peace of mind, human wisdom, and "
                    "universal compassion across all cultures."
                ),
                "footer_col_explore_title_fa": "بخش‌های مدار",
                "footer_col_explore_title_en": "Explore Madar",
                "footer_col_experiences_title_fa": "امکانات کاربر",
                "footer_col_experiences_title_en": "User Experiences",
            },
        )

        links_data = [
            (NavigationLink.Location.HEADER, 1, "فلسفه و آرامش", "Philosophy", "#philosophy"),
            (
                NavigationLink.Location.HEADER,
                2,
                "سفر ۳بعدی تمدن‌ها",
                "3D Civilizations",
                "#road-journey",
            ),
            (NavigationLink.Location.HEADER, 3, "لایه‌های اطلس", "Atlas Layers", "#layers"),
            (NavigationLink.Location.HEADER, 4, "کاوشگر حکمت", "Wisdom Explorer", "#wisdom"),
            (NavigationLink.Location.HEADER, 5, "تجربه‌های مدار", "Experiences", "#experiences"),
            (NavigationLink.Location.HEADER, 6, "پلاک‌های یادبود", "Memory Plaques", "#community"),
            (
                NavigationLink.Location.FOOTER_EXPLORE,
                1,
                "فلسفه و آرامش",
                "Philosophy",
                "#philosophy",
            ),
            (
                NavigationLink.Location.FOOTER_EXPLORE,
                2,
                "سفر ۳بعدی تمدن‌ها",
                "3D Civilizations",
                "#road-journey",
            ),
            (
                NavigationLink.Location.FOOTER_EXPLORE,
                3,
                "لایه‌های اطلس",
                "Atlas Layers",
                "#layers",
            ),
            (
                NavigationLink.Location.FOOTER_EXPLORE,
                4,
                "کاوشگر حکمت",
                "Wisdom Explorer",
                "#wisdom",
            ),
            (
                NavigationLink.Location.FOOTER_EXPLORE,
                5,
                "تجربه‌های مدار",
                "Experiences",
                "#experiences",
            ),
            (
                NavigationLink.Location.FOOTER_EXPLORE,
                6,
                "ثبت پلاک یادبود",
                "Memory Plaques",
                "#community",
            ),
            (
                NavigationLink.Location.FOOTER_EXPERIENCES,
                1,
                "مسیر ۳بعدی جاده حکمت",
                "3D Road Journey",
                "#road-journey",
            ),
            (
                NavigationLink.Location.FOOTER_EXPERIENCES,
                2,
                "تورهای ۳بعدی تاریخی",
                "3D Historical Wonder Tours",
                "#experiences",
            ),
            (
                NavigationLink.Location.FOOTER_EXPERIENCES,
                3,
                "ثبت پلاک خانه خاطرات",
                "Reserve Memorial Plaque",
                "#community",
            ),
            (
                NavigationLink.Location.FOOTER_EXPERIENCES,
                4,
                "همدم خرد و آرامش روان",
                "Wisdom Companion",
                "#wisdom",
            ),
            (
                NavigationLink.Location.FOOTER_EXPERIENCES,
                5,
                "اطلس ۵ لایه زمین",
                "5-Layer Earth Atlas",
                "#layers",
            ),
        ]
        for location, order, label_fa, label_en, href in links_data:
            NavigationLink.objects.update_or_create(
                location=location,
                order=order,
                defaults={
                    "label_fa": label_fa,
                    "label_en": label_en,
                    "href": href,
                    "is_published": True,
                },
            )

        # 1. Hero section (+ actions, stats, 7 globe pins)
        hero, _ = LandingStorySection.objects.update_or_create(
            section_key="hero",
            defaults={
                "order": 1,
                "badge_fa": "«ببین چه می‌گوید، نبین چه کسی می‌گوید»",
                "badge_en": '"Look at what is being said, not who is saying it"',
                "title_fa": "سفر در تاریخ، خرد و کالبد تمدن‌ها",
                "title_en": "A Traverse Across Human Architecture & Wisdom",
                "subtitle_fa": "پروژه مدار؛ بازتعریف پیوند انسان با نیکی",
                "subtitle_en": "Project Madar: Reconnecting Humanity with Goodness",
                "body_fa": (
                    "مسیر راهنما از بیگ‌بنگ آغاز می‌شود، به زمین می‌رسد، روی جهان زوم می‌کند "
                    "و سپس از میان مانیومنت‌ها — نیویورک، لندن و پاسارگاد — می‌گذرد."
                ),
                "body_en": (
                    "The roadguide starts at the Big Bang, arrives at Earth, zooms to the "
                    "surface, and only then reaches the monuments — New York, London, and "
                    "Pasargadae."
                ),
                "is_published": True,
            },
        )
        for order, label_fa, label_en, href in [
            (1, "آغاز از بیگ‌بنگ", "Begin at the Big Bang", "#road-journey"),
            (2, "ورود به کاوشگر لایه‌ها", "Explore Atlas Layers", "#layers"),
            (3, "دریافت دعوت‌نامه و همکاری", "Request Invitation & Collaborate", "/collaborate/"),
        ]:
            _upsert_item(
                hero,
                LandingStoryItem.ItemType.ACTION,
                order,
                title_fa=label_fa,
                title_en=label_en,
                cta_fa=label_fa,
                cta_en=label_en,
                cta_href=href,
            )

        for order, val_fa, val_en, lbl_fa, lbl_en in [
            (
                1,
                "۳ تمدن",
                "3 Epochs",
                "نیویورک • لندن • پاسارگاد",
                "New York • London • Pasargadae",
            ),
            (2, "+۱,۰۰۰", "+1,000", "کلام ماندگار و چهره تاریخی", "Historical Luminaries & Quotes"),
            (3, "۵ لایه", "5 Layers", "کاوش تعاملی در اطلس زمین", "Interactive Geospatial Scales"),
            (
                4,
                "۱۰۰٪",
                "100%",
                "بی‌طرفی عقیدتی و پذیرش کامل",
                "Radical Neutrality & Inclusivity",
            ),
        ]:
            _upsert_item(
                hero,
                LandingStoryItem.ItemType.STAT,
                order,
                metric_fa=val_fa,
                metric_en=val_en,
                title_fa=lbl_fa,
                title_en=lbl_en,
            )

        pins = [
            (
                1,
                "pasargadae",
                30.1983,
                53.1786,
                "#38bdf8",
                "ایران — پاسارگاد (کوروش بزرگ)",
                "Iran — Pasargadae (Cyrus the Great)",
                "عدالت و احترام متقابل",
                "Justice & Mutual Dignity",
                "«فرمان دادم تمام مردم در باور و منش خود آزاد باشند و بی‌آزار زندگی کنند.»",
                '"I ordered that all people shall live peacefully in their conscience."',
            ),
            (
                2,
                "konya",
                37.8746,
                32.4932,
                "#a855f7",
                "ترکیه — قونیه (مولانا جلال‌الدین)",
                "Turkey — Konya (Rumi)",
                "صلح و روشنایی درون",
                "Inner Peace & Light",
                "«تو مگو همه به جنگند و ز صلح من چه آید؟ تو یکی نه‌ای، هزاری! تو چراغ خود برافروز.»",
                '"You are not a single one, you are a thousand! Kindle your own light."',
            ),
            (
                3,
                "paris",
                48.8530,
                2.3499,
                "#f59e0b",
                "فرانسه — پاریس (کلیسای نوتردام)",
                "France — Paris (Notre-Dame)",
                "شاهکار معماری و معنا",
                "Sacred Architecture",
                "«تجلی جاودانه هنر، معماری و خرد معنوی تمدن‌ها بر پهنه تاریخ.»",
                '"Eternal convergence of sacred architecture and human spirit."',
            ),
            (
                4,
                "rome",
                41.9028,
                12.4964,
                "#10b981",
                "ایتالیا — رم (مارکوس اورلیوس)",
                "Italy — Rome (Marcus Aurelius)",
                "تسلط بر ذهن و آرامش",
                "Mental Sovereignty",
                (
                    "«تو بر ذهن خود تسلط داری، نه بر وقایع بیرونی. "
                    "این حقیقت را دریاب تا آرامش را بیابی.»"
                ),
                '"You have power over your mind - not outside events."',
            ),
            (
                5,
                "delhi",
                28.6139,
                77.2090,
                "#06b6d4",
                "هند — دهلی نو (مهاتما گاندی)",
                "India — New Delhi (Mahatma Gandhi)",
                "راستی و عدم خشونت",
                "Truth & Non-Violence",
                (
                    "«حقیقت در دل هر انسانی نهفته است؛ هر زمان هیاهوی ذهن آرام گیرد، "
                    "صدای آن شنیده می‌شود.»"
                ),
                '"Truth resides in every human heart when the noise settles."',
            ),
            (
                6,
                "kolkata",
                22.5726,
                88.3639,
                "#ec4899",
                "هند — کلکته (مادر ترزا)",
                "India — Kolkata (Mother Teresa)",
                "خدمت و محبت بی‌قیدوشرط",
                "Boundless Love",
                (
                    "«ما نمی‌توانیم کارهای بزرگ انجام دهیم؛ تنها کارهای کوچک را با عشقی "
                    "بی‌کران انجام می‌دهیم.»"
                ),
                '"We can do small things with great love."',
            ),
            (
                7,
                "johannesburg",
                -26.2041,
                28.0473,
                "#34d399",
                "آفریقای جنوبی — ژوهانسبورگ (ماندلا)",
                "South Africa — Johannesburg (Mandela)",
                "بخشش و آزادی باطن",
                "Liberating Forgiveness",
                "«کینه مانند نوشیدن زهر است؛ بخشیدن، پیش از هر چیز روح خود انسان را آزاد می‌سازد.»",
                '"Forgiveness liberates your own soul first."',
            ),
        ]
        for (
            order,
            pin_id,
            lat,
            lon,
            color,
            name_fa,
            name_en,
            theme_fa,
            theme_en,
            q_fa,
            q_en,
        ) in pins:
            _upsert_item(
                hero,
                LandingStoryItem.ItemType.PIN,
                order,
                title_fa=name_fa,
                title_en=name_en,
                tag_fa=theme_fa,
                tag_en=theme_en,
                desc_fa=q_fa,
                desc_en=q_en,
                extra_data={"pin_id": pin_id, "lat": lat, "lon": lon, "color": color},
            )

        # 2. Philosophy section (+ 4 cards)
        phil, _ = LandingStorySection.objects.update_or_create(
            section_key="philosophy",
            defaults={
                "order": 2,
                "badge_fa": "فلسفه و ارزش‌های آرامش‌بخش",
                "badge_en": "Core Ideology & Mental Peace",
                "title_fa": "<خدایی که با ماست و مأمنی برای آرزو هاست>",
                "title_en": 'The "God of Goodness" & A Sanctuary for Your Mind',
                "subtitle_fa": (
                    "ایده‌ای که ریشه در سال ۱۳۸۹ دارد؛ برای خلق فضایی رهایی‌بخش از هیاهوی "
                    "مسموم رسانه‌ها، تقویت خودآگاهی و پیوند با خرد مشترک سراسر تاریخ بشر."
                ),
                "subtitle_en": (
                    "Conceived in 2010 to liberate human consciousness from toxic digital "
                    "feeds, elevate mental well-being, and celebrate universal human wisdom."
                ),
                "body_fa": "",
                "body_en": "",
                "is_published": True,
            },
        )
        for order, tag_fa, tag_en, t_fa, t_en, d_fa, d_en in [
            (
                1,
                "جامعیت انسانی",
                "Universal Belonging",
                "خدایی که خدایی میکند؛ خرد مشترک بشری",
                "God of Goodness: Universal Wisdom",
                (
                    "حقیقتی که متعلق به همه انسان‌هاست و به هیچ مذهب، نژاد یا مرزی محدود نمی‌شود؛ "
                    "گردآوری کلام اثرگذار حاکمان عادل، فلاسفه، صالحین و نیکوکاران بزرگ جهان."
                ),
                (
                    "A transcendent truth belonging to all people, unconfined by sect, race, "
                    "or geography. Curating timeless wisdom from just rulers and philosophers."
                ),
            ),
            (
                2,
                "پذیرش و احترام",
                "Total Inclusivity",
                "بی‌طرفی رادیکال و پذیرش همگان",
                "Radical Neutrality & Equal Dignity",
                (
                    "ارائه آموزه‌های ناب اخلاقی بدون هیچ‌گونه برچسب‌گذاری یا تحمیل عقیده؛ جایی که "
                    "هم خداباوران و هم بیخدایان احساس احترام، آرامش باطنی و امنیت روانی دارند."
                ),
                (
                    "Presenting human virtues free of dogma or judgment, ensuring devout believers "
                    "and freethinkers alike feel deeply welcomed and honored."
                ),
            ),
            (
                3,
                "سلامت ذهن",
                "Mental Sanctuary",
                "رهایی از برده‌داری نوین فکری",
                "Freedom from Cognitive Manipulation",
                (
                    "ایستادگی در برابر الگوریتم‌های اعتیادآور و مسموم شبکه‌های اجتماعی امروزی. "
                    "در مدار هیچ خبری از تحریک خشم نیست؛ فقط رشد فردی، آرامش روان و زیبایی."
                ),
                (
                    "A fortress against the outrage algorithms of social media. In Madar, there "
                    "is no anger-farming; only self-reflection, mindfulness, and inner peace."
                ),
            ),
            (
                4,
                "پیوند جغرافیا و معنا",
                "Geospatial Meaning",
                "حکمت متصل به زمین (Spatial Wisdom)",
                "Spatial Wisdom on Earth",
                (
                    "پیوند زدن مفاهیم عمیق انسانی به نقطه دقیق وقوع آن‌ها در کره زمین؛ از "
                    "کلیسای نوتردام پاریس تا تخت‌جمشید و معابد باستانی شرق."
                ),
                (
                    "Anchoring profound insights to their exact coordinates on the globe — from "
                    "Notre-Dame and Persepolis to ancient Eastern temples."
                ),
            ),
        ]:
            _upsert_item(
                phil,
                LandingStoryItem.ItemType.CARD,
                order,
                tag_fa=tag_fa,
                tag_en=tag_en,
                title_fa=t_fa,
                title_en=t_en,
                desc_fa=d_fa,
                desc_en=d_en,
            )

        # 3. Road Journey section (+ 3 cosmic chapters + 5 monument milestones)
        road, _ = LandingStorySection.objects.update_or_create(
            section_key="road-journey",
            defaults={
                "order": 3,
                "badge_fa": "ROADGUIDE • از بیگ‌بنگ تا مانیومنت",
                "badge_en": "ROADGUIDE • BIG BANG TO MONUMENTS",
                "title_fa": "از آغاز آفرینش تا بناهای تمدن",
                "title_en": "From the First Light to the Monuments",
                "subtitle_fa": (
                    "اسکرول کنید: نخست بیگ‌بنگ، سپس رسیدن به زمین، زوم به سطح جهان، و بعد گذر از "
                    "مانیومنت‌های نیویورک، لندن و پاسارگاد."
                ),
                "subtitle_en": (
                    "Scroll from the Big Bang to the arrival of Earth, zoom down to the surface, "
                    "then travel the monuments of New York, London, and Pasargadae."
                ),
                "body_fa": "اسکرول کنید — از بیگ‌بنگ تا مانیومنت‌ها",
                "body_en": "SCROLL — BIG BANG TO THE MONUMENTS",
                "is_published": True,
            },
        )
        for order, code, anchor, color, b_fa, b_en, t_fa, t_en, d_fa, d_en in [
            (
                1,
                "RG-00",
                "cosmic-bang",
                "#8a6a3b",
                "آغاز • بیگ‌بنگ",
                "ORIGIN • THE BIG BANG",
                "بیگ‌بنگ؛ نخستین نور",
                "The Big Bang, the First Light",
                (
                    "مسیر راهنما از آغاز آفرینش باز می‌شود. یک نقطهٔ نور منبسط می‌شود و فضا، "
                    "زمان و ماده از همان‌جا زاده می‌شوند."
                ),
                (
                    "The roadguide opens at the beginning of creation. A point of light expands, "
                    "and space, time, and matter are born from it."
                ),
            ),
            (
                2,
                "RG-01",
                "cosmic-world",
                "#0f2b48",
                "جهان • رسیدن به زمین",
                "THE WORLD • ARRIVING AT EARTH",
                "رسیدن به دنیا",
                "Arrival at the World",
                (
                    "از دل آن انبساط، زمین پدیدار می‌شود؛ خانه‌ای که روایت انسان، از هبوط تا "
                    "شکل‌گیری تمدن، بر آن ادامه پیدا می‌کند."
                ),
                (
                    "Out of that expansion, Earth appears — the home on which the human story "
                    "continues to the rise of civilization."
                ),
            ),
            (
                3,
                "RG-02",
                "cosmic-zoom",
                "#15325b",
                "زوم • فرود به سطح",
                "ZOOM • DESCENT TO THE SURFACE",
                "زوم به سطح زمین",
                "Zoom to the Surface",
                (
                    "نگاه از مدار به فلات ایران نزدیک می‌شود. سطح جهان باز می‌شود و جادهٔ "
                    "مانیومنت‌ها از دوران معاصر تا آرامگاه کوروش در پاسارگاد آغاز می‌گردد."
                ),
                (
                    "The view leaves orbit and closes in on the Iranian plateau. The monument "
                    "road begins from the modern skyline back to Cyrus at Pasargadae."
                ),
            ),
        ]:
            _upsert_item(
                road,
                LandingStoryItem.ItemType.COSMIC,
                order,
                metric_fa=code,
                metric_en=code,
                tag_fa=b_fa,
                tag_en=b_en,
                title_fa=t_fa,
                title_en=t_en,
                desc_fa=d_fa,
                desc_en=d_en,
                extra_data={"anchor": anchor, "accent_color": color},
            )

        for order, code, side, color, b_fa, b_en, t_fa, t_en, d_fa, d_en in [
            (
                1,
                "NY-01",
                "end",
                "#0f2b48",
                "نیویورک • مگاسیتی فولاد و سنگ",
                "NEW YORK • METROPOLIS OF STEEL & STONE",
                "امپایر استیت و افق آسمان‌خراش‌های منهتن",
                "Empire State Building & The Manhattan Horizon",
                (
                    "ورود به نخستین قلمرو معماری؛ در میان برج‌های آرت‌دکو و شریان‌های مدرن "
                    "قدم بگذارید."
                ),
                (
                    "Entering the first architectural realm; journeying through Art Deco towers "
                    "and modern canyons of steel."
                ),
            ),
            (
                2,
                "NY-02",
                "start",
                "#15325b",
                "نیویورک • کرایسلر و مشعل آزادی",
                "NEW YORK • CHRYSLER & THE BEACON",
                "تاج کرایسلر، مشعل آزادی و ترنزیشن اطلس",
                "Chrysler Sunburst Crown & The Beacon of Liberty",
                (
                    "عبور از کنار مجسمه آزادی و تاج تراش‌خورده برج کرایسلر به سوی شرق و تمدن "
                    "کهن اروپا."
                ),
                (
                    "Gliding past the Statue of Liberty and the sunburst crown of the Chrysler "
                    "Building toward historic Europe."
                ),
            ),
            (
                3,
                "LDN-01",
                "end",
                "#1e3a8a",
                "لندن • شکوه گوتیک پورتلند",
                "LONDON • GOTHIC PORTLAND MAJESTY",
                "برج الیزابت (بیگ‌بن) و کاخ وست‌مینستر",
                "Big Ben (Elizabeth Tower) & Palace of Westminster",
                (
                    "فرود به پایتخت تاریخی مه و سنگ؛ چهار صفحه عاجی درخشان و طاق‌های گوتیک "
                    "کاخ پارلمان."
                ),
                (
                    "Arriving at the historic city of stone and mist with Big Ben's four "
                    "illuminated ivory clock dials."
                ),
            ),
            (
                4,
                "LDN-02",
                "start",
                "#172554",
                "لندن • شریان رودخانه تمز",
                "LONDON • THAMES RIVERWAY & TOWER BRIDGE",
                "تاور بریج و پیوند به جاده ابریشم",
                "Tower Bridge & The Corridor to the Ancient East",
                (
                    "گذر از میان برج‌های دوقلوی تاور بریج بر فراز تمز به سوی دشت‌های باستانی "
                    "شرق کهن."
                ),
                (
                    "Traversing the twin Gothic towers of Tower Bridge as the road transitions "
                    "toward ancient Eastern horizons."
                ),
            ),
            (
                5,
                "PSG-01",
                "center",
                "#0a1d37",
                "مقصد نهایی • میراث جهانی پاسارگاد",
                "DESTINATION • PASARGADAE WORLD HERITAGE",
                "آرامگاه کوروش بزرگ؛ پیام جاودانه صلح و دادگری",
                "Tomb of Cyrus the Great & The Colonnade of Peace",
                (
                    "آرامگاه ۶ طبقه سنگ آهک سفید کوروش بزرگ در دشت پاسارگاد؛ نماد نخستین "
                    "منشور حقوق بشر و صلح جاودانه."
                ),
                (
                    "The six-tiered white limestone Tomb of Cyrus the Great at Pasargadae — "
                    "a monument of universal peace and dignity."
                ),
            ),
        ]:
            _upsert_item(
                road,
                LandingStoryItem.ItemType.MILESTONE,
                order,
                metric_fa=code,
                metric_en=code,
                tag_fa=b_fa,
                tag_en=b_en,
                title_fa=t_fa,
                title_en=t_en,
                desc_fa=d_fa,
                desc_en=d_en,
                extra_data={
                    "anchor": f"road-milestone-{order}",
                    "side": side,
                    "accent_color": color,
                },
            )

        # 4. Spatial Layers (L1-L5)
        layers, _ = LandingStorySection.objects.update_or_create(
            section_key="layers",
            defaults={
                "order": 4,
                "badge_fa": "اطلس تعاملی زمین",
                "badge_en": "Interactive Digital Atlas",
                "title_fa": "سفری در ۵ لایه شگفت‌انگیز جهان (L1 تا L5)",
                "title_en": "A Journey Through 5 Captivating Scales (L1 to L5)",
                "subtitle_fa": (
                    "جهان واقعی را با مقیاس‌های دقیق بر بستر وب مرور کنید؛ از نگاهی تمدنی به کل "
                    "زمین تا ثبت پلاک یادبود خانه کودکی‌تان."
                ),
                "subtitle_en": (
                    "Experience Earth in rich vector precision; from civilizational vistas down "
                    "to immortalizing your childhood family home plaque."
                ),
                "body_fa": "",
                "body_en": "",
                "is_published": True,
            },
        )
        for order, code, scale, b_fa, b_en, t_fa, t_en, d_fa, d_en, f_fa, f_en in [
            (
                1,
                "L1",
                "1:1,000,000",
                "مقیاس کلان تمدنی",
                "Civilizational Macro Scale",
                "داده‌های کشوری؛ نگاه کلان به تمدن‌ها",
                "National Scale: The Civilizational Panorama",
                "مشاهده میراث مشترک بشری بر فراز مرزها؛ کشف مفاخر بزرگ تاریخ و پرچم‌های صلح.",
                "Observe shared human heritage beyond borders and enduring human achievements.",
                [
                    "کشف هویت تاریخی و مفاخر ثبت‌شده جهانی",
                    "مرور دستاوردهای تمدنی بدون مرزبندی‌های تعصب‌آمیز",
                    "تماشای نمای یکپارچه از خرد مشترک انسان‌ها",
                ],
                [
                    "Discover universal heritage and recognized luminaries",
                    "Browse civilizational achievements free of prejudice",
                    "A holistic, unifying view of shared human wisdom",
                ],
            ),
            (
                2,
                "L2",
                "1:500,000",
                "تنوع زبان و زیست‌بوم",
                "Linguistic & Ecological Diversity",
                "داده‌های منطقه‌ای و اقلیمی؛ تنوع خرده‌فرهنگ‌ها",
                "Regional & Climatic Scale: Cultural Diversity",
                "پرواز بر فراز رشته‌کوه‌ها، دشت‌ها و شنیدن نغمه‌ها، لهجه‌ها و فولکلور غنی اقلیم‌ها.",
                "Soar over mountains and valleys to experience folklore and regional dialects.",
                [
                    "اطلس شنیداری و تصویری گویش‌ها و لهجه‌های کهن",
                    "آشنایی با آداب و رسوم اصیل زیست‌بوم‌های محلی",
                    "کاوش در جغرافیای طبیعی و تنوع بومی",
                ],
                [
                    "Audio-visual atlas of ancient regional dialects",
                    "Authentic customs and traditions of local communities",
                    "Exploration of natural landscapes and regional folklore",
                ],
            ),
            (
                3,
                "L3",
                "1:100,000",
                "شریان‌های پیوند فرهنگ‌ها",
                "Arteries of Cultural Exchange",
                "شریان‌های تاریخی؛ جاده ابریشم و کاروانسراها",
                "Historic Arteries: Silk Roads & Caravanserais",
                "قدم زدن در مسیرهای کاروان‌ها و کاروانسراهای باستانی و تابلوهای حکمت جاده‌ای.",
                "Walk ancient Silk Road routes, caravanserais, and wisdom installations.",
                [
                    "مسیرهای پیاده‌روی مجازی در دل جاده ابریشم",
                    "کشف داستان‌ها و ماجراهای کاروانسراهای کهن",
                    "مشاهده تابلوهای تصویری تأمل‌برانگیز",
                ],
                [
                    "Virtual walking journeys along the ancient Silk Road",
                    "Stories and legends of historic caravanserais",
                    "Thought-provoking contemplative art along the way",
                ],
            ),
            (
                4,
                "L4",
                "1:50,000",
                "شاهکارهای معماری و مدنیت",
                "Architectural & Cultural Wonders",
                "شهرها و شاهکارها؛ از نوتردام تا شرق کهن",
                "Cities & Landmarks: From Notre-Dame to Ancient East",
                "گشت‌وگذار سه‌بعدی در خیابان‌ها، میادین خاطره‌انگیز و ابنیه تاریخی جهان.",
                "3D strolls through city plazas and wonders like Notre-Dame and Persepolis.",
                [
                    "تورهای سه‌بعدی تعاملی با روایتگری صوتی",
                    "حضور در میادین مرکزی و آثار مفهومی",
                    "کشف داستان‌های ناگفته بناهای تاریخی جهان",
                ],
                [
                    "Interactive 3D tours narrated by storytellers",
                    "Walk through plazas with art installations",
                    "Uncover untold stories behind iconic monuments",
                ],
            ),
            (
                5,
                "L5",
                "1:5,000",
                "پلاک اختصاصی و یادبود خانوادگی",
                "Personal Memorials & Family Plaques",
                "پلاک‌های محلی؛ ماندگار کردن خانه خاطرات شما",
                "Hyper-Local Plaques: Immortality for Your Memories",
                "نشانه‌گذاری خانه پدری، محل تولد یا یادبود عزیزان با یک پلاک دیجیتال ماندگار.",
                "Tag your childhood home or dedicate a permanent digital plaque to a loved one.",
                [
                    "ثبت پلاک یادبود به همراه دل‌نوشته و عکس",
                    "نشانی دائمی و قابل اشتراک‌گذاری",
                    "جاودان‌سازی مهر و یاد در نقشه جهان",
                ],
                [
                    "Register plaques with memories and photos",
                    "Permanent, shareable digital address",
                    "Immortally anchoring memories on the globe",
                ],
            ),
        ]:
            _upsert_item(
                layers,
                LandingStoryItem.ItemType.LAYER,
                order,
                metric_fa=code,
                metric_en=code,
                tag_fa=b_fa,
                tag_en=b_en,
                title_fa=t_fa,
                title_en=t_en,
                desc_fa=d_fa,
                desc_en=d_en,
                extra_data={"scale": scale, "features_fa": f_fa, "features_en": f_en},
            )

        # 5. Wisdom Engine (+ 7 categories + 6 quotes)
        wisdom, _ = LandingStorySection.objects.update_or_create(
            section_key="wisdom",
            defaults={
                "order": 5,
                "badge_fa": "همدم خرد و احوال درون",
                "badge_en": "Soul Companion & Sentiment Alignment",
                "title_fa": "موتور حکمت؛ تطبیق کلام بزرگان با حال روحی شما",
                "title_en": "Wisdom Engine: Harmonizing Words with Your Mood",
                "subtitle_fa": (
                    "احساس قلبی و نیاز روحی‌تان را انتخاب کنید؛ مدار شما را به کلامی آرامش‌بخش "
                    "از حکیمان جهان متصل به مختصات جغرافیایی زمین رهنمون می‌سازد."
                ),
                "subtitle_en": (
                    "Select your current emotional need; Madar guides you to uplifting historical "
                    "wisdom mapped directly to peaceful spots across the globe."
                ),
                "body_fa": "",
                "body_en": "",
                "is_published": True,
            },
        )
        for order, key, t_fa, t_en in [
            (1, "all", "همه موضوعات", "All Themes"),
            (2, "peace", "آرامش و سکون روان", "Peace & Serenity"),
            (3, "justice", "عدالت و انصاف", "Justice & Fairness"),
            (4, "love", "عشق و مهرورزی", "Love & Compassion"),
            (5, "truth", "راستی و حقیقت", "Truth & Authenticity"),
            (6, "growth", "رشد فردی و خودآگاهی", "Personal Growth"),
            (7, "forgiveness", "بخشش و رهایی", "Forgiveness & Freedom"),
        ]:
            _upsert_item(
                wisdom,
                LandingStoryItem.ItemType.CATEGORY,
                order,
                title_fa=t_fa,
                title_en=t_en,
                extra_data={"category": key},
            )

        for order, cat, coords, loc_fa, loc_en, n_fa, n_en, q_fa, q_en, tag_fa, tag_en in [
            (
                1,
                "peace",
                "37.8746° N, 32.4932° E",
                "قونیه، ترکیه",
                "Konya, Turkey",
                "جلال‌الدین محمد بلخی (مولانا)",
                "Jalal al-Din Rumi",
                "تو مگو همه به جنگند و ز صلح من چه آید؟ تو یکی نه‌ای، هزاری! تو چراغ خود برافروز.",
                "You are not a single one, you are a thousand! Kindle your own light.",
                "آرامش درون",
                "Inner Peace",
            ),
            (
                2,
                "justice",
                "30.1983° N, 53.1786° E",
                "پاسارگاد، ایران",
                "Pasargadae, Iran",
                "کوروش بزرگ",
                "Cyrus the Great",
                "فرمان دادم تمام مردم در باور و منش خود آزاد باشند و بی‌آزار زندگی کنند.",
                "I ordered that all people shall live peacefully in their conscience.",
                "عدالت و احترام متقابل",
                "Justice & Mutual Respect",
            ),
            (
                3,
                "growth",
                "41.9028° N, 12.4964° E",
                "رم، ایتالیا",
                "Rome, Italy",
                "مارکوس اورلیوس",
                "Marcus Aurelius",
                "تو بر ذهن خود تسلط داری، نه بر وقایع بیرونی. این حقیقت ساده را دریاب.",
                "You have power over your mind - not outside events.",
                "تسلط بر ذهن",
                "Mental Sovereignty",
            ),
            (
                4,
                "love",
                "22.5726° N, 88.3639° E",
                "کلکته، هند",
                "Kolkata, India",
                "مادر ترزا",
                "Mother Teresa",
                "همه ما می‌توانیم کارهای کوچک روزمره را با عشقی بی‌کران به انجام برسانیم.",
                "We can do small everyday things with boundless love.",
                "مهربانی بی‌پایان",
                "Boundless Compassion",
            ),
            (
                5,
                "truth",
                "28.6139° N, 77.2090° E",
                "دهلی نو، هند",
                "New Delhi, India",
                "مهاتما گاندی",
                "Mahatma Gandhi",
                "حقیقت در دل هر انسانی نهفته است؛ هر زمان هیاهوی ذهن آرام گیرد شنیده می‌شود.",
                "Truth resides in every human heart when the clamor settles.",
                "راستی و زلالی باطن",
                "Clarity of Truth",
            ),
            (
                6,
                "forgiveness",
                "26.2041° S, 28.0473° E",
                "ژوهانسبورگ، آفریقای جنوبی",
                "Johannesburg, South Africa",
                "نلسون ماندلا",
                "Nelson Mandela",
                "بخشیدن، پیش از هر چیز روح خود انسان را آزاد می‌سازد.",
                "Forgiveness liberates your own soul first.",
                "رهایی روح با بخشش",
                "Liberating Forgiveness",
            ),
        ]:
            _upsert_item(
                wisdom,
                LandingStoryItem.ItemType.QUOTE,
                order,
                metric_fa=coords,
                metric_en=coords,
                tag_fa=tag_fa,
                tag_en=tag_en,
                title_fa=n_fa,
                title_en=n_en,
                desc_fa=q_fa,
                desc_en=q_en,
                cta_fa=loc_fa,
                cta_en=loc_en,
                extra_data={"category": cat, "coords": coords},
            )

        # 6. User Experiences (+ 4 cards)
        exp, _ = LandingStorySection.objects.update_or_create(
            section_key="experiences",
            defaults={
                "order": 6,
                "badge_fa": "تجربه‌های اختصاصی برای شما",
                "badge_en": "Curated User Experiences",
                "title_fa": "در مدار چه چیزی در انتظار شماست؟",
                "title_en": "What Awaits You Inside Madar?",
                "subtitle_fa": (
                    "امکاناتی خلق‌شده با نهایت ظرافت برای آفرینش آرامش، معنا و جاودان‌سازی "
                    "خاطرات ارزشمند شما."
                ),
                "subtitle_en": (
                    "Thoughtfully crafted experiences designed to bring tranquility, discovery, "
                    "and eternal reverence to your cherished memories."
                ),
                "body_fa": "",
                "body_en": "",
                "is_published": True,
            },
        )
        for order, code, b_fa, b_en, t_fa, t_en, d_fa, d_en in [
            (
                1,
                "01",
                "کاوش شگفت‌انگیز",
                "Exploration",
                "تورهای سه‌بعدی و روایتگری تاریخ",
                "Immersive 3D Tours & Storytelling",
                "سفری در دل ابنیه تاریخی، نیایشگاه‌ها و شگفتی‌های تمدنی جهان با روایت صوتی.",
                "Breathtaking 3D journeys through sacred shrines and civilizational wonders.",
            ),
            (
                2,
                "02",
                "ماندگاری خاطرات",
                "Enduring Memories",
                "ثبت پلاک یادبود و خانه خاطرات",
                "Memorial Plaques & Cherished Homes",
                "جاودان کردن خانه پدری یا یادبود عزیزانتان بر روی مختصات جغرافیایی زمین.",
                "Permanently anchor your childhood home or a plaque for loved ones on Earth.",
            ),
            (
                3,
                "03",
                "آرامش ذهن",
                "Mental Sanctuary",
                "همدم خرد؛ هوش مصنوعی حال روحی",
                "Wisdom Companion: Emotion-Aligned AI",
                "انطباق هوشمند حال روحی شما با کلام آرامش‌بخش حکیمان جهان.",
                "Match your emotional state with profound wisdom mapped across Earth.",
            ),
            (
                4,
                "04",
                "بدون قضاوت و اعتیاد",
                "Pure Tranquility",
                "فضایی پاک، زلال و عاری از هیاهو",
                "A Serene, Distraction-Free World",
                "بدون الگوریتم‌های اعتیادآور، تبلیغات آزاردهنده یا دعواهای مجازی.",
                "No toxic attention traps or outrage clutter — only wisdom and peace.",
            ),
        ]:
            _upsert_item(
                exp,
                LandingStoryItem.ItemType.EXPERIENCE,
                order,
                metric_fa=code,
                metric_en=code,
                tag_fa=b_fa,
                tag_en=b_en,
                title_fa=t_fa,
                title_en=t_en,
                desc_fa=d_fa,
                desc_en=d_en,
            )

        # 7. Community section (+ 3 pillars)
        community, _ = LandingStorySection.objects.update_or_create(
            section_key="community",
            defaults={
                "order": 7,
                "badge_fa": "پیوستن به دنیای مدار",
                "badge_en": "Join the World of Madar",
                "title_fa": "هم‌اکنون پلاک خود را رزرو کنید و دعوت‌نامه بگیرید",
                "title_en": "Reserve Your Plaque & Receive an Early Invitation",
                "subtitle_fa": (
                    "نسخه عمومی مدار به‌زودی بازگشایی خواهد شد. با ثبت‌نام اولیه، جزو نخستین "
                    "کسانی باشید که پلاک خانه خاطرات خود را بر روی نقشه زمین جاودانه می‌کنند."
                ),
                "subtitle_en": (
                    "Register today to be among the first to anchor your family memories "
                    "on the digital globe."
                ),
                "body_fa": "",
                "body_en": "",
                "is_published": True,
            },
        )
        for order, t_fa, t_en, d_fa, d_en, c_fa, c_en, href in [
            (
                1,
                "ثبت پلاک خانه خاطرات",
                "Memorial & Childhood Home Plaques",
                "یک پلاک دیجیتال ماندگار به یاد خانه پدری یا یادبود عزیزانتان.",
                "Anchor a permanent digital plaque for your childhood home or loved ones.",
                "رزرو پلاک ماندگار",
                "Reserve a Plaque",
                "/collaborate/",
            ),
            (
                2,
                "کاوش در تورهای سه‌بعدی",
                "3D Historical Wonder Tours",
                "سفر به اعماق تاریخ و معماری جهان با روایتگری دل‌نشین.",
                "Step into ancient architectural treasures with captivating narrations.",
                "مشاهده پیش‌نمایش تورها",
                "Preview Tours",
                "#road-journey",
            ),
            (
                3,
                "پیشنهاد حکمت و مفاخر بومی",
                "Share Local Heritage & Lore",
                "داستان‌ها و حکمت‌های کهن شهر خود را با جهان به اشتراک بگذارید.",
                "Contribute the folklore and wisdom of your homeland worldwide.",
                "پیشنهاد حکمت بومی",
                "Suggest Local Wisdom",
                "/collaborate/",
            ),
        ]:
            _upsert_item(
                community,
                LandingStoryItem.ItemType.PILLAR,
                order,
                title_fa=t_fa,
                title_en=t_en,
                desc_fa=d_fa,
                desc_en=d_en,
                cta_fa=c_fa,
                cta_en=c_en,
                cta_href=href,
            )

        invalidate_site_chrome_cache()
        invalidate_landing_cache()
        self.stdout.write(self.style.SUCCESS("Seeded full bilingual CMS parity content."))
