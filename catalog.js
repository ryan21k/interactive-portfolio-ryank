const tracks=[
  [
    "Classic PT2",
    "Drake",
    "https://music.apple.com/us/album/classic-pt2/6818209777?i=6818209993&uo=4",
    "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/31/1f/57/311f5776-9efe-697e-08b5-6450aeef8f48/mzaf_9933267362891157830.plus.aac.p.m4a"
  ],
  [
    "DEEP in my bag",
    "Premo Rice",
    "https://music.apple.com/us/album/deep-in-my-bag/1710038576?i=1710039055&uo=4",
    "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/57/e9/d9/57e9d9cb-287d-48e6-6176-277ef8b26b0a/mzaf_7078767986512423730.plus.aac.p.m4a"
  ],
  [
    "Burning Bridges",
    "Drake",
    "https://music.apple.com/us/album/burning-bridges/6769649287?i=6769649581&uo=4",
    "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/22/5a/a1/225aa1db-fdbe-9549-a9d1-741e253568ce/mzaf_6702884269955774001.plus.aac.p.m4a"
  ],
  [
    "NOBLE",
    "F3miii",
    "https://music.apple.com/us/album/noble/1878172174?i=1878172181&uo=4",
    "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d6/bd/11/d6bd11b0-1a8e-5e70-09a4-53297b5a6c22/mzaf_338451322152082730.plus.aac.p.m4a"
  ],
  [
    "butterflies.",
    "Brent Faiyaz",
    "https://music.apple.com/us/album/butterflies/1867923697?i=1867923703&uo=4",
    "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b3/b2/19/b3b2199f-0ea9-593f-c12d-d8981c7567f0/mzaf_4821287240626472516.plus.aac.p.m4a"
  ]
]
const albums=[
  [
    "Drake",
    "Take Care (Deluxe Version)",
    "https://music.apple.com/us/album/take-care-deluxe-version/1440745498?uo=4",
    "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/d2/53/62/d2536245-b94c-b3fd-7168-9512f655f6d4/00602527899091.rgb.jpg/300x300bb.jpg"
  ],
  [
    "Drake",
    "Views",
    "https://music.apple.com/us/album/views/1440842556?uo=4",
    "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/95/f5/87/95f587f7-21c3-d5f9-d81a-4350f9caa020/16UMGIM27643.rgb.jpg/300x300bb.jpg"
  ],
  [
    "Brent Faiyaz",
    "WASTELAND",
    "https://music.apple.com/us/album/wasteland/1631016123?uo=4",
    "https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/30/1b/30/301b30ef-9bb5-8fbd-6bdc-30552aefd0c6/8DrDvnuaSqqztj1vOGwY_Wasteland-Final6.jpg/300x300bb.jpg"
  ],
  [
    "Brent Faiyaz",
    "Icon",
    "https://music.apple.com/us/album/icon/1867923697?uo=4",
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/89/83/6e/89836e4d-f67d-cc37-8ca9-b0e7c96f10ff/199976295487.png/300x300bb.jpg"
  ],
  [
    "Travis Scott",
    "ASTROWORLD",
    "https://music.apple.com/us/album/astroworld/1421658111?uo=4",
    "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/e7/49/8f/e7498f65-df8f-bead-d6e3-2a8d4d642a79/886447235317.jpg/300x300bb.jpg"
  ],
  [
    "Travis Scott",
    "Rodeo",
    "https://music.apple.com/us/album/rodeo/1456179762?uo=4",
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/6d/fb/f1/6dfbf17d-4032-f585-35ad-f3f9b6859cd9/886445460421.jpg/300x300bb.jpg"
  ],
  [
    "Don Toliver",
    "OCTANE",
    "https://music.apple.com/us/album/octane/1873328276?uo=4",
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/00/c1/dd/00c1dd09-3f86-7288-01dc-63b9f4262f57/075679599377.jpg/300x300bb.jpg"
  ],
  [
    "Don Toliver",
    "HARDSTONE PSYCHO",
    "https://music.apple.com/us/album/hardstone-psycho/1752793935?uo=4",
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/44/de/bf/44debf50-b8c0-85b7-0ac9-1f5acfc3e138/075679660763.jpg/300x300bb.jpg"
  ],
  [
    "Future",
    "DS2 (Deluxe)",
    "https://music.apple.com/us/album/ds2-deluxe/1017125737?uo=4",
    "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/21/01/d0/2101d0ef-079a-974e-317a-780275f8c269/886445328547.jpg/300x300bb.jpg"
  ],
  [
    "Future",
    "I NEVER LIKED YOU",
    "https://music.apple.com/us/album/i-never-liked-you/1621610722?uo=4",
    "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/c8/4c/fa/c84cfa03-1916-89f1-5362-03425fbe2ff9/196589073709.jpg/300x300bb.jpg"
  ]
]
// Optional full-length audio files in the same order as the Top Five wall.
// Replace null with a quoted path such as 'music/1.mp3' for a track you can share.
const fullTracks=[null,null,null,null,null]
