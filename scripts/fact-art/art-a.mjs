import { person, mini, train, trainFront, eagle, clock, doorway, bricks, bird, sun, tree, waves } from './parts.mjs'

// Each picture shows the main subject of its fact. Keep the subject inside
// columns 3-28: narrow cards crop the edges.
export default {
  // 130 tiny bronze figures
  '14-st-8-av-more-than-130-tiny-bronze': (p) => {
    p.speckle('c', 'e', 0.15)
    const at = [[4, 4], [10, 2], [16, 5], [22, 3], [7, 13], [13, 12], [19, 14], [25, 12]]
    at.forEach(([x, y], i) => person(p, x, y, i % 2 ? 'a' : 'n', i % 3 ? 'n' : 'd', 'a', 'n'))
    p.hline(0, 22, 32, 'n').hline(0, 23, 32, 'd')
  },
  // alligator out of a manhole, man with money-bag head
  '14-st-8-av-an-alligator-is-climbing-out': (p) => {
    p.speckle('w', 'c', 0.2)
    p.rect(0, 19, 32, 5, 's').speckle('s', 'g', 0.15)
    p.rect(3, 18, 12, 2, 'k').hline(4, 17, 10, 'g')
    p.spr(3, 9, [
      '......GGGG..',
      '.....GGkGGGGGG',
      '....GGGGGGGwGw',
      '...GGGGGGGGGGG',
      '..GGGmGGm.....',
      '..GGGGGG......',
      '..GmGGG.......',
      '..GGGG........',
    ])
    // money-bag man
    p.spr(20, 3, [
      '..aa..',
      '.aaaa.',
      'aa$$aa',
      'aa$$aa',
      '.aaaa.',
    ], { $: 'G' })
    person(p, 20, 8, 'n', 'd', 'a', 'a')
    p.set(18, 11, 'n').set(17, 12, 'n')
  },
  // money-bag heads mocking Boss Tweed
  '14-st-8-av-those-money-bag-heads-mock': (p) => {
    p.speckle('c', 'e', 0.2)
    p.spr(8, 1, [
      '.....kk.....',
      '....kaak....',
      '.....aa.....',
      '...aaaaaa...',
      '..aaaaaaaa..',
      '.aaaaGGaaaa.',
      '.aaaGaaaaaa.',
      '.aaaaGGaaaa.',
      '.aaaaaaGaaa.',
      '.aaaGGGaaaa.',
      '..aaaaaaaa..',
      '...aaaaaa...',
    ])
    p.rect(9, 13, 10, 8, 'k').rect(13, 13, 2, 6, 'w').set(14, 14, 'R')
    p.rect(7, 14, 2, 6, 'k').rect(19, 14, 2, 6, 'k')
    p.hline(0, 22, 32, 'n')
  },
  // figures carrying giant tools
  '14-st-8-av-some-figures-carry-giant-tools': (p) => {
    p.speckle('w', 'i', 0.12)
    person(p, 8, 12, 'n', 'd', 'a', 'n')
    person(p, 19, 12, 'n', 'd', 'a', 'n')
    // giant wrench on shoulders
    p.spr(4, 7, [
      'gg..........................',
      'g.g.........................',
      'gggggggggggggggggggggggg.gg.',
      'g.g.....................ggg.',
      'gg.......................g..',
    ].map((r) => r.slice(0, 26)))
    p.hline(0, 22, 32, 's')
  },
  // totem pole of body parts = telephone
  '14-st-8-av-one-totem-pole-of-body': (p) => {
    p.speckle('c', 'e', 0.15)
    p.spr(12, 1, [
      '..aaaa..',
      '.akaaka.',
      '.aaaaaa.',
      '..aRRa..',
      '...aa...',
      '.aa..aa.',
      'aaaaaaaa',
      '..aaaa..',
      '.aaaaaa.',
      '..akka..',
      '...aa...',
      '..aaaa..',
      '.aa..aa.',
      '.aa..aa.',
      '.aa..aa.',
      'aaa..aaa',
    ], { a: 'n' })
    // telephone
    p.spr(22, 14, [
      'kkkkkk',
      'k....k',
      '.kkkk.',
      'kkkkkk',
      'kk..kk',
      'kkkkkk',
    ])
    p.hline(0, 21, 32, 'd')
  },
  // follow the red frames
  '14-st-union-sq-follow-the-red-frames-each': (p) => {
    p.speckle('w', 'c', 0.2)
    p.frame(3, 4, 10, 10, 'R').frame(4, 5, 8, 8, 'R')
    p.rect(5, 6, 6, 6, 'e').speckle('e', 't', 0.4)
    p.frame(18, 9, 11, 9, 'R').frame(19, 10, 9, 7, 'R')
    p.rect(20, 11, 7, 5, 'g').speckle('g', 's', 0.3)
    p.line(13, 9, 17, 12, 'R').set(16, 12, 'R').set(17, 11, 'R')
  },
  // terra cotta eagles 1904
  '14-st-union-sq-these-terra-cotta-eagles-date': (p) => {
    p.speckle('w', 'c', 0.15)
    p.rect(0, 0, 32, 3, 'b').hline(0, 3, 32, 't')
    eagle(p, 8, 4, 'r', 'n')
    p.rect(7, 14, 18, 7, 'n')
    p.textCenter(15, '1904', 'c')
    p.hline(0, 21, 32, 't').rect(0, 22, 32, 2, 'b')
  },
  // sealed platform behind windows
  '14-st-union-sq-there-s-a-sealed-platform': (p) => {
    p.speckle('w', 'c', 0.2)
    for (const x of [4, 13, 22]) {
      p.rect(x, 5, 7, 10, 'g')
      p.rect(x + 1, 6, 5, 8, 'b')
      p.vline(x + 3, 6, 8, 'g').hline(x + 1, 9, 5, 'g')
      p.set(x + 1, 13, 'l').set(x + 2, 12, 'l')
    }
    p.rect(0, 18, 32, 2, 'G').rect(0, 20, 32, 4, 's')
  },
  // gap fillers slide across the gap
  '14-st-union-sq-the-platform-reaches-out-to': (p) => {
    p.rect(0, 0, 32, 24, 'k')
    train(p, 2, 3, 28, 'i', 'g')
    p.rect(0, 14, 32, 10, 'g').speckle('g', 'i', 0.1)
    p.hline(0, 14, 32, 'y')
    for (let x = 4; x < 28; x += 6) p.rect(x, 12, 5, 2, 'i').hline(x, 12, 5, 'g')
    p.spr(13, 16, ['.y.', 'yyy', '.y.', '.y.'])
  },
  // park raised 4 feet
  '14-st-union-sq-the-park-upstairs-was-raised': (p) => {
    p.rect(0, 0, 32, 9, 'l')
    p.rect(0, 9, 32, 3, 'm').speckle('m', 'G', 0.3)
    tree(p, 7, 4, 3, 'G')
    tree(p, 22, 5, 2, 'G')
    p.rect(0, 12, 32, 12, 'n').speckle('n', 'd', 0.2)
    p.rect(3, 14, 26, 8, 'k').rect(4, 15, 24, 6, 'w').hline(4, 19, 24, 'G')
    train(p, 6, 15, 18, 'i')
    p.spr(29, 6, ['.y.', 'yyy', 'y.y'].map((r) => r)).vline(30, 9, 3, 'y')
  },
  // grand Penn Station melting
  '34-st-penn-station-the-grand-old-penn-station': (p) => {
    p.rect(0, 0, 32, 24, 'l')
    p.rect(3, 4, 26, 3, 'e').rect(4, 7, 24, 9, 'c')
    for (let x = 5; x < 28; x += 3) p.vline(x, 7, 9, 'e')
    p.hline(3, 3, 26, 't')
    // melting drips
    for (const [x, h] of [[5, 4], [8, 6], [11, 3], [14, 7], [17, 4], [20, 6], [23, 3], [26, 5]]) p.vline(x, 16, h, 'c')
    p.rect(0, 22, 32, 2, 'g')
  },
  // clock 10/28/63
  '34-st-penn-station-this-clock-shows-the-day': (p) => {
    p.rect(0, 0, 32, 24, 'b')
    clock(p, 16, 6, 5, 'w', 'a', 'k', [-1, 0], [0, -1])
    p.rect(6, 12, 20, 12, 'k')
    p.textCenter(13, '10/28', 'y').textCenter(19, '63', 'y')
  },
  // X in the stair railings
  '34-st-penn-station-look-for-an-x-in': (p) => {
    p.speckle('w', 'c', 0.15)
    for (let i = 0; i < 6; i++) p.rect(4 + i * 4, 18 - i * 3, 4, 3 + i * 3, 'g')
    p.line(3, 13, 25, 0, 'k').line(3, 14, 25, 1, 'k')
    p.line(8, 8, 16, 16, 'R').line(16, 8, 8, 16, 'R').line(9, 8, 17, 16, 'R').line(17, 8, 9, 16, 'R')
  },
  // commuter pulled into a circus
  '34-st-penn-station-a-commuter-gets-pulled-into': (p) => {
    p.rect(0, 0, 32, 24, 'y')
    for (let x = 0; x < 32; x += 4) p.rect(x, 0, 2, 10, 'R')
    p.spr(0, 10, ['RRyyRRyyRRyyRRyyRRyyRRyyRRyyRRyy'.slice(0, 32)])
    p.rect(0, 11, 32, 13, 'v').speckle('v', 'b', 0.2)
    person(p, 13, 12, 's', 'k', 'h', 'd')
    p.rect(19, 16, 3, 4, 'n')
    p.spr(4, 13, ['.RR.', 'RwwR', 'RkkR', '.RR.', '..R.', '.RRR'])
    p.spr(24, 13, ['.oo.', 'okko', 'oooo', '.oo.', 'o..o'])
  },
  // lions by the Hudson
  '34-st-penn-station-lions-are-lounging-by-the': (p) => {
    p.rect(0, 0, 32, 12, 'l').rect(0, 12, 32, 4, 'B')
    p.speckle('B', 'b', 0.25)
    p.rect(0, 16, 32, 8, 'm').speckle('m', 'G', 0.2)
    p.spr(6, 11, [
      '.oooo...........',
      'oaaaao..........',
      'oakaka..........',
      'oaaaaaaaaaaaaa..',
      '.oaaaaaaaaaaaaaa',
      '..aaaaaaaaaaaaa.',
      '..aa.aa...aa.aa.',
    ])
    sun(p, 26, 4, 2)
  },
  // caped superheroes overhead
  '1-av-caped-superheroes-are-flying-over-your-head': (p) => {
    p.rect(0, 0, 32, 24, 'l').speckle('l', 'w', 0.08)
    const hero = ['RR.......', 'RRRhh....', '.RBBBBBhh', '..BBBBB..', '..bb.bb..']
    p.spr(3, 4, hero)
    p.spr(17, 11, hero, { R: 'y', B: 'G', b: 'G' })
    p.spr(6, 17, hero, { R: 'v', B: 'R', b: 'd' })
  },
  // sun, moon, dancers
  'bedford-av-the-sun-the-moon-and-a-crowd': (p) => {
    p.rect(0, 0, 16, 24, 'l').rect(16, 0, 16, 24, 'b')
    sun(p, 8, 5, 3)
    p.disc(24, 5, 3, 'c').disc(25, 4, 3, 'b')
    for (const [x, c] of [[3, 'R'], [9, 'o'], [15, 'v'], [21, 'G'], [27, 'p']]) {
      p.spr(x, 13, ['F.F.F', '.SSS.', '..S..', '.S.S.', 'P...P'], { F: 'h', S: c, P: 's' })
    }
    p.rect(0, 20, 32, 4, 'd')
  },
  // wild birds
  '14-st-6-av-six-mosaics-here-are-full': (p) => {
    p.rect(0, 0, 32, 24, 'c').speckle('c', 'w', 0.2)
    p.line(0, 15, 31, 12, 'n').line(0, 16, 31, 13, 'n')
    bird(p, 4, 11, 'R', 'k', 'y')
    bird(p, 12, 10, 'B', 'b', 'o')
    bird(p, 21, 9, 'y', 'k', 'o')
    bird(p, 7, 3, 'g', 's', 'y')
    bird(p, 18, 2, 'G', 'b', 'y')
    p.rect(0, 20, 32, 4, 'G').speckle('G', 'm', 0.3)
  },
  // forest canopy with a map
  'myrtle-wyckoff-avs-look-up-there-s-a-forest': (p) => {
    p.rect(0, 0, 32, 24, 'G').speckle('G', 'm', 0.3).speckle('G', 'q', 0.15)
    p.disc(16, 12, 7, 'c')
    p.ring(16, 12, 7, 'n')
    p.line(12, 8, 18, 16, 'B').line(19, 7, 14, 15, 'B')
    p.rect(13, 10, 2, 2, 'R').rect(18, 13, 2, 2, 'y')
    p.set(20, 9, 'G').set(11, 14, 'G')
  },
  // morning vs evening
  'new-lots-av-the-manhattan-side-shows-morning-scenes': (p) => {
    p.rect(0, 0, 16, 24, 'p').rect(0, 12, 16, 12, 'l')
    p.rect(16, 0, 16, 24, 'v').rect(16, 12, 16, 12, 'b')
    sun(p, 8, 8, 3, 'y', 'o')
    p.disc(24, 6, 2, 'c')
    for (const [x, h] of [[1, 6], [5, 9], [10, 5], [17, 7], [21, 10], [26, 6]]) {
      p.rect(x, 20 - h, 4, h + 4, x < 16 ? 'e' : 'k')
      p.set(x + 1, 21 - h, x < 16 ? 'w' : 'y').set(x + 2, 23 - h, x < 16 ? 'w' : 'y')
    }
  },
  // computers ran the trains 2009
  'on-the-l-this-was-the-first-subway-line': (p) => {
    p.rect(0, 0, 32, 24, 'g')
    p.rect(5, 2, 22, 14, 'i').rect(7, 4, 18, 10, 'k')
    p.hline(8, 6, 6, 'm').hline(8, 8, 10, 'm').hline(8, 10, 4, 'm').hline(13, 10, 7, 'm')
    p.rect(13, 16, 6, 2, 'i').rect(9, 18, 14, 2, 'i')
    p.rect(0, 21, 32, 3, 's')
  },
  // countdown clock
  'on-the-l-the-countdown-clock-started-here-the': (p) => {
    p.rect(0, 0, 32, 24, 's')
    p.vline(9, 0, 4, 'g').vline(22, 0, 4, 'g')
    p.rect(2, 4, 28, 16, 'k').frame(2, 4, 28, 16, 'g')
    p.disc(9, 8, 3, 'g').text(8, 6, 'L', 'w')
    p.text(17, 6, '2M', 'o')
    p.disc(9, 15, 3, 'g').text(8, 13, 'L', 'w')
    p.text(17, 13, '9M', 'o')
  },
  // into Queens and back: border line
  'halsey-st-you-just-slipped-into-queens-the-l': (p) => {
    p.rect(0, 0, 32, 24, 'c').rect(16, 0, 16, 24, 'm')
    for (let y = 0; y < 24; y += 3) p.vline(16, y, 2, 'k')
    p.text(5, 3, 'BK', 'n').text(19, 3, 'QNS', 'G')
    p.line(2, 18, 14, 18, 'g').line(14, 18, 18, 14, 'g').line(18, 14, 22, 14, 'g').line(22, 14, 26, 18, 'g').line(26, 18, 31, 18, 'g')
    for (const x of [3, 9, 20, 28]) p.disc(x, x < 16 || x > 25 ? 18 : 14, 1, 'w').ring(x, x < 16 || x > 25 ? 18 : 14, 1, 'k')
  },
  // potluck on the train
  'on-the-l-riders-hold-a-potluck-on-this': (p) => {
    p.rect(0, 0, 32, 24, 'i')
    for (let x = 2; x < 30; x += 7) p.rect(x, 2, 5, 4, 'l')
    p.rect(0, 9, 32, 2, 'o')
    p.rect(4, 14, 24, 2, 'n').vline(6, 16, 6, 'n').vline(25, 16, 6, 'n')
    p.spr(5, 10, ['.nnnnn.', 'nnaannn', '.nnnnn.', '..yy...'].map((r) => r), { a: 'a' })
    p.spr(5, 10, ['..oo..', '.oooo.', 'oooooo', '.iiii.'])
    p.spr(14, 11, ['.RRR.', 'RRRRR', 'iiiii'])
    p.spr(21, 11, ['.yyy.', 'yaaay', 'wwwww'])
    p.rect(0, 22, 32, 2, 'g')
  },
  // entrance inside a car dealership
  'bushwick-av-aberdeen-st-this-station-s-only-entrance': (p) => {
    p.rect(0, 0, 32, 24, 'l')
    p.rect(1, 4, 30, 18, 'i').rect(1, 1, 30, 7, 'R')
    p.textCenter(2, 'AUTO', 'w')
    p.rect(3, 9, 15, 7, 'w')
    p.spr(4, 10, ['...BBBBB....', '..BlllllB...', 'BBBBBBBBBBB.', 'BBBBBBBBBBBB', '.kk.....kk..'])
    p.rect(19, 9, 8, 13, 'k').disc(23, 7, 1, 'G')
    p.hline(19, 13, 8, 'y').hline(19, 17, 8, 'y')
    p.rect(0, 22, 32, 2, 's')
  },
  // hats of Mark Twain
  '23-st-those-hats-belonged-to-people-like-mark': (p) => {
    p.speckle('w', 'c', 0.2)
    p.spr(3, 5, ['..kkkk..', '..kkkk..', '..kkkk..', '..RRRR..', 'kkkkkkkk'])
    p.spr(13, 7, ['..nnnn..', '.nnnnnn.', '.nddddn.', 'nnnnnnnn'])
    p.spr(23, 6, ['...ww...', '..wwww..', '.wwwwww.', 'BBBBBBBB', 'wwwwwwww'], { w: 'e' })
    p.spr(8, 15, ['..ppp...', '.ppppp..', 'pppppppy', '.vvvvvv.'])
    p.spr(18, 15, ['.ggggg..', 'ggggggg.', 'gsssssg.', 'ggggggggg'])
  },
  // robot-people, toy district
  '28-st-robot-people-live-on-these-walls-a': (p) => {
    p.speckle('w', 'c', 0.15)
    const bot = ['...g...', '.iiiii.', '.iRiRi.', '.iiiii.', '.issi..', 'BBBBBBB', 'B.BBB.B', 'i.BBB.i', '..B.B..', '..g.g..', '.gg.gg.']
    p.spr(5, 6, bot)
    p.spr(18, 6, bot, { B: 'R', R: 'y' })
    p.hline(0, 18, 32, 'g')
  },
}
