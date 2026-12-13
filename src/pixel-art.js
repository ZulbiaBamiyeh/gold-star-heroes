(function () {
  'use strict';

  window.GSH = window.GSH || {};

  var OUTLINE = '#1A1625';
  var initialized = false;

  // Offscreen sprite caches
  var heroCache = {};
  var hatCache = {};
  var weaponCache = {};
  var monsterCache = {};
  var nodeCache = {};
  var lootCache = {};
  var portraitCache = {};
  var armorCache = {};
  var toolCache = {};

  // Armor tiers 0..4: tunic palette swap (a=body, b=trim, d=shadow). Tier 0 keeps each hero's own colours.
  var ARMOR_PALS = [
    null,
    { a: '#AEB4C4', b: '#E8EBF2', d: '#6E7488' }, // Tin
    { a: '#C77B3A', b: '#F7C27A', d: '#86491F' }, // Bronze
    { a: '#5B7CFA', b: '#C4D6FF', d: '#2E46B5' }, // Moonweave
    { a: '#F5B942', b: '#FFF3A8', d: '#B97F12' }  // Gold Star Plate
  ];
  // Gather tools (8x8): axe / pickaxe / rod, tinted by tool tier 0..4
  var TOOL_PALS = [
    { m: '#8A6A55', l: '#B08968', h: '#6B4423', r: '#FF5C6C' }, // Rusty
    { m: '#AEB4C4', l: '#E8EBF2', h: '#6B4423', r: '#FF5C6C' }, // Tin
    { m: '#CD7F32', l: '#F7C27A', h: '#6B4423', r: '#FF5C6C' }, // Bronze
    { m: '#5B7CFA', l: '#C4D6FF', h: '#4B3F72', r: '#FF5C6C' }, // Moonsteel
    { m: '#F5B942', l: '#FFF3A8', h: '#8E5A1A', r: '#FF5C6C' }  // Gold Star
  ];
  var TOOL_ROWS = {
    wood: [
      '..####..',
      '.#mmll#.',
      '.#mmmh#.',
      '..##h#..',
      '...#h#..',
      '...#h#..',
      '...#h#..',
      '...###..'
    ],
    ore: [
      '.######.',
      '#mlllmm#',
      '#m.#h.m#',
      '...#h#..',
      '...#h#..',
      '...#h#..',
      '...#h#..',
      '...###..'
    ],
    fish: [
      '....##l.',
      '...#h#l.',
      '..#h#.l.',
      '.#h#..l.',
      '.#m#..#r',
      '#hm#...#',
      '#h#.....',
      '###.....'
    ]
  };

  // Zone -> Gathering node mapping (locked in docs/01-consensus-design.md)
  var ZONE_NODE_MAP = {
    w1_z1: 'wood', w1_z2: 'fish', w1_z3: 'ore',  w1_z4: 'wood',
    w2_z1: 'ore',  w2_z2: 'fish', w2_z3: 'wood', w2_z4: 'ore',
    w3_z1: 'fish', w3_z2: 'wood', w3_z3: 'ore',  w3_z4: 'fish'
  };

  // =========================================================================
  // MATRIX -> OFFSCREEN CANVAS RENDERER (crisp 1:1 pixel art, zero smoothing)
  // =========================================================================
  function renderMatrix(rows, palette, flash) {
    var h = rows.length;
    var w = rows[0].length;
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    for (var y = 0; y < h; y++) {
      var row = rows[y];
      for (var x = 0; x < w; x++) {
        var ch = row.charAt(x);
        if (ch === '.' || ch === ' ') continue;
        var col = flash ? '#FFFFFF' : (ch === '#' ? OUTLINE : palette[ch]);
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return c;
  }

  // =========================================================================
  // HERO PALETTES & 16x16 CHIBI BASE MATRICES (3 frames: idle, walk, action)
  // =========================================================================
  var HERO_PALETTES = {
    bru: {
      h: '#7B3F24', // hair
      H: '#A85C32', // hair hi
      s: '#FFD4B2', // skin
      c: '#FF9AA2', // cheek
      e: '#1A1625', // eye
      w: '#FFFFFF', // eye glint
      a: '#D94848', // lumberjack red tunic
      b: '#F7B267', // plaid/belt accent
      d: '#8E2930', // tunic shadow
      f: '#5C3724'  // boots
    },
    pip: {
      h: '#F4C95D', // sunny blond hair
      H: '#FFF099', // hair hi
      s: '#FFE0BD', // skin
      c: '#FF9AA2', // cheek
      e: '#1A1625', // eye
      w: '#FFFFFF', // glint
      a: '#38B06F', // emerald ranger tunic
      b: '#A3F7BF', // scarf/trim
      d: '#1E6F46', // shadow
      f: '#6B4423'  // boots
    },
    murt: {
      h: '#4B3F72', // dark violet hair
      H: '#7C6BB0', // hair hi
      s: '#FFE4C8', // skin
      c: '#38BDF8', // spectacles cyan glint!
      e: '#1A1625', // eye
      w: '#FFFFFF', // glint
      a: '#6D4AFF', // alchemist indigo robe
      b: '#F5B942', // gold trim
      d: '#4228A8', // robe shadow
      f: '#33294D'  // boots
    },
    pocket: {
      h: '#2D2A3E', // sleek dark hair
      H: '#575273', // hair hi
      s: '#F5C6A5', // skin
      c: '#FF5C6C', // crimson scarf/cheek
      e: '#1A1625', // eye
      w: '#FFFFFF', // glint
      a: '#4A3F5C', // rogue vest
      b: '#F5B942', // gold buckle/buttons
      d: '#2A2238', // shadow
      f: '#3D2B1F'  // boots
    }
  };

  var HERO_FRAMES = {
    idle: [
      '....########....',
      '...#HHhhhhhh#...',
      '..#HhhsssshhH#..',
      '..#hssssssss#...',
      '..#sswesswes#...',
      '..#sscsscsss#...',
      '...#sssssss#....',
      '....#######.....',
      '...#aabbbba#....',
      '..#s#aaaaa#s#...',
      '..##aaaaaaa##...',
      '...#ddbbbdd#....',
      '...#ddddddd#....',
      '....##...##.....',
      '...#ff#.#ff#....',
      '...###...###....'
    ],
    walk: [
      '....########....',
      '...#HHhhhhhh#...',
      '..#HhhsssshhH#..',
      '..#hssssssss#...',
      '..#sswesswes#...',
      '..#sscsscsss#...',
      '...#sssssss#....',
      '....#######.....',
      '...#aabbbba#....',
      '..#s#aaaaa#s#...',
      '...#aaaaaaa#....',
      '...#ddbbbdd#....',
      '....#ddddd#.....',
      '...##.....##....',
      '..#ff#...#ff#...',
      '..###.....###...'
    ],
    action: [
      '.....########...',
      '....#HHhhhhhh#..',
      '...#HhhsssshhH#.',
      '...#hssssssss#..',
      '...#sswesswes#..',
      '...#sscsscsss#..',
      '....#sssssss#...',
      '.....#######....',
      '....#aabbbba#...',
      '...#aaaaaaaa#s#.',
      '...#aaaaaaad##..',
      '....#ddbbbdd#...',
      '...#ddddddd#....',
      '...##.....##....',
      '..#ff#...#ff#...',
      '..###.....###...'
    ]
  };

  // =========================================================================
  // COMPOSABLE PAPER-DOLL GEAR: 5 HAT TIERS (0..4) & 5 WEAPON TIERS (0..4)
  // =========================================================================
  var HAT_SPECS = [
    // Tier 0: Cozy Starter Cloth Cap
    {
      pal: { m: '#8B5E3C', l: '#C89B6E', g: '#F5B942' },
      rows: [
        '....########....',
        '...#llllllll#...',
        '..#mmmmmmmmmm#..',
        '..###mmmmmm###..',
        '................'
      ]
    },
    // Tier 1: Bronze Pot-Helm
    {
      pal: { m: '#CD7F32', l: '#F4B860', g: '#FFF3B0' },
      rows: [
        '....########....',
        '...#llmmmmmm#...',
        '..#lmmmmmmmmm#..',
        '..#gggggggggg#..',
        '..##........##..'
      ]
    },
    // Tier 2: Steel Knight Helm + Crimson Plume
    {
      pal: { m: '#94A3B8', l: '#E2E8F0', r: '#FF4D6D', d: '#C9184A' },
      rows: [
        '.....##rr##.....',
        '....#llmmrr#....',
        '...#lmmmmmm#....',
        '..#lmmmmmmmm#...',
        '..##........##..'
      ]
    },
    // Tier 3: Gilded Royal Crown + Ruby Gem
    {
      pal: { m: '#F5B942', l: '#FFF07C', r: '#FF3B5C' },
      rows: [
        '..##...##...##..',
        '..#l#.#ll#.#l#..',
        '..#lm#lrrl#ml#..',
        '..#mmmmmmmmmm#..',
        '..############..'
      ]
    },
    // Tier 4: Astral Nebula Halo-Crown
    {
      pal: { c: '#38BDF8', p: '#E879F9', w: '#FFFFFF' },
      rows: [
        '...##########...',
        '..#ccwwppwwcc#..',
        '...#c#pppp#c#...',
        '..#ppccccccpp#..',
        '..###......###..'
      ]
    }
  ];

  // 8x12 weapon overlays anchored near front hand
  var WEAPON_SPECS = [
    // Tier 0: Wooden Club
    {
      pal: { m: '#9C6644', l: '#DDB892' },
      rows: [
        '...###..',
        '..#llm#.',
        '..#lmm#.',
        '..#mmm#.',
        '...#m#..',
        '...#m#..',
        '...#m#..',
        '...###..'
      ]
    },
    // Tier 1: Copper Chopper
    {
      pal: { m: '#D97736', l: '#F7B267', h: '#6B4423' },
      rows: [
        '..####..',
        '.#llmm#.',
        '.#lmmm#.',
        '..###m#.',
        '...#h#..',
        '...#h#..',
        '...#h#..',
        '...###..'
      ]
    },
    // Tier 2: Steel Greatsword
    {
      pal: { m: '#94A3B8', l: '#F8FAFC', g: '#F5B942', h: '#475569' },
      rows: [
        '...##...',
        '..#lm#..',
        '..#lm#..',
        '..#lm#..',
        '..#lm#..',
        '.#gggg#.',
        '...#h#..',
        '...###..'
      ]
    },
    // Tier 3: Gilded Runeblade
    {
      pal: { m: '#F5B942', l: '#FEF08A', r: '#FF3B5C', h: '#5C3724' },
      rows: [
        '...##...',
        '..#lm#..',
        '..#lr#..',
        '..#lm#..',
        '..#lr#..',
        '.#mmmm#.',
        '...#h#..',
        '...###..'
      ]
    },
    // Tier 4: Astral Starlight Scythe/Blade
    {
      pal: { c: '#38BDF8', p: '#E879F9', w: '#FFFFFF', g: '#F5B942' },
      rows: [
        '.#####..',
        '#wwccp#.',
        '.###cp#.',
        '...#wp#.',
        '...#cp#.',
        '..#ggg#.',
        '...#p#..',
        '...###..'
      ]
    }
  ];

  // =========================================================================
  // 12 MONSTERS & BOSSES (16x16 mobs, 24x24 bosses) x 2 frames
  // =========================================================================
  var MONSTER_DEFS = {
    bored_bean: {
      pal: { a: '#D9C28B', l: '#F4E4BC', d: '#A68E58', e: '#1A1625' },
      f0: [
        '................',
        '.....######.....',
        '...##llllaa##...',
        '..#llaaaaaaa#...',
        '..#laaaaaaaa#...',
        '..#aeeaaeeaa#...',
        '..#aaaaaaaaa#...',
        '..#aaeeeeaaa#...',
        '..#aaaaaaaad#...',
        '..#aaaaaaadd#...',
        '...#aaaaadd#....',
        '....#ddddd#.....',
        '....##...##.....',
        '...#dd#.#dd#....',
        '...###...###....',
        '................'
      ],
      f1: [
        '................',
        '................',
        '....########....',
        '..##llllaaaa##..',
        '.#llaaaaaaaaaa#.',
        '.#aaeeaaeeaaaa#.',
        '.#aaaaaaaaaaaa#.',
        '.#aaaeeeeaaaaa#.',
        '.#aaaaaaaaaaad#.',
        '..#aaaaaaaadd#..',
        '...##dddddd##...',
        '....#dd..dd#....',
        '...#dd#..#dd#...',
        '...###....###...',
        '................',
        '................'
      ]
    },

    sporesprout: {
      pal: { r: '#FF4D5A', d: '#C8283B', w: '#FFF8EB', s: '#FFE4C4', e: '#1A1625' },
      f0: [
        '....########....',
        '..##rrwwrrrr##..',
        '.#rrwwwwrrrrrr#.',
        '.#rrrrrrrwrrrr#.',
        '#rrrrrrrwwrrrrd#',
        '#rrwwrrrrrrrrdd#',
        '#dddddddddddddd#',
        '.##############.',
        '...#ssssssss#...',
        '...#sseessse#...',
        '...#ssssssss#...',
        '...#ssssssss#...',
        '....#ssssss#....',
        '....##....##....',
        '...###....###...',
        '................'
      ],
      f1: [
        '................',
        '...##########...',
        '.##rrwwrrrrrr##.',
        '#rrwwwwrrrrrrrr#',
        '#rrrrrrrwrrrrrd#',
        '#rrwwrrrrrrrrdd#',
        '#dddddddddddddd#',
        '.##############.',
        '..#ssssssssss#..',
        '..#ssseesssee#..',
        '..#ssssssssss#..',
        '...#ssssssss#...',
        '...##......##...',
        '..###......###..',
        '................',
        '................'
      ]
    },

    gelly_bean: {
      pal: { g: '#52E665', l: '#B7FF9E', d: '#239B43', w: '#FFFFFF', e: '#1A1625' },
      f0: [
        '......###.......',
        '.....#ggl#......',
        '.......#........',
        '....#######.....',
        '..##llggggg##...',
        '.#llggggggggg#..',
        '.#lgggggggggg#..',
        '#gggegggggeggg#.',
        '#gggwgggggwggg#.',
        '#ggggggggggggd#.',
        '#gggeeeeeegggd#.',
        '#gggggggggggdd#.',
        '.#ggddddddddg#..',
        '..###########...',
        '................',
        '................'
      ],
      f1: [
        '.......###......',
        '......#ggl#.....',
        '.......#........',
        '................',
        '...#########....',
        '.##llggggggg##..',
        '#llggggggggggg#.',
        '#gggegggggeggg#.',
        '#gggwgggggwggg#.',
        '#gggeeeeeegggd#.',
        '#gggggggggggdd#.',
        '#ggdddddddddd#..',
        '.#############..',
        '................',
        '................',
        '................'
      ]
    },

    sir_ribbiton: {
      pal: { g: '#38B06F', l: '#7AE582', d: '#1B6B42', b: '#FEF3C7', y: '#F5B942', r: '#FF3B5C', w: '#FFFFFF', e: '#1A1625' },
      f0: [
        '........##.##.##........',
        '........#y#yy#y#........',
        '........#yyrryy#........',
        '........########........',
        '....####gggggggg####....',
        '...#llgg#gggggg#ggll#...',
        '..#lggwe#gggggg#ewggl#..',
        '..#lggggggggggggggggl#..',
        '..#gggggggggggggggggg#..',
        '.#gggggggggggggggggggg#.',
        '.#ggggeeeeeeeeeeeegggg#.',
        '.#ggggbbbbbbbbbbbbgggg#.',
        '#ggggbbbbbbbbbbbbbbgggg#',
        '#gggbbbbbbbbbbbbbbbbggg#',
        '#gggbbbbbbbbbbbbbbbbggg#',
        '#ggggbbbbbbbbbbbbbbgggg#',
        '.#ggggbbbbbbbbbbbbgggg#.',
        '.#dgggggbbbbbbbbgggggd#.',
        '..#ddggggggggggggggdd#..',
        '..#ddd############ddd#..',
        '.#dddd#..........#dddd#.',
        '#ddddd#..........#ddddd#',
        '.#####............#####.',
        '........................'
      ],
      f1: [
        '........................',
        '........##.##.##........',
        '........#y#yy#y#........',
        '........#yyrryy#........',
        '........########........',
        '...#####gggggggg#####...',
        '..#llggg#gggggg#gggll#..',
        '.#lgggwe#gggggg#ewgggl#.',
        '.#gggggggggggggggggggg#.',
        '#gggggggggggggggggggggg#',
        '#gggggeeeeeeeeeeeeggggg#',
        '#ggggbbbbbbbbbbbbbbgggg#',
        '#gggbbbbbbbbbbbbbbbbggg#',
        '#gggbbbbbbbbbbbbbbbbggg#',
        '#ggggbbbbbbbbbbbbbbgggg#',
        '.#ggggbbbbbbbbbbbbgggg#.',
        '.#ddggggbbbbbbbbggggdd#.',
        '..#dddggggggggggggddd#..',
        '.#dddd############dddd#.',
        '#ddddd#..........#ddddd#',
        '.#####............#####.',
        '........................',
        '........................',
        '........................'
      ]
    },

    passive_cactus: {
      pal: { g: '#4CAF50', l: '#81C784', d: '#2E7D32', p: '#FF70A6', y: '#FFE066', e: '#1A1625' },
      f0: [
        '......####......',
        '.....#ppyp#.....',
        '.....######.....',
        '....#llgggg#....',
        '.###lgggggg###..',
        '#lg#lgggggg#gl#.',
        '#lg#geeggee#gl#.',
        '#lg#ggggggg#gl#.',
        '.###gggeeeg###..',
        '....#gggggd#....',
        '....#gggggd#....',
        '....#ggggdd#....',
        '....#dddd#......',
        '....##..##......',
        '...###..###.....',
        '................'
      ],
      f1: [
        '................',
        '......####......',
        '.....#ppyp#.....',
        '.....######.....',
        '.###.#llgg#.###.',
        '#lg###gggg###gl#',
        '#lg#geeggee#gl#.',
        '.###ggggggg###..',
        '....#ggeeeg#....',
        '....#gggggd#....',
        '....#ggggdd#....',
        '....#ddddd#.....',
        '...##....##.....',
        '..###....###....',
        '................',
        '................'
      ]
    },

    pinchy_pot: {
      pal: { t: '#D97742', l: '#F4A261', d: '#9E4725', r: '#FF4D5A', w: '#FFFFFF', e: '#1A1625' },
      f0: [
        '................',
        '....########....',
        '...#lltttttt#...',
        '..#lttttttttd#..',
        '..#tttttttttd#..',
        '..#ttddddtttd#..',
        '..############..',
        '.#rr#rw#wr#rr#..',
        '#rrr#re#er#rrr#.',
        '#rr#rrrrrrr#rr#.',
        '.##.#######.##..',
        '...#r#...#r#....',
        '..#r#.....#r#...',
        '..##.......##...',
        '................',
        '................'
      ],
      f1: [
        '................',
        '.....########...',
        '....#lltttttt#..',
        '...#lttttttttd#.',
        '...#tttttttttd#.',
        '...#ttddddtttd#.',
        '...############.',
        '#rr#.#rw#wr#.#rr',
        '#rrr##re#er##rrr',
        '.###rrrrrrrr###.',
        '....########....',
        '..#r#......#r#..',
        '.#r#........#r#.',
        '.##..........##.',
        '................',
        '................'
      ]
    },

    sock_golem: {
      pal: { w: '#E8E2D5', d: '#B5ADA0', r: '#FF5C6C', b: '#38BDF8', g: '#84CC16', e: '#1A1625' },
      f0: [
        '....########....',
        '...#rrrrrrrr#...',
        '...#bbbbbbbb#...',
        '...#wwwwwwww#...',
        '..#wwwewwweww#..',
        '..#wwwwwwwwww#..',
        '..#wwwweeeeww#..',
        '..#wwwwwwwwdd#..',
        '.#wwwwwwwwddd#..',
        '.#wwwwwwwwddd#..',
        '.#wwwwwwwwwww#..',
        '.#wwwwwwwwwww#..',
        '..#ddddddddd#...',
        '...#########....',
        '................',
        '................'
      ],
      f1: [
        '..#g............',
        '....########..g.',
        '...#rrrrrrrr#...',
        '...#bbbbbbbb#...',
        '..#wwwwwwwwww#..',
        '.#wwwwewwwewww#.',
        '.#wwwwwwwwwwww#.',
        '.#wwwwweeeewww#.',
        '.#wwwwwwwwwwdd#.',
        '#wwwwwwwwwwwdd#.',
        '#wwwwwwwwwwddd#.',
        '.#ddddddddddd#..',
        '..###########...',
        '................',
        '................',
        '................'
      ]
    },

    king_tuttut: {
      pal: { y: '#F5B942', l: '#FFF07C', b: '#2563EB', s: '#E8B87D', d: '#B07B45', c: '#38BDF8', e: '#1A1625' },
      f0: [
        '.........######.........',
        '........#lyyyyl#........',
        '........#yccccy#........',
        '........########........',
        '......############......',
        '.....#bbbyyyyyybbb#.....',
        '....#yybbyyyyyybbyy#....',
        '....#bb#ssssssss#bb#....',
        '...#yyb#sseessse#byy#...',
        '...#bbb#ssssssss#bbb#...',
        '...#yyb#sssddsss#byy#...',
        '....###ssssssssss###....',
        '...#ssssssssssssssss#...',
        '..#sssssssssssssssssd#..',
        '..#sssssyyyyyyyyssssd#..',
        '..#sssssbbbbbbbbssssd#..',
        '.#ssssssddddddddsssssd#.',
        '.#sssss#dddddddd#ssssd#.',
        '.#dddd#..######..#dddd#.',
        '#ddddd#..........#ddddd#',
        '.#####............#####.',
        '........................',
        '........................',
        '........................'
      ],
      f1: [
        '........................',
        '.........######.........',
        '........#lyyyyl#........',
        '........#yccccy#........',
        '........########........',
        '......############......',
        '.....#bbbyyyyyybbb#.....',
        '....#yybbyyyyyybbyy#....',
        '....#bb#ssssssss#bb#....',
        '...#yyb#sseessse#byy#...',
        '...#bbb#ssssssss#bbb#...',
        '...#yyb#sssddsss#byy#...',
        '....###ssssssssss###....',
        '..#ssssssssssssssssss#..',
        '.#ssssssyyyyyyyysssssd#.',
        '.#ssssssbbbbbbbbsssssd#.',
        '.#ssssssddddddddsssssd#.',
        '..#dddd#dddddddd#dddd#..',
        '.#ddddd#..####..#ddddd#.',
        '..#####..........#####..',
        '........................',
        '........................',
        '........................',
        '........................'
      ]
    },

    puff_ram: {
      pal: { w: '#F8FAFC', b: '#BAE6FD', d: '#7DD3FC', y: '#F5B942', e: '#1A1625' },
      f0: [
        '................',
        '..###......###..',
        '.#yy#..##..#yy#.',
        '..#y##wwww##y#..',
        '..#wwwwwwwwww#..',
        '.#wwwwwwwwwwww#.',
        '.#wwbewwwwbeww#.',
        '.#wwwwwwwwwwww#.',
        '.#wwbwwwwwwbww#.',
        '..#bbwwwwwwbb#..',
        '...#dddddddd#...',
        '....##....##....',
        '....##....##....',
        '................',
        '................',
        '................'
      ],
      f1: [
        '..###......###..',
        '.#yy#..##..#yy#.',
        '..#y##wwww##y#..',
        '..#wwwwwwwwww#..',
        '.#wwwwwwwwwwww#.',
        '.#wwbewwwwbeww#.',
        '.#wwwwwwwwwwww#.',
        '.#wwbwwwwwwbww#.',
        '..#bbwwwwwwbb#..',
        '...#dddddddd#...',
        '....##....##....',
        '................',
        '................',
        '................',
        '................',
        '................'
      ]
    },

    tax_wraith: {
      pal: { p: '#DDD6FE', l: '#F5F3FF', d: '#8B5CF6', c: '#38BDF8', r: '#FF5C6C', e: '#1A1625' },
      f0: [
        '....########....',
        '...#llpppppp#...',
        '..#lppppppppp#..',
        '..#p#cc#p#cc##..',
        '..#p#ce#p#ce##..',
        '..#pppppppppp#..',
        '..#pppeeeeppp#..',
        '..#pppppppppd#..',
        '.#pp#rrrr#ppd#..',
        '.#pp#rllr#ppd#..',
        '.#pp#rrrr#ppd#..',
        '..#ppppppppd#...',
        '..#dd#dd#dd#....',
        '...##.##.##.....',
        '................',
        '................'
      ],
      f1: [
        '................',
        '....########....',
        '...#llpppppp#...',
        '..#lppppppppp#..',
        '..#p#cc#p#cc##..',
        '..#p#ce#p#ce##..',
        '..#pppppppppp#..',
        '..#pppeeeeppp#..',
        '.#pp#rrrr#ppd#..',
        '.#pp#rllr#ppd#..',
        '.#pp#rrrr#ppd#..',
        '..#ppppppppd#...',
        '.#dd#dd#dd#d#...',
        '..##.##.##.##...',
        '................',
        '................'
      ]
    },

    ticktock_owl: {
      pal: { y: '#F5B942', l: '#FEF08A', d: '#B45309', s: '#94A3B8', c: '#38BDF8', e: '#1A1625' },
      f0: [
        '......####......',
        '.....#y##y#.....',
        '......#yy#......',
        '...##########...',
        '..#llyyyyyyll#..',
        '..#y#cc##cc#y#..',
        '..#y#ce##ec#y#..',
        '..#yyyyddyyyy#..',
        '.#ss#yssssy#ss#.',
        '.#ss#yssssy#ss#.',
        '..#d#yyyyyy#d#..',
        '...#dddddddd#...',
        '....##....##....',
        '...###....###...',
        '................',
        '................'
      ],
      f1: [
        '.....######.....',
        '....#yy##yy#....',
        '......#yy#......',
        '...##########...',
        '..#llyyyyyyll#..',
        '..#y#cc##cc#y#..',
        '..#y#ce##ec#y#..',
        '..#yyyyddyyyy#..',
        '#ss##yssssy##ss#',
        '.###.yssssy.###.',
        '..#d#yyyyyy#d#..',
        '...#dddddddd#...',
        '....##....##....',
        '...###....###...',
        '................',
        '................'
      ]
    },

    nebula_jelly: {
      pal: { p: '#A855F7', l: '#E879F9', c: '#38BDF8', w: '#FFFFFF', y: '#F5B942', d: '#581C87', e: '#1A1625' },
      f0: [
        '........##.##.##........',
        '........#y#yy#y#........',
        '........#yyyyyy#........',
        '......############......',
        '....##llppppppppll##....',
        '...#llppppwppppppppl#...',
        '..#lppppppppppwpppppp#..',
        '..#pppppppppppppppppp#..',
        '.#pppp#ww#pppp#ww#pppp#.',
        '.#pppp#wc#pppp#cw#pppp#.',
        '.#pppppppppppppppppppp#.',
        '.#cccccccccccccccccccc#.',
        '..####################..',
        '...#p#..#c#..#l#..#p#...',
        '..#p#...#c#...#l#..#p#..',
        '..#c#..#p#....#c#...#l#.',
        '...#c#..#l#..#p#...#c#..',
        '...#p#...#c#.#l#..#p#...',
        '....#l#..#p#..#c#.#l#...',
        '....##...##....##.##....',
        '........................',
        '........................',
        '........................',
        '........................'
      ],
      f1: [
        '........................',
        '........##.##.##........',
        '........#y#yy#y#........',
        '........#yyyyyy#........',
        '......############......',
        '....##llppppppppll##....',
        '...#llppppwppppppppl#...',
        '..#lppppppppppwpppppp#..',
        '.#pppp#ww#pppp#ww#pppp#.',
        '.#pppp#wc#pppp#cw#pppp#.',
        '.#pppppppppppppppppppp#.',
        '.#cccccccccccccccccccc#.',
        '..####################..',
        '..#p#...#c#...#l#...#p#.',
        '...#p#..#c#..#l#...#p#..',
        '...#c#...#p#..#c#..#l#..',
        '..#c#...#l#....#p#..#c#.',
        '..#p#..#c#.....#l#..#p#.',
        '...##...##.....##...##..',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................'
      ]
    }
  };

  // =========================================================================
  // 3 GATHERING NODES (wood, ore, fish) x 2 frames
  // =========================================================================
  var NODE_MATRICES = {
    wood: {
      f0: [
        '.....######.....',
        '...##llgggg##...',
        '..#llgggggggg#..',
        '.#lggggggggggd#.',
        '.#ggggggggggdd#.',
        '..#ggddddddgd#..',
        '...##########...',
        '......#tt#......',
        '......#tt#......',
        '.....#tttt#.....',
        '.....#tddt#.....',
        '....########....'
      ],
      f1: [
        '......######....',
        '....##llgggg##..',
        '...#llgggggggg#.',
        '..#lggggggggggd#',
        '..#ggggggggggdd#',
        '...#ggddddddgd#.',
        '....##########..',
        '......#tt#......',
        '......#tt#......',
        '.....#tttt#.....',
        '.....#tddt#.....',
        '....########....'
      ]
    },
    ore: {
      f0: [
        '................',
        '......##........',
        '.....#cw#.......',
        '....#cc##..##...',
        '...####rr##cw#..',
        '..#rrrrrr#cc#...',
        '.#rrccrrrrrrr#..',
        '.#rrwcrrrrrrdd#.',
        '#rrrrrrccrrrddd#',
        '#rrrrrrwcrrdddd#',
        '#dddddddddddddd#',
        '.##############.'
      ],
      f1: [
        '......#w#.......',
        '......##........',
        '.....#wc#.......',
        '....#cc##..##...',
        '...####rr##wc#..',
        '..#rrrrrr#cc#...',
        '.#rrwcrrrrrrr#..',
        '.#rrccrrrrrrdd#.',
        '#rrrrrrwcrrrddd#',
        '#rrrrrrccrrdddd#',
        '#dddddddddddddd#',
        '.##############.'
      ]
    },
    fish: {
      f0: [
        '................',
        '................',
        '................',
        '................',
        '....########....',
        '..##bbbbbbbb##..',
        '.#bbwwbbbbbbbb#.',
        '#bbbbbbbbwwbbbb#',
        '#bbddddddbbddbb#',
        '.#dddddddddddd#.',
        '..############..',
        '................'
      ],
      f1: [
        '................',
        '................',
        '.......##.......',
        '......#ff#......',
        '....########....',
        '..##bbbbbbbb##..',
        '.#bbbbwwbbbbbb#.',
        '#bbbbbbwwbbbbbb#',
        '#bbddddbbbbddbb#',
        '.#dddddddddddd#.',
        '..############..',
        '................'
      ]
    }
  };

  var WORLD_NODE_PALETTES = {
    w1: {
      wood: { g: '#38B06F', l: '#7AE582', d: '#1E6F46', t: '#8B5E3C' },
      ore:  { r: '#64748B', d: '#334155', c: '#F4A261', w: '#FFF3B0' },
      fish: { b: '#38BDF8', d: '#0284C7', w: '#E0F2FE', f: '#F5B942' }
    },
    w2: {
      wood: { g: '#65A30D', l: '#BEF264', d: '#3F6212', t: '#B45309' },
      ore:  { r: '#78716C', d: '#44403C', c: '#F5B942', w: '#FEF9C3' },
      fish: { b: '#2DD4BF', d: '#0D9488', w: '#CCFBF1', f: '#FB7185' }
    },
    w3: {
      wood: { g: '#38BDF8', l: '#BAE6FD', d: '#0369A1', t: '#6D4AFF' },
      ore:  { r: '#475569', d: '#1E293B', c: '#E879F9', w: '#FFFFFF' },
      fish: { b: '#818CF8', d: '#4338CA', w: '#E0E7FF', f: '#38BDF8' }
    }
  };

  // =========================================================================
  // 10x10 LOOT DROP ICONS (crisp dark outline)
  // =========================================================================
  var LOOT_DEFS = {
    gold: {
      pal: { y: '#F5B942', l: '#FFF07C', d: '#B45309' },
      rows: [
        '..######..',
        '.#llyyyy#.',
        '#lyyddyyy#',
        '#lyyddyyy#',
        '#lyyddyyy#',
        '#lyyyyyyd#',
        '.#yyyydd#.',
        '..######..'
      ]
    },
    wood: {
      pal: { m: '#9C6644', l: '#DDB892', d: '#5C3724' },
      rows: [
        '..........',
        '.########.',
        '#llmmmmmd#',
        '#lmmmmmm#.',
        '#llmmmddd#',
        '#dddddddd#',
        '.########.',
        '..........'
      ]
    },
    ore: {
      pal: { r: '#64748B', c: '#38BDF8', w: '#FFFFFF', d: '#334155' },
      rows: [
        '...####...',
        '..#cwrr#..',
        '.#ccrrrr#.',
        '#rrrcwrrr#',
        '#rrrccrrd#',
        '#rrrrrddd#',
        '.########.',
        '..........'
      ]
    },
    fish: {
      pal: { b: '#38BDF8', l: '#BAE6FD', d: '#0284C7', e: '#1A1625' },
      rows: [
        '..........',
        '...####...',
        '.##llbb##.',
        '#b#lbbeb#.',
        '#b#bbbbb#.',
        '.##dddd##.',
        '...####...',
        '..........'
      ]
    },
    drop: {
      pal: { p: '#A855F7', l: '#E879F9', w: '#FFFFFF', d: '#581C87' },
      rows: [
        '....##....',
        '...#wl#...',
        '..#wllp#..',
        '.#llpppp#.',
        '.#pppppd#.',
        '..#ppdd#..',
        '...####...',
        '..........'
      ]
    },
    hourglass: {
      pal: { g: '#F5B942', c: '#BAE6FD', s: '#FEF08A' },
      rows: [
        '.########.',
        '..#cccc#..',
        '..#csss#..',
        '...#ss#...',
        '...#cc#...',
        '..#ssss#..',
        '.########.',
        '..........'
      ]
    },
    star: {
      pal: { y: '#F5B942', l: '#FFF07C', w: '#FFFFFF' },
      rows: [
        '....##....',
        '...#wl#...',
        '###lyyl###',
        '.#lyyyyl#.',
        '..#yyyy#..',
        '.#yy##yy#.',
        '.##....##.',
        '..........'
      ]
    },
    card: {
      pal: { w: '#FFF8EB', y: '#F5B942', p: '#6D4AFF' },
      rows: [
        '.########.',
        '#yyyyyyyy#',
        '#ywwwwwwy#',
        '#ywppppwy#',
        '#ywppppwy#',
        '#ywwwwwwy#',
        '#yyyyyyyy#',
        '.########.'
      ]
    },
    potion: {
      pal: { c: '#E2E8F0', r: '#FF5C6C', l: '#FF9AA2', m: '#8B5E3C' },
      rows: [
        '...####...',
        '...#mm#...',
        '...#cc#...',
        '..#clrc#..',
        '.#llrrrr#.',
        '.#rrrrrr#.',
        '..######..',
        '..........'
      ]
    }
  };

  var LOOT_ALIASES = {
    coin: 'gold', coins: 'gold',
    log: 'wood', logs: 'wood',
    bar: 'ore', stone: 'ore', crystal: 'ore',
    monster_drop: 'drop', loot: 'drop', gem: 'drop',
    gold_star: 'star', stars: 'star',
    monster_card: 'card',
    brew: 'potion'
  };

  // =========================================================================
  // PUBLIC API: init()
  // =========================================================================
  function init() {
    if (initialized) return;

    // 1. Pre-render 4 heroes x 3 frames x (normal, flash)
    var hIds = ['bru', 'pip', 'murt', 'pocket'];
    var fNames = ['idle', 'walk', 'action'];
    var i, j, k;
    for (i = 0; i < hIds.length; i++) {
      var hid = hIds[i];
      heroCache[hid] = {};
      for (j = 0; j < fNames.length; j++) {
        var fn = fNames[j];
        heroCache[hid][fn] = renderMatrix(HERO_FRAMES[fn], HERO_PALETTES[hid], false);
        heroCache[hid][fn + '_flash'] = renderMatrix(HERO_FRAMES[fn], HERO_PALETTES[hid], true);
      }
    }

    // 2. Pre-render 5 Hat tiers + 5 Weapon tiers (normal & flash)
    for (i = 0; i < HAT_SPECS.length; i++) {
      hatCache[i] = renderMatrix(HAT_SPECS[i].rows, HAT_SPECS[i].pal, false);
      hatCache[i + '_flash'] = renderMatrix(HAT_SPECS[i].rows, HAT_SPECS[i].pal, true);
    }
    for (i = 0; i < WEAPON_SPECS.length; i++) {
      weaponCache[i] = renderMatrix(WEAPON_SPECS[i].rows, WEAPON_SPECS[i].pal, false);
      weaponCache[i + '_flash'] = renderMatrix(WEAPON_SPECS[i].rows, WEAPON_SPECS[i].pal, true);
    }

    // 3. Pre-render 12 Monsters & Bosses x 2 frames x (normal, flash)
    for (var mid in MONSTER_DEFS) {
      if (!Object.prototype.hasOwnProperty.call(MONSTER_DEFS, mid)) continue;
      var def = MONSTER_DEFS[mid];
      monsterCache[mid] = {
        f0: renderMatrix(def.f0, def.pal, false),
        f1: renderMatrix(def.f1, def.pal, false),
        f0_flash: renderMatrix(def.f0, def.pal, true),
        f1_flash: renderMatrix(def.f1, def.pal, true)
      };
    }

    // 4. Pre-render 3 Gathering Nodes x 3 Worlds x 2 frames
    var worlds = ['w1', 'w2', 'w3'];
    var nodes = ['wood', 'ore', 'fish'];
    for (i = 0; i < worlds.length; i++) {
      var wid = worlds[i];
      nodeCache[wid] = {};
      for (j = 0; j < nodes.length; j++) {
        var nid = nodes[j];
        var npal = WORLD_NODE_PALETTES[wid][nid];
        nodeCache[wid][nid] = [
          renderMatrix(NODE_MATRICES[nid].f0, npal, false),
          renderMatrix(NODE_MATRICES[nid].f1, npal, false)
        ];
      }
    }

    // 5. Pre-render Loot Drop Icons
    for (var lkey in LOOT_DEFS) {
      if (!Object.prototype.hasOwnProperty.call(LOOT_DEFS, lkey)) continue;
      lootCache[lkey] = renderMatrix(LOOT_DEFS[lkey].rows, LOOT_DEFS[lkey].pal, false);
    }

    initialized = true;
  }

  function normWorld(worldId, zoneId) {
    if (worldId === 'w2' || worldId === 2 || worldId === 'crumbstone') return 'w2';
    if (worldId === 'w3' || worldId === 3 || worldId === 'cloudspire') return 'w3';
    if (typeof zoneId === 'string') {
      if (zoneId.indexOf('w2') === 0) return 'w2';
      if (zoneId.indexOf('w3') === 0) return 'w3';
    }
    return 'w1';
  }

  // =========================================================================
  // PUBLIC API: drawStageBg(ctx, logW, logH, worldId, zoneId, time)
  // =========================================================================
  function drawStageBg(ctx, logW, logH, worldId, zoneId, time, task) {
    if (!initialized) init();
    ctx.imageSmoothingEnabled = false;

    var t = (time || 0) * 0.001;
    var w = Math.round(logW);
    var h = Math.round(logH);
    var wid = normWorld(worldId, zoneId);
    var groundY = Math.round(h * 0.75);
    var i, x, y;

    if (wid === 'w1') {
      // --- WORLD 1: BLUNDERWOOD MEADOWS (Sunlit MapleStory/Idleon Meadow) ---
      ctx.fillStyle = '#4FB8F5'; ctx.fillRect(0, 0, w, Math.round(h * 0.28));
      ctx.fillStyle = '#87D8FF'; ctx.fillRect(0, Math.round(h * 0.28), w, Math.round(h * 0.24));
      ctx.fillStyle = '#CBEFFF'; ctx.fillRect(0, Math.round(h * 0.52), w, groundY - Math.round(h * 0.52));

      // Warm pixel sun
      ctx.fillStyle = '#FFF07C';
      ctx.fillRect(w - 22, 8, 10, 10);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w - 20, 10, 6, 6);

      // Drifting puffy pixel clouds
      ctx.fillStyle = '#FFFFFF';
      for (i = 0; i < 3; i++) {
        var cx = Math.floor(((i * 48 + t * (3.5 + i)) % (w + 26)) - 22);
        var cy = 11 + (i % 2) * 11;
        ctx.fillRect(cx + 3, cy, 12, 4);
        ctx.fillRect(cx, cy + 3, 18, 5);
        ctx.fillStyle = '#D8F1FF';
        ctx.fillRect(cx + 1, cy + 7, 16, 1);
        ctx.fillStyle = '#FFFFFF';
      }

      // Distant rolling emerald hills
      ctx.fillStyle = '#5DC983';
      for (x = 0; x < w; x += 2) {
        var hillH = Math.round(14 + Math.sin(x * 0.055) * 6 + Math.cos(x * 0.025) * 4);
        ctx.fillRect(x, groundY - hillH, 2, hillH);
      }
      ctx.fillStyle = '#3DA668';
      for (x = 0; x < w; x += 2) {
        var hill2 = Math.round(8 + Math.sin(x * 0.085 + 1.8) * 4);
        ctx.fillRect(x, groundY - hill2, 2, hill2);
      }

      // Cozy grass platform + dirt strata
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, groundY - 1, w, 1);
      ctx.fillStyle = '#6EE787';
      ctx.fillRect(0, groundY, w, 3);
      ctx.fillStyle = '#38B06F';
      ctx.fillRect(0, groundY + 3, w, 3);
      ctx.fillStyle = '#7C4D32';
      ctx.fillRect(0, groundY + 6, w, h - groundY - 6);
      ctx.fillStyle = '#5C3724';
      for (x = 4; x < w; x += 14) {
        ctx.fillRect(x, groundY + 10, 5, 3);
        ctx.fillRect(x + 7, groundY + 17, 4, 2);
      }

      // Tiny meadow flowers & tufts
      for (x = 8; x < w - 18; x += 19) {
        ctx.fillStyle = (x % 38 === 8) ? '#FF70A6' : '#FFF07C';
        ctx.fillRect(x, groundY - 2, 2, 2);
        ctx.fillStyle = '#239B43';
        ctx.fillRect(x + 6, groundY - 2, 1, 2);
      }
    } else if (wid === 'w2') {
      // --- WORLD 2: CRUMBSTONE CANYON (Warm Golden Desert & Pyramids) ---
      ctx.fillStyle = '#F9735B'; ctx.fillRect(0, 0, w, Math.round(h * 0.25));
      ctx.fillStyle = '#FDBA74'; ctx.fillRect(0, Math.round(h * 0.25), w, Math.round(h * 0.27));
      ctx.fillStyle = '#FEF08A'; ctx.fillRect(0, Math.round(h * 0.52), w, groundY - Math.round(h * 0.52));

      // Low desert sun
      ctx.fillStyle = '#FFFBEB';
      ctx.fillRect(Math.round(w * 0.5) - 8, 16, 16, 12);

      // Distant pyramids & sandstone mesas
      ctx.fillStyle = '#C97A4A';
      for (y = 0; y < 22; y++) {
        ctx.fillRect(28 - y, groundY - 22 + y, y * 2, 1);
      }
      ctx.fillStyle = '#B45309';
      ctx.fillRect(w - 46, groundY - 18, 32, 18);
      ctx.fillRect(w - 40, groundY - 22, 20, 4);

      // Sandstone brick platform
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, groundY - 1, w, 1);
      ctx.fillStyle = '#FCD34D';
      ctx.fillRect(0, groundY, w, 3);
      ctx.fillStyle = '#D97736';
      ctx.fillRect(0, groundY + 3, w, 3);
      ctx.fillStyle = '#9E4725';
      ctx.fillRect(0, groundY + 6, w, h - groundY - 6);
      ctx.fillStyle = '#7C3218';
      for (x = 0; x < w; x += 12) {
        ctx.fillRect(x, groundY + 9, 10, 1);
        ctx.fillRect(x + 6, groundY + 15, 10, 1);
      }
    } else {
      // --- WORLD 3: CLOUDSPIRE PEAKS (Twilight Starlight & Floating Clouds) ---
      ctx.fillStyle = '#1E1B4B'; ctx.fillRect(0, 0, w, Math.round(h * 0.34));
      ctx.fillStyle = '#312E81'; ctx.fillRect(0, Math.round(h * 0.34), w, Math.round(h * 0.24));
      ctx.fillStyle = '#4338CA'; ctx.fillRect(0, Math.round(h * 0.58), w, groundY - Math.round(h * 0.58));

      // Twinkling pixel stars
      for (i = 0; i < 16; i++) {
        var sx = (i * 29 + 7) % (w - 4);
        var sy = (i * 17 + 5) % (groundY - 22);
        var bright = Math.sin(t * 3 + i * 1.7) > 0;
        ctx.fillStyle = bright ? '#FFFFFF' : '#93C5FD';
        ctx.fillRect(sx, sy, 1, 1);
      }

      // Crescent moon
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(14, 10, 8, 8);
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(17, 10, 6, 6);

      // Distant floating cloud islands
      ctx.fillStyle = '#818CF8';
      ctx.fillRect(24, groundY - 24, 24, 5);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(26, groundY - 26, 20, 3);
      ctx.fillStyle = '#818CF8';
      ctx.fillRect(w - 52, groundY - 19, 26, 5);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(w - 50, groundY - 21, 22, 3);

      // Star-marble & frost-cloud platform
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, groundY - 1, w, 1);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(0, groundY, w, 3);
      ctx.fillStyle = '#93C5FD';
      ctx.fillRect(0, groundY + 3, w, 3);
      ctx.fillStyle = '#3730A3';
      ctx.fillRect(0, groundY + 6, w, h - groundY - 6);
      ctx.fillStyle = '#6366F1';
      for (x = 6; x < w; x += 16) {
        ctx.fillRect(x, groundY + 10, 6, 2);
        ctx.fillRect(x + 8, groundY + 17, 4, 2);
      }
    }

    // Subtle glowing zone portal archway on far right
    var px = w - 13;
    var py = groundY - 18;
    var portalPulse = Math.floor(t * 4) % 2;
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(px, py, 11, 18);
    ctx.fillStyle = portalPulse ? '#38BDF8' : '#818CF8';
    ctx.fillRect(px + 2, py + 2, 7, 16);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(px + 4, py + 4, 3, 12);

    // Zone's active gathering node (animated 2-frame)
    var nodeType = ZONE_NODE_MAP[zoneId] || 'wood';
    var nodeFrame = Math.floor(t * 2) % 2;
    var nodeSprite = nodeCache[wid] && nodeCache[wid][nodeType] && nodeCache[wid][nodeType][nodeFrame];
    if (nodeSprite) {
      var nx = nodeX(w, task) - Math.floor(nodeSprite.width / 2);
      var ny = groundY - nodeSprite.height + (nodeType === 'fish' ? 4 : 1);
      // while fighting, the node sits back by the portal, dimmed, so it never merges with the monster
      if (task === 'combat') ctx.globalAlpha = 0.5;
      ctx.drawImage(nodeSprite, nx, ny);
      ctx.globalAlpha = 1;
    }
  }

  // =========================================================================
  // PUBLIC API: drawHero(ctx, x, y, heroId, frame, hatTier, weaponTier, facing, flash)
  // Anchor: (x, y) = bottom-center of hero feet
  // =========================================================================
  // x of the zone's gathering node (logical px). Combat: parked at the right (monster stands at 0.68); gather: 0.72.
  function nodeX(logW, task) {
    return Math.round(logW * (task === 'combat' ? 0.86 : 0.72));
  }

  function armorBody(hid, fn, tier, flash) {
    var key = hid + '|' + fn + '|' + tier + (flash ? '|f' : '');
    if (armorCache[key]) return armorCache[key];
    var pal = {}, base = HERO_PALETTES[hid], ap = ARMOR_PALS[tier], k;
    for (k in base) pal[k] = base[k];
    for (k in ap) pal[k] = ap[k];
    var c = renderMatrix(HERO_FRAMES[fn], pal, flash);
    // tier>=3: shoulder-guard pixels (trim colour) so the upgrade reads even at 3x
    if (!flash && tier >= 3) {
      var g = c.getContext('2d'); g.fillStyle = ap.b;
      g.fillRect(2, 9, 1, 1); g.fillRect(13, 9, 1, 1);
    }
    return (armorCache[key] = c);
  }
  function toolSprite(kind, tier, flash) {
    var key = kind + '|' + tier + (flash ? '|f' : '');
    if (toolCache[key]) return toolCache[key];
    return (toolCache[key] = renderMatrix(TOOL_ROWS[kind] || TOOL_ROWS.wood, TOOL_PALS[tier], flash));
  }

  function normHeroFrame(frame) {
    if (frame === 'walk' || frame === 1) return 'walk';
    if (frame === 'action' || frame === 'attack' || frame === 2) return 'action';
    return 'idle';
  }

  function clampTier(t) {
    var n = parseInt(t, 10);
    if (isNaN(n) || n < 0) return 0;
    if (n > 4) return 4;
    return n;
  }

  function drawHero(ctx, x, y, heroId, frame, hatTier, weaponTier, facing, flash, armorTier, toolTier, gatherKind) {
    if (!initialized) init();
    ctx.imageSmoothingEnabled = false;

    var hid = heroCache[heroId] ? heroId : 'bru';
    var fn = normHeroFrame(frame);
    var suffix = flash ? '_flash' : '';
    var aTier = clampTier(armorTier);
    var body = aTier > 0 ? armorBody(hid, fn, aTier, !!flash) : heroCache[hid][fn + suffix];
    var gather = (gatherKind === 'wood' || gatherKind === 'ore' || gatherKind === 'fish') ? gatherKind : null;
    var hTier = clampTier(hatTier);
    var wTier = clampTier(weaponTier);
    var hat = hatCache[hTier + suffix];
    var wep = weaponCache[wTier + suffix];
    var flip = (facing !== undefined && facing < 0);

    var bx = Math.round(x);
    var by = Math.round(y);

    // Subtle ground shadow
    ctx.fillStyle = 'rgba(26, 22, 37, 0.35)';
    ctx.fillRect(bx - 5, by - 1, 10, 2);

    ctx.save();
    ctx.translate(bx, by);
    if (flip) ctx.scale(-1, 1);

    // Layer 0: Base chibi hero body (16x16)
    ctx.drawImage(body, -8, -16);

    // Layer 1: Hat/Helm overlay (aligned to head top, slight lean on action)
    var hatX = fn === 'action' ? -7 : -8;
    ctx.drawImage(hat, hatX, -18);

    // Layer 2: Held Weapon/Tool overlay (swings forward on action frame!)
    if (gather) {
      var tl = toolSprite(gather, clampTier(toolTier), !!flash);
      ctx.drawImage(tl, fn === 'action' ? 5 : 3, fn === 'action' ? -13 : (fn === 'walk' ? -13 : -12));
    } else if (fn === 'action') {
      ctx.drawImage(wep, 5, -13);
      // Layer 3: Crisp pixel slash/spark arc on action frame
      ctx.fillStyle = flash ? '#FFFFFF' : (wTier >= 4 ? '#E879F9' : (wTier >= 3 ? '#FFF07C' : '#FFFFFF'));
      ctx.fillRect(11, -13, 2, 2);
      ctx.fillRect(12, -11, 2, 4);
      ctx.fillRect(10, -7, 2, 2);
    } else {
      var bobY = fn === 'walk' ? -13 : -12;
      ctx.drawImage(wep, 3, bobY);
    }

    ctx.restore();
  }

  // =========================================================================
  // PUBLIC API: drawMonster(ctx, x, y, monsterId, frame, facing, flash)
  // Anchor: (x, y) = bottom-center of monster
  // =========================================================================
  function drawMonster(ctx, x, y, monsterId, frame, facing, flash) {
    if (!initialized) init();
    ctx.imageSmoothingEnabled = false;

    var entry = monsterCache[monsterId] || monsterCache.bored_bean;
    var fKey = (Math.floor(frame || 0) % 2 === 0 ? 'f0' : 'f1') + (flash ? '_flash' : '');
    var sp = entry[fKey];
    var flip = (facing !== undefined && facing < 0);

    var bx = Math.round(x);
    var by = Math.round(y);
    var halfW = Math.floor(sp.width / 2);

    // Ground shadow
    ctx.fillStyle = 'rgba(26, 22, 37, 0.35)';
    ctx.fillRect(bx - Math.floor(halfW * 0.7), by - 1, Math.floor(sp.width * 0.7), 2);

    ctx.save();
    ctx.translate(bx, by);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(sp, -halfW, -sp.height);
    ctx.restore();
  }

  // =========================================================================
  // PUBLIC API: drawLoot(ctx, x, y, lootKey)
  // Anchor: (x, y) = bottom-center of 10x10 loot icon
  // =========================================================================
  function drawLoot(ctx, x, y, lootKey) {
    if (!initialized) init();
    ctx.imageSmoothingEnabled = false;

    var key = lootCache[lootKey] ? lootKey : (LOOT_ALIASES[lootKey] || 'gold');
    var sp = lootCache[key] || lootCache.gold;
    var bx = Math.round(x);
    var by = Math.round(y);

    ctx.fillStyle = 'rgba(26, 22, 37, 0.30)';
    ctx.fillRect(bx - 3, by - 1, 6, 1);
    ctx.drawImage(sp, bx - Math.floor(sp.width / 2), by - sp.height);
  }

  // =========================================================================
  // PUBLIC API: getPortraitDataUrl(heroId, hatTier, weaponTier)
  // Returns cached crisp 3x (48x48) PNG data URL for Hero Strip & UI cards
  // =========================================================================
  function getPortraitDataUrl(heroId, hatTier, weaponTier, armorTier, toolTier, gatherKind) {
    if (!initialized) init();
    var hid = heroCache[heroId] ? heroId : 'bru';
    var hTier = clampTier(hatTier);
    var wTier = clampTier(weaponTier);
    var aT = clampTier(armorTier), tT = clampTier(toolTier);
    var gk = (gatherKind === 'wood' || gatherKind === 'ore' || gatherKind === 'fish') ? gatherKind : '';
    var cacheKey = hid + '|' + hTier + '|' + wTier + '|' + aT + '|' + (gk ? gk + tT : '-');
    if (portraitCache[cacheKey]) return portraitCache[cacheKey];

    // Compose at crisp 16x16 logical first, then scale integer 3x -> 48x48
    var mini = document.createElement('canvas');
    mini.width = 20;
    mini.height = 20;
    var mctx = mini.getContext('2d');
    mctx.imageSmoothingEnabled = false;
    drawHero(mctx, 9, 19, hid, 'idle', hTier, wTier, 1, false, aT, tT, gk);

    var out = document.createElement('canvas');
    out.width = 60;
    out.height = 60;
    var octx = out.getContext('2d');
    octx.imageSmoothingEnabled = false;
    octx.drawImage(mini, 0, 0, 60, 60);

    var url = out.toDataURL ? out.toDataURL('image/png') : '';
    portraitCache[cacheKey] = url;
    return url;
  }

  window.GSH.Art = {
    init: init,
    drawStageBg: drawStageBg,
    drawHero: drawHero,
    drawMonster: drawMonster,
    drawLoot: drawLoot,
    getPortraitDataUrl: getPortraitDataUrl,
    nodeX: nodeX
  };
})();
