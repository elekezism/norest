"""Which sheet holds what. Change this file when a new art pack has a different layout.
Names here are the ids used in content/ and become the file names in assets/."""

CHARACTER = 'stonemason'
WORLD = 'mountain'

# grid is [rows, columns]; use picks frames by number; big says how much larger than usual the man is drawn
ANIMS = {
    'climb': {'sheet': '02_*/02_*', 'grid': [2, 4], 'fps': 8},
    'stand': {'sheet': '02_*/03_*', 'fps': 3},
    'collapse': {'sheet': '02_*/04_*', 'grid': [2, 3], 'fps': 5, 'once': 1, 'tilt': [0, 0, 0, -14, -34, -26]},
    'lie': {'sheet': '02_*/05_*', 'fps': 2.5, 'tilt': [-26] * 4, 'staff': 222},
    'leap': {'sheet': '02_*/06_*', 'grid': [2, 3], 'fps': 9},
    'bless': {'sheet': '02_*/07_*', 'fps': 6, 'once': 1},
    'look': {'sheet': '02_*/08_*', 'fps': 1.4, 'big': 1.35},
    'hurt': {'sheet': '02_*/09_*', 'grid': [1, 3], 'fps': 7, 'once': 1},
    'push': {'sheet': '02_*/10_*', 'big': 1.15, 'fps': 5},
    'rise': {'sheet': '02_*/11_*', 'grid': [2, 3], 'use': [0, 1, 2, 3, 5], 'fps': 5, 'once': 1, 'tilt': [-38, -30, -20, 0, 0]},
}

STAFFS = '02_*/13_*', ['reed-staff', 'stone-crook', 'vaulting-pole', 'burnt-branch', 'divining-rod', 'gods-finger']

# bags are cut out of a picture of the man: column edges, then an outline for each bag
BAGS = '02_*/14_*', [0, 287, 507, 745, 1000, 1344], {
    'cloth-pouch': [(70, 365), (132, 365), (128, 390), (122, 425), (112, 455), (100, 475), (70, 475)],
    'satchel': [(320, 478), (385, 470), (412, 425), (424, 430), (400, 490), (394, 545), (320, 545)],
    'travellers-pack': [(515, 340), (615, 345), (622, 378), (597, 382), (576, 420), (562, 490), (540, 500), (515, 480)],
    'porters-frame': [(745, 225), (920, 225), (915, 310), (876, 312), (874, 375), (838, 400), (820, 440), (806, 525), (745, 500)],
    'bottomless-sack': [(1000, 150), (1245, 150), (1245, 235), (1225, 320), (1200, 318), (1184, 345), (1190, 378), (1158, 372), (1130, 402), (1112, 468), (1099, 520), (1000, 520)],
}
FRONT_BAGS = ['satchel']  # worn over the body instead of behind it

FORMATIONS = ['ledges', 'peak', 'plateau', 'face', 'cave', 'waterfall', 'island', 'rift']
STAIR = '04_*/01_*'
# measured on the drawn stair (doubled in size): one step, the middle of the first tread, and how many steps before it repeats
STEPS = {'step': [32.7, -34.56], 'first': [166, 554], 'section': 12}
# region: sheet, moss colours on the stair (dark, light). None keeps the drawn colours
REGIONS = {
    'misty-foothills': ('04_*/02_*', None),
    'pine-forest': ('05_*/01_*', ('#1f5a4c', '#3f9a74')),
    'windy-ridge': ('05_*/02_*', ('#7d8648', '#a9b063')),
    'frozen-crown': ('05_*/03_*', ('#a9cfe2', '#f4fbff')),
    'cloud-gate': ('05_*/04_*', ('#d9c67e', '#f6ecb8')),
    'pearl-terraces': ('05_*/05_*', ('#9fd0c4', '#dfe9c4')),
    'hall-of-winds': ('05_*/06_*', ('#2f93b0', '#5cc6d8')),
    'empty-throne': ('05_*/07_*', ('#a59a4c', '#d6c878')),
    'ash-fields': ('05_*/08_*', ('#9a9aa8', '#d3d3dd')),
    'river-of-coals': ('05_*/09_*', ('#a03a22', '#e8662e')),
    'bone-steps': ('05_*/10_*', ('#cbb994', '#f0e6cc')),
    'red-throne': ('05_*/11_*', ('#8c1f34', '#d6503c')),
}
# this sheet has clouds painted behind the rocks, so it borrows the outlines of another sheet with the same layout
BORROW = {'cloud-gate': '05_*/07_*'}

# strips: sheet, grid, one name per row, frames per second
STRIPS = [
    ('06_*/01_*', [4, 4], ['loose-rock', 'wolf', 'gale', 'icefall'], 6),
    ('06_*/02_*', [3, 4], ['cloud-gap', 'storm-light', 'judgement'], 7),
    ('06_*/03_*', [3, 4], ['fire', 'bone-hand', 'hellhound'], 6),
    ('06_*/04_*', [4, 4], ['water', 'coin', 'gold', 'chest'], 5),
]
EFFECTS = '06_*/05_*', [6, 5], ['smash', 'shine', 'ring', 'shield', 'light', 'dash']
WEATHER = '06_*/06_*', [3, 4], ['flag-best', 'flag-last', 'warning', 'mote', 'leaf', 'leaf-flat', 'snow', 'ember', 'spark', 'wind', 'cloud', 'ash']
RELICS = '04_*/06_*', [3, 4], ['rune-stone', 'cairn', 'lantern', 'lantern-lit', 'mossy-head', 'lost-sandal', 'lost-staff', 'glow-mushrooms', 'bent-pine', 'red-ropes', 'small-cave', 'stone-hand']
GATE = '04_*/03_*', ['shrine', 'shrine-lit']
GUARDIANS = [
    ('03_*/04_*', ['rockslide', 'wolf-pack', 'great-gale', 'gods-voice', 'ashfall', 'boiling-step', 'grasping-hands', 'hound-king']),
    ('03_*/05_*', ['falling-sky', 'pearl-storm', 'four-winds', 'verdict', 'he-mocks', 'he-pleads', 'he-threatens', 'he-runs']),
]
EYES = '03_*/02_*', ['eyes-open', 'eyes-half', 'eyes-shut', 'eyes-angry']

# icons: folder, sheet, icons in reading order
ICONS = [
    ('gear', '07_*/01_*', 'moss-sandals iron-boots hare-boots cinder-soles merchant-slippers pilgrim-wraps linen-shirt bear-coat wind-cloak scorched-mantle gilded-robe monk-robe'),
    ('gear', '07_*/02_*', 'reed-staff stone-crook vaulting-pole burnt-branch divining-rod gods-finger dew-bead turtle-shell swallow-feather demon-tooth lucky-coin prayer-knot'),
    ('items', '07_*/03_*', 'rice-ball ginseng-root rope warm-broth smoke-rocket liniment chili-paste demon-wine coin-purse stolen-map incense broken-halo'),
    ('blessings', '07_*/04_*', 'spring-of-life still-mountain stone-guard turn-the-season crane-leap gale inner-fire phoenix-vow golden-hour magpie bell-of-echoes borrowed-hour'),
    ('blessings', '07_*/05_*', 'deep-spring rain long-stillness shared-calm granite rebound early-spring long-autumn great-crane flock storm tailwind'),
    ('blessings', '07_*/06_*', 'wildfire embers rebirth ash-wings jackpot long-noon hoarder thief twin-bells quick-bell stolen-hour slow-sand'),
    ('bags', '07_*/07_*', 'cloth-pouch satchel travellers-pack porters-frame bottomless-sack affinity/breath affinity/ward affinity/stride affinity/ember affinity/fortune affinity/faith'),
    ('skills', '07_*/08_*', 'deep-lungs steady-breathing thick-skin shrine-rest worn-path mountain-heart unbowed light-step long-legs grit double-step last-push avalanche-runner burning-soul'),
    ('skills', '07_*/09_*', 'quick-learner keen-eyes devotion haggler echoing-prayer golden-road chosen'),
    ('skills', '07_*/10_*', 'feather-soul choir serenity open-sky halo wings second-dawn blood-price kindling greedy-pact ash-walker soul-broker devils-stride double-or-nothing'),
]
MENU = '07_*/11_*', [4, 5], 'pause play fast sound mute close back home shop skills gear bag reroll pin lock check bin climb mountain undo'.split()

LOGO = '08_*/05_*'
FRAMES = '08_*/03_*', ['common', 'uncommon', 'rare', 'epic', 'legendary']
# whole pictures: folder/name, sheet, crop (left, top, right, bottom) or None, width
PICTURES = [
    ('story/refusal', '09_*/01_*', None, 864), ('story/curse', '09_*/02_*', None, 864), ('story/first-step', '09_*/03_*', None, 864),
    ('story/end-earth', '09_*/04_*', None, 864), ('story/end-heaven', '09_*/05_*', None, 864), ('story/end-hell', '09_*/06_*', None, 864), ('story/end-god', '09_*/07_*', None, 864),
    ('ui/peddler', '03_*/01_*', (40, 40, 824, 700), 640),
]
APP_ICON, SHARE = '09_*/08_*', '09_*/09_*'
