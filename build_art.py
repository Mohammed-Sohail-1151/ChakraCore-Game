#!/usr/bin/env python3
"""
Generate and optimize all cinematic anime art assets for CHAKRA CORE:
- intro_keyart.webp
- forest_bg.webp
- rooftops_bg.webp
- market_bg.webp
- battlefield_bg.webp
- final_overlook_bg.webp
- portrait_hero.webp
- portrait_sensei.webp
- portrait_mentor.webp
- portrait_rival.webp
"""

import os
import glob
import math
import random
from PIL import Image, ImageDraw, ImageFilter

ART_DIR = r"d:\intel\chakra-core\assets\art"
BRAIN_DIR = r"C:\Users\hii.DESKTOP-3H8NIRU\.gemini\antigravity\brain\4201ed5b-d7e0-4c18-ba69-e000c02b7987"

os.makedirs(ART_DIR, exist_ok=True)

def optimize_image(src_path, dest_filename, max_width=1920, max_height=1080, quality=85):
    dest_path = os.path.join(ART_DIR, dest_filename)
    with Image.open(src_path) as im:
        im = im.convert("RGB")
        w, h = im.size
        scale = min(max_width / w, max_height / h, 1.0)
        if scale < 1.0:
            new_size = (int(w * scale), int(h * scale))
            im = im.resize(new_size, Image.Resampling.LANCZOS)
        
        im.save(dest_path, "WEBP", quality=quality, method=6)
        size_kb = os.path.getsize(dest_path) / 1024
        print(f"Optimized {dest_filename}: {im.size[0]}x{im.size[1]}, {size_kb:.1f} KB")
        return dest_path

def convert_subagent_jpegs():
    targets = {
        "intro_keyart": "intro_keyart.webp",
        "forest_bg": "forest_bg.webp",
        "rooftops_bg": "rooftops_bg.webp",
        "market_bg": "market_bg.webp",
        "battlefield_bg": "battlefield_bg.webp",
    }
    for prefix, dest_name in targets.items():
        pattern = os.path.join(BRAIN_DIR, f"{prefix}_*.jpg")
        matches = glob.glob(pattern)
        if matches:
            matches.sort(key=os.path.getmtime, reverse=True)
            optimize_image(matches[0], dest_name, 1920, 1080, quality=85)
        else:
            print(f"No generated JPEG found for {prefix}")

def draw_gradient(draw, width, height, colors_stops):
    """Draw a smooth vertical linear gradient with stops: [(pos, (r, g, b)), ...]"""
    for y in range(height):
        pos = y / float(height - 1)
        # Find enclosing stops
        c1 = colors_stops[0]
        c2 = colors_stops[-1]
        for i in range(len(colors_stops) - 1):
            if colors_stops[i][0] <= pos <= colors_stops[i+1][0]:
                c1 = colors_stops[i]
                c2 = colors_stops[i+1]
                break
        t = (pos - c1[0]) / (c2[0] - c1[0]) if c2[0] > c1[0] else 0.0
        # Smooth interpolation
        t = t * t * (3 - 2 * t)
        r = int(c1[1][0] + (c2[1][0] - c1[1][0]) * t)
        g = int(c1[1][1] + (c2[1][1] - c1[1][1]) * t)
        b = int(c1[1][2] + (c2[1][2] - c1[1][2]) * t)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

def create_final_overlook():
    W, H = 1920, 1080
    im = Image.new("RGB", (W, H))
    draw = ImageDraw.Draw(im)

    # 1. Sky Gradient: Purple-violet dusk down to apricot-amber sunset
    stops = [
        (0.00, (18, 10, 42)),   # Deep twilight purple
        (0.25, (42, 16, 62)),   # Violet
        (0.50, (92, 32, 75)),   # Crimson violet
        (0.70, (184, 62, 54)),  # Fiery apricot
        (0.85, (235, 120, 45)), # Sunset flame
        (1.00, (255, 185, 75)), # Golden horizon
    ]
    draw_gradient(draw, W, H, stops)

    # 2. Setting Sun with glow
    sun_x, sun_y, sun_r = int(W * 0.62), int(H * 0.58), 120
    glow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow_layer)
    for r in range(400, 30, -15):
        alpha = int(70 * (1 - r / 400.0))
        glow_draw.ellipse([sun_x - r, sun_y - r, sun_x + r, sun_y + r], fill=(255, 210, 100, alpha))
    glow_draw.ellipse([sun_x - sun_r, sun_y - sun_r, sun_x + sun_r, sun_y + sun_r], fill=(255, 250, 220, 240))
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(12))
    im.paste(Image.alpha_composite(Image.new("RGBA", (W, H), (0,0,0,0)), glow_layer), (0,0), glow_layer)

    # 3. Distant Ancient Guardian Monument Cliff Wall
    cliff_im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    cliff_draw = ImageDraw.Draw(cliff_im)
    
    # Mountain ridge with colossal carved guardian faces
    ridge_points = [
        (W * 0.45, H * 0.40),
        (W * 0.52, H * 0.38),
        # Guardian 1 head silhouette (Ancient Hokage-style original guardian warrior)
        (W * 0.54, H * 0.35), (W * 0.56, H * 0.33), (W * 0.58, H * 0.36),
        (W * 0.60, H * 0.38),
        # Guardian 2 head silhouette
        (W * 0.64, H * 0.34), (W * 0.67, H * 0.32), (W * 0.70, H * 0.37),
        (W * 0.75, H * 0.39),
        # Guardian 3 head silhouette
        (W * 0.78, H * 0.33), (W * 0.81, H * 0.31), (W * 0.84, H * 0.36),
        (W * 0.90, H * 0.42),
        (W, H * 0.48), (W, H), (W * 0.45, H)
    ]
    cliff_draw.polygon(ridge_points, fill=(65, 28, 55, 220))
    # Highlights along guardian cliff
    cliff_draw.line(ridge_points[:-2], fill=(255, 140, 50, 180), width=3)
    im.paste(cliff_im, (0, 0), cliff_im)

    # 4. Midground: Canyon Gorge and Cascading Pagoda Village with Glowing Lanterns
    village_im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    v_draw = ImageDraw.Draw(village_im)

    # Mountain flanks
    v_draw.polygon([(0, H * 0.55), (W * 0.35, H * 0.65), (W * 0.35, H), (0, H)], fill=(32, 14, 38, 240))
    v_draw.polygon([(W * 0.30, H * 0.68), (W, H * 0.58), (W, H), (W * 0.30, H)], fill=(25, 10, 30, 245))

    # Pagoda roofs cascading down
    pagodas = [
        (W * 0.32, H * 0.72, 70, 3),
        (W * 0.42, H * 0.68, 60, 2),
        (W * 0.50, H * 0.74, 85, 4),
        (W * 0.60, H * 0.70, 65, 3),
        (W * 0.72, H * 0.66, 80, 4),
        (W * 0.82, H * 0.72, 75, 3),
    ]
    for px, py, pw, tiers in pagodas:
        for t in range(tiers):
            tier_y = py + t * 24
            tw = pw - t * 8
            # Eaves curve
            v_draw.polygon([
                (px - tw, tier_y + 12),
                (px, tier_y),
                (px + tw, tier_y + 12),
                (px + tw - 6, tier_y + 18),
                (px, tier_y + 8),
                (px - tw + 6, tier_y + 18)
            ], fill=(16, 7, 22, 255))
            # Pagoda body
            v_draw.rectangle([px - tw * 0.6, tier_y + 10, px + tw * 0.6, tier_y + 24], fill=(22, 10, 28, 255))
            # Warm glowing window
            v_draw.rectangle([px - 8, tier_y + 12, px + 8, tier_y + 20], fill=(255, 180, 50, 230))

    # Hundreds of glowing warm lanterns in the village and floating into dusk
    random.seed(42)
    for _ in range(120):
        lx = random.uniform(W * 0.28, W * 0.95)
        ly = random.uniform(H * 0.60, H * 0.92)
        lr = random.uniform(2, 5)
        # Lantern warm amber core
        v_draw.ellipse([lx - lr, ly - lr, lx + lr, ly + lr], fill=(255, 200, 80, 250))
        # Warm bloom
        v_draw.ellipse([lx - lr * 3, ly - lr * 3, lx + lr * 3, ly + lr * 3], fill=(255, 120, 30, 60))

    # Floating sky lanterns rising
    for _ in range(25):
        sx = random.uniform(W * 0.40, W * 0.88)
        sy = random.uniform(H * 0.35, H * 0.65)
        v_draw.ellipse([sx - 3, sy - 4, sx + 3, sy + 4], fill=(255, 220, 120, 230))
        v_draw.ellipse([sx - 8, sy - 8, sx + 8, sy + 8], fill=(255, 140, 40, 80))

    im.paste(village_im, (0, 0), village_im)

    # 5. Foreground: Rocky cliff ledge on left, and hero seen from behind
    fg_im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fg_draw = ImageDraw.Draw(fg_im)

    # Dramatic rocky cliff ledge
    cliff_pts = [
        (0, H * 0.70),
        (W * 0.12, H * 0.74),
        (W * 0.22, H * 0.72),
        (W * 0.32, H * 0.78),
        (W * 0.35, H * 0.84),
        (W * 0.30, H * 0.95),
        (W * 0.32, H),
        (0, H)
    ]
    fg_draw.polygon(cliff_pts, fill=(10, 4, 15, 255))
    # Warm sunset rim on rock edge
    fg_draw.line(cliff_pts[:-2], fill=(255, 125, 40, 220), width=4)

    # Shinobi Apprentice Hero standing on the ledge, seen from behind
    # Ledge position:
    hx, hy = int(W * 0.23), int(H * 0.72)
    
    # Cloak / Tunic (Orange and Teal)
    # Legs / Boots
    fg_draw.polygon([(hx - 16, hy), (hx - 8, hy - 45), (hx - 2, hy - 45), (hx - 8, hy)], fill=(12, 10, 18, 255))
    fg_draw.polygon([(hx + 6, hy), (hx + 2, hy - 45), (hx + 10, hy - 45), (hx + 16, hy)], fill=(12, 10, 18, 255))
    # Tunic (Orange core, teal trims)
    fg_draw.polygon([
        (hx - 24, hy - 45),
        (hx - 28, hy - 95),
        (hx + 24, hy - 95),
        (hx + 20, hy - 45),
        (hx, hy - 40)
    ], fill=(25, 12, 18, 255)) # Shadowed body
    # Orange side panel & rim
    fg_draw.polygon([(hx + 10, hy - 95), (hx + 24, hy - 95), (hx + 20, hy - 45), (hx + 12, hy - 45)], fill=(255, 100, 20, 240))
    # Teal shoulder & sash
    fg_draw.polygon([(hx - 26, hy - 90), (hx - 14, hy - 95), (hx + 14, hy - 95), (hx + 6, hy - 75), (hx - 24, hy - 75)], fill=(0, 140, 130, 240))
    # Arms
    fg_draw.polygon([(hx - 36, hy - 85), (hx - 26, hy - 95), (hx - 22, hy - 50), (hx - 32, hy - 48)], fill=(15, 8, 16, 255))
    fg_draw.polygon([(hx + 24, hy - 95), (hx + 34, hy - 85), (hx + 30, hy - 48), (hx + 20, hy - 50)], fill=(15, 8, 16, 255))
    # Head & Spiky Hair
    head_y = hy - 115
    fg_draw.ellipse([hx - 16, head_y - 18, hx + 16, head_y + 14], fill=(16, 8, 18, 255))
    # Spiky windswept hair silhouette
    hair_spikes = [
        (hx - 18, head_y - 8), (hx - 28, head_y - 24), (hx - 16, head_y - 28),
        (hx - 8, head_y - 38), (hx, head_y - 32), (hx + 12, head_y - 38),
        (hx + 24, head_y - 26), (hx + 18, head_y - 8)
    ]
    fg_draw.polygon(hair_spikes, fill=(16, 8, 18, 255))
    # Headband tail fluttering in the wind to the right
    fg_draw.polygon([
        (hx + 12, head_y - 6),
        (hx + 45, head_y - 12),
        (hx + 68, head_y - 20),
        (hx + 58, head_y - 14),
        (hx + 40, head_y - 4),
        (hx + 12, head_y)
    ], fill=(0, 168, 150, 240))
    # Dramatic Sunset Orange Rim Light on Hero
    fg_draw.line([(hx + 24, head_y - 26), (hx + 18, head_y - 8), (hx + 16, head_y + 10)], fill=(255, 160, 50, 240), width=3)
    fg_draw.line([(hx + 24, hy - 95), (hx + 34, hy - 85), (hx + 30, hy - 48)], fill=(255, 140, 40, 240), width=3)
    fg_draw.line([(hx + 20, hy - 45), (hx + 16, hy)], fill=(255, 140, 40, 240), width=2)

    # Drifting glowing embers and leaves in wind
    for _ in range(40):
        ex = random.uniform(W * 0.15, W * 0.45)
        ey = random.uniform(H * 0.55, H * 0.85)
        fg_draw.ellipse([ex - 2, ey - 2, ex + 2, ey + 2], fill=(255, 140, 40, 220))

    im.paste(fg_im, (0, 0), fg_im)

    dest = os.path.join(ART_DIR, "final_overlook_bg.webp")
    im.save(dest, "WEBP", quality=85, method=6)
    size_kb = os.path.getsize(dest) / 1024
    print(f"Created final_overlook_bg.webp: {im.size[0]}x{im.size[1]}, {size_kb:.1f} KB")

def create_portraits():
    """Create the 4 character portraits: hero, sensei, mentor, rival"""
    portraits_meta = [
        ("portrait_hero", "Ren (Apprentice)", (255, 122, 24), (0, 168, 150)),
        ("portrait_sensei", "Master Jin", (136, 146, 176), (56, 217, 255)),
        ("portrait_mentor", "Master Kyo", (78, 135, 82), (245, 184, 61)),
        ("portrait_rival", "Ryuto", (43, 76, 126), (230, 57, 70)),
    ]

    for char_id, char_name, primary_c, accent_c in portraits_meta:
        W, H = 512, 512
        im = Image.new("RGB", (W, H))
        draw = ImageDraw.Draw(im)

        # Background: deep circular vignette ink-cloud
        stops = [
            (0.0, (26, 16, 44)),
            (0.5, (16, 10, 30)),
            (1.0, (8, 5, 16))
        ]
        draw_gradient(draw, W, H, stops)

        # Ambient glow ring behind head
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        g_draw = ImageDraw.Draw(glow)
        for r in range(210, 90, -10):
            alpha = int(45 * (1 - r / 210.0))
            g_draw.ellipse([256 - r, 230 - r, 256 + r, 230 + r], fill=(primary_c[0], primary_c[1], primary_c[2], alpha))
        im.paste(glow, (0, 0), glow)

        # Draw character bust
        char_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        cd = ImageDraw.Draw(char_layer)

        # Shoulders / Tunic
        cd.polygon([(90, 512), (180, 370), (332, 370), (422, 512)], fill=(20, 16, 26, 255))
        # High Collar & Vest
        cd.polygon([(180, 370), (220, 290), (292, 290), (332, 370), (256, 420)], fill=(primary_c[0]//2, primary_c[1]//2, primary_c[2]//2, 255))
        # Collar accent trim
        cd.line([(180, 370), (220, 290)], fill=accent_c, width=4)
        cd.line([(332, 370), (292, 290)], fill=(255, 160, 50, 240), width=4) # Orange rim

        # Neck
        cd.polygon([(230, 310), (230, 260), (282, 260), (282, 310)], fill=(215, 175, 145, 255))
        cd.polygon([(230, 290), (282, 290), (282, 310), (230, 310)], fill=(180, 140, 115, 255)) # Neck shadow

        # Face Jaw & Chin
        cd.polygon([
            (200, 195),
            (210, 240),
            (256, 275),
            (302, 240),
            (312, 195)
        ], fill=(235, 195, 165, 255))

        # Face Features
        # Mouth
        cd.line([(246, 252), (266, 252)], fill=(120, 70, 60), width=3)
        # Nose hint
        cd.polygon([(254, 226), (258, 226), (256, 234)], fill=(190, 145, 120))
        # Anime Eyes
        if char_id == "portrait_hero":
            # Determined bright amber-orange eyes
            cd.polygon([(216, 204), (238, 198), (242, 208), (220, 212)], fill=(20, 15, 25))
            cd.ellipse([224, 202, 236, 210], fill=(255, 140, 30))
            cd.ellipse([228, 203, 232, 207], fill=(255, 255, 255))
            # Right eye
            cd.polygon([(270, 198), (292, 204), (288, 212), (266, 208)], fill=(20, 15, 25))
            cd.ellipse([272, 202, 284, 210], fill=(255, 140, 30))
            cd.ellipse([274, 203, 278, 207], fill=(255, 255, 255))
        elif char_id == "portrait_sensei":
            # Calm grey-blue observant eyes
            cd.line([(218, 204), (242, 204)], fill=(30, 30, 40), width=4)
            cd.ellipse([226, 204, 236, 211], fill=(100, 180, 220))
            cd.line([(266, 204), (290, 204)], fill=(30, 30, 40), width=4)
            cd.ellipse([272, 204, 282, 211], fill=(100, 180, 220))
        elif char_id == "portrait_mentor":
            # Thoughtful hazel eyes
            cd.line([(218, 202), (242, 206)], fill=(20, 25, 20), width=3)
            cd.ellipse([226, 204, 236, 211], fill=(140, 160, 80))
            cd.line([(266, 206), (290, 202)], fill=(20, 25, 20), width=3)
            cd.ellipse([272, 204, 282, 211], fill=(140, 160, 80))
        else: # rival
            # Fierce obsidian/ruby gaze
            cd.polygon([(216, 202), (242, 206), (238, 212), (218, 208)], fill=(10, 10, 15))
            cd.ellipse([226, 203, 236, 210], fill=(200, 40, 50))
            cd.polygon([(266, 206), (292, 202), (290, 208), (270, 212)], fill=(10, 10, 15))
            cd.ellipse([272, 203, 282, 210], fill=(200, 40, 50))

        # Eyebrows
        cd.line([(214, 192), (242, 196)], fill=(40, 25, 20), width=4)
        cd.line([(266, 196), (294, 192)], fill=(40, 25, 20), width=4)

        # Headband (Hero: Teal cloth + silver plate with ORIGINAL SPIRAL-WAVE emblem!)
        if char_id == "portrait_hero":
            # Teal fabric band
            cd.polygon([(194, 175), (318, 175), (314, 142), (198, 142)], fill=(0, 140, 130, 255))
            # Silver metal plate
            cd.polygon([(218, 172), (294, 172), (292, 145), (220, 145)], fill=(220, 225, 235, 255))
            cd.rectangle([222, 147, 290, 170], outline=(150, 160, 175), width=2)
            # Plate rivets
            for rx in [224, 288]:
                for ry in [150, 167]:
                    cd.ellipse([rx-2, ry-2, rx+2, ry+2], fill=(100, 110, 125))
            # ORIGINAL SPIRAL-WAVE EMBLEM (3 fluid curling wave curves)
            cx, cy = 256, 158
            cd.ellipse([cx-9, cy-9, cx+9, cy+9], outline=(40, 80, 110), width=2)
            # Inner wave arcs
            cd.arc([cx-6, cy-6, cx+6, cy+6], 30, 240, fill=(40, 80, 110), width=2)
            cd.arc([cx-4, cy-4, cx+4, cy+4], 180, 360, fill=(40, 80, 110), width=2)

        # Hair
        if char_id == "portrait_hero":
            # Spiky dark brown/amber hair
            hair_pts = [
                (195, 146), (160, 120), (180, 95), (145, 65), (185, 55),
                (170, 20), (215, 30), (230, 0), (265, 25), (295, 5),
                (310, 35), (345, 25), (335, 65), (370, 75), (345, 105),
                (365, 130), (320, 146), (290, 142), (256, 140), (220, 142)
            ]
            cd.polygon(hair_pts, fill=(55, 32, 24, 255))
            # Hair highlights
            cd.line([(230, 25), (250, 60)], fill=(255, 140, 40, 200), width=4)
            cd.line([(275, 35), (290, 70)], fill=(255, 140, 40, 200), width=4)
        elif char_id == "portrait_sensei":
            # Swept silver-grey hair
            hair_pts = [
                (190, 150), (150, 110), (170, 80), (160, 40), (210, 25),
                (240, 10), (280, 15), (330, 30), (360, 70), (340, 120),
                (320, 150), (256, 140)
            ]
            cd.polygon(hair_pts, fill=(185, 195, 210, 255))
            cd.line([(240, 25), (260, 70)], fill=(240, 245, 255), width=5)
        elif char_id == "portrait_mentor":
            # Topknot bun + jet black hair
            cd.ellipse([236, 15, 276, 55], fill=(25, 25, 30, 255)) # Bun
            cd.polygon([(250, 45), (262, 45), (260, 70), (252, 70)], fill=(200, 160, 60)) # Golden tie
            hair_pts = [
                (195, 150), (170, 110), (185, 80), (220, 55), (256, 50),
                (292, 55), (327, 80), (342, 110), (317, 150), (256, 135)
            ]
            cd.polygon(hair_pts, fill=(28, 28, 35, 255))
        else: # rival
            # Sleek indigo swept hair
            hair_pts = [
                (190, 150), (155, 115), (170, 70), (210, 30), (256, 20),
                (300, 30), (345, 75), (355, 120), (320, 150), (256, 140)
            ]
            cd.polygon(hair_pts, fill=(30, 36, 60, 255))
            cd.line([(256, 35), (275, 85)], fill=(100, 140, 220), width=4)

        # Orange Rim Light on right silhouette
        cd.line([(310, 35), (345, 25), (335, 65), (370, 75), (345, 105), (365, 130), (320, 146), (302, 240), (292, 290), (332, 370), (422, 512)], fill=(255, 140, 30, 220), width=4)

        im.paste(char_layer, (0, 0), char_layer)

        dest = os.path.join(ART_DIR, f"{char_id}.webp")
        im.save(dest, "WEBP", quality=85, method=6)
        size_kb = os.path.getsize(dest) / 1024
        print(f"Created {char_id}.webp: {im.size[0]}x{im.size[1]}, {size_kb:.1f} KB")

if __name__ == "__main__":
    print("--- 1. Converting and optimizing generated JPEGs ---")
    convert_subagent_jpegs()
    print("--- 2. Creating final overlook keyart ---")
    create_final_overlook()
    print("--- 3. Creating character portraits ---")
    create_portraits()
    print("--- All art generation complete! ---")
