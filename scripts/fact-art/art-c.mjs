import { person, mini, train, trainFront, eagle, clock, doorway, bricks, bird, sun, tree, waves } from './parts.mjs'

export default {
  // 1% for public art
  'any-station-a-1982-law-set-aside-1-of': (p) => {
    p.rect(0, 0, 32, 24, 'y')
    p.rect(4, 4, 24, 16, 'w').frame(4, 4, 24, 16, 'k')
    p.text(10, 7, '1%', 'k')
    p.rect(8, 14, 3, 3, 'R').rect(12, 14, 3, 3, 'B').rect(16, 14, 3, 3, 'G').rect(20, 14, 3, 3, 'o')
  },
  // the biggest museum, 300+ works
  'any-station-you-re-in-one-of-the-city': (p) => {
    p.rect(0, 0, 32, 24, 'c')
    p.spr(4, 1, ['...........kk...........', '........kkkkkkkk........', '....kkkkkkkkkkkkkkkk....', 'kkkkkkkkkkkkkkkkkkkkkkkk'], { k: 'g' })
    for (let x = 5; x < 28; x += 4) p.rect(x, 5, 2, 14, 'i')
    p.rect(3, 19, 26, 2, 'g').rect(1, 21, 30, 3, 's')
    p.rect(9, 8, 3, 3, 'R').rect(17, 9, 3, 3, 'B').rect(13, 13, 3, 3, 'y').rect(21, 14, 3, 3, 'G')
  },
  // musicians audition
  'any-station-some-musicians-down-here-had-to-audition': (p) => {
    p.rect(0, 0, 32, 24, 's')
    p.disc(16, 2, 9, 'y').disc(16, 1, 6, 'c')
    p.rect(0, 0, 32, 1, 'k')
    person(p, 13, 9, 'R', 'k')
    // guitar
    p.spr(10, 12, ['..........n', '.........n.', 'aa......n..', 'aaa..nnn...', '.aaann.....', 'aaaa.......', '.aa........'].map((r) => r.slice(0, 11)))
    p.rect(0, 19, 32, 5, 'n').speckle('n', 'd', 0.2)
    p.disc(25, 20, 2, 'k').set(25, 19, 'a')
  },
  // tile, bronze, steel, glass
  'any-station-subway-art-is-mostly-tile-bronze-steel': (p) => {
    p.rect(0, 0, 32, 24, 'k')
    p.rect(2, 2, 13, 9, 'w').speckle('w', 'B', 0.3)
    for (let i = 2; i < 15; i += 3) p.vline(i, 2, 9, 'i')
    p.rect(17, 2, 13, 9, 'a').speckle('a', 'n', 0.2)
    p.rect(2, 13, 13, 9, 'i').speckle('i', 'g', 0.3)
    p.rect(17, 13, 13, 9, 'l').speckle('l', 'q', 0.3).line(18, 20, 28, 14, 'w')
  },
  // birthday Oct 27 1904
  'any-station-the-subway-s-birthday-is-october-27': (p) => {
    p.rect(0, 0, 32, 24, 'p')
    p.rect(6, 12, 20, 9, 'c').hline(6, 12, 20, 'w').hline(6, 15, 20, 'R').hline(6, 18, 20, 'R')
    for (const x of [10, 16, 22]) p.vline(x, 8, 4, ['B', 'G', 'y'][(x - 10) / 6]).set(x, 7, 'o')
    p.rect(4, 21, 24, 2, 'g')
    p.text(4, 1, '1904', 'w')
  },
  // Chrysler Building's own door
  'grand-central-42-st-the-chrysler-building-has-its': (p) => {
    p.rect(0, 0, 32, 24, 'l')
    p.spr(10, 0, [
      '......i.....',
      '......i.....',
      '.....iii....',
      '....iikii...',
      '....ikiki...',
      '...iiiiiii..',
      '...ikikiki..',
      '..iiiiiiiii.',
      '..ikkikkikk.',
    ])
    p.rect(11, 9, 11, 15, 'g')
    for (let y = 10; y < 20; y += 2) for (let x = 12; x < 22; x += 2) p.set(x, y, 'l')
    p.rect(14, 19, 5, 5, 'a').rect(15, 20, 3, 4, 'k')
  },
  // blocked door to the Knickerbocker Hotel
  'times-sq-42-st-there-s-a-blocked-off': (p) => {
    p.speckle('w', 'c', 0.2)
    p.rect(4, 0, 24, 7, 'b')
    p.textCenter(1, 'KNICK', 'a')
    doorway(p, 9, 7, 14, 17, 'a', 'g')
    bricks(p, 11, 10, 10, 14, 'g', 's')
  },
  // sealed doorway into Clinton Hall
  'astor-pl-a-sealed-doorway-here-used-to-open': (p) => {
    p.rect(0, 0, 32, 24, 'c').speckle('c', 'e', 0.2)
    p.rect(0, 0, 32, 2, 'G')
    doorway(p, 8, 4, 16, 20, 'G', 'r')
    bricks(p, 10, 7, 12, 17, 'r', 'e')
    p.rect(12, 4, 8, 2, 'G')
  },
  // Clermont steamboat
  'fulton-st-the-steamboat-on-the-wall-is-the': (p) => {
    p.rect(0, 0, 32, 15, 'l')
    p.spr(4, 1, ['.gg.', 'gggg', '.gg.'])
    p.spr(2, 3, ['.gg..', 'ggggg'])
    p.rect(8, 4, 2, 7, 'k')
    p.vline(18, 1, 10, 'n').rect(15, 2, 7, 6, 'w')
    p.rect(3, 11, 25, 3, 'n').rect(4, 14, 23, 1, 'd').rect(5, 10, 18, 1, 'R')
    p.disc(23, 11, 3, 'd').ring(23, 11, 3, 'n')
    waves(p, 15, 'B', 'l')
  },
  // sailing ships for Columbus
  '59-st-columbus-circle-spot-the-little-sailing-ships': (p) => {
    p.rect(0, 0, 32, 24, 'l')
    const ship = ['....w....', '...ww.R..', '..www.ww.', '.wwww.www', '...n.n...', 'nnnnnnnnn', '.nnnnnnn.']
    p.spr(3, 6, ship)
    p.spr(18, 3, ship.map((r) => r), { w: 'c' })
    p.spr(14, 12, ship, { w: 'e', R: 'y' })
    waves(p, 18, 'B', 'w', 1)
  },
  // gloomy commuter poem
  'times-sq-42-st-look-up-for-a-gloomy': (p) => {
    p.rect(0, 0, 32, 24, 's')
    for (let x = 0; x < 32; x += 6) p.vline(x, 0, 24, 'g')
    p.rect(0, 0, 32, 3, 'k')
    for (const [y, w] of [[5, 22], [8, 18], [11, 24], [14, 14]]) p.hline(4, y, w, 'w')
    p.spr(20, 15, ['.lll.', 'lllll', '.l.l.', 'l.l.l', '.l.l.'].map((r) => r), { l: 'l' })
    p.rect(0, 21, 32, 3, 'k')
  },
  // biggest mosaic, dancers in wild costumes
  'times-sq-42-st-you-re-walking-past-the': (p) => {
    p.rect(0, 0, 32, 24, 'b')
    const dancer = ['.yFy.', 'y.F.y', 'SSSSS', '.SSS.', 'SSSSS', '.P.P.', 'P...P']
    for (const [x, y, c, f] of [[2, 6, 'R', 'o'], [9, 3, 'q', 'y'], [16, 7, 'p', 'v'], [23, 4, 'o', 'G']]) {
      p.spr(x, y, dancer, { F: 'h', S: c, P: 'h', y: f })
      p.spr(x, y + 9, dancer, { F: 'h', S: f, P: 'h', y: c })
    }
  },
  // Roy Lichtenstein
  'times-sq-42-st-that-s-a-real-roy': (p) => {
    p.rect(0, 0, 32, 24, 'w')
    for (let y = 0; y < 24; y += 2) for (let x = (y / 2) % 2; x < 32; x += 2) p.set(x, y, 'l')
    p.rect(3, 5, 26, 14, 'y').frame(3, 5, 26, 14, 'k')
    p.disc(16, 12, 4, 'R').ring(16, 12, 4, 'k')
    p.line(4, 18, 28, 6, 'k').line(5, 18, 28, 7, 'B')
  },
  // 70 life-size partygoers
  'times-sq-42-st-about-70-life-size-partygoers': (p) => {
    p.rect(0, 0, 32, 24, 'v')
    for (const [x, c] of [[2, 'R'], [8, 'y'], [14, 'q'], [20, 'o'], [26, 'p']]) person(p, x, 12, c, 'k')
    for (const [x, y, c] of [[4, 3, 'y'], [12, 6, 'R'], [20, 2, 'l'], [27, 7, 'm'], [16, 9, 'p']]) p.set(x, y, c).set(x + 1, y + 1, c)
    p.spr(10, 1, ['.l.', 'lll', '.l.'])
  },
  // humming grate since 1977
  'times-sq-42-st-upstairs-one-subway-grate-hums': (p) => {
    p.rect(0, 0, 32, 24, 'g').speckle('g', 'i', 0.2)
    p.rect(4, 9, 24, 13, 'k')
    for (let x = 5; x < 28; x += 2) p.vline(x, 10, 11, 's')
    for (const [x, y] of [[8, 2], [14, 4], [20, 1]]) p.spr(x, y, ['k.', 'k.', 'kk', 'kk'].map((r) => r), { k: 'k' })
    p.line(6, 7, 9, 5, 'w').line(23, 7, 26, 5, 'w')
  },
  // 5,000 mirrored glass pieces change color
  'grand-central-42-st-walk-slowly-more-than-5': (p) => {
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 32; x++) {
        const c = ['l', 'q', 'v', 'p', 'w', 'B'][(Math.floor(x / 2) + Math.floor(y / 2) * 3 + ((x * y) % 5)) % 6]
        p.set(x, y, c)
      }
    for (let x = 0; x < 32; x += 4) p.vline(x, 0, 24, 'i')
  },
  // tarot: the Fool
  'grand-central-42-st-this-wall-is-a-tarot': (p) => {
    p.rect(0, 0, 32, 24, 'b')
    p.rect(9, 1, 14, 22, 'c').frame(9, 1, 14, 22, 'a').frame(10, 2, 12, 20, 'a')
    sun(p, 16, 5, 1, 'y', 'o')
    person(p, 14, 9, 'R', 'G', 'h', 'y')
    p.line(19, 8, 21, 10, 'n').set(21, 9, 'o')
    p.hline(11, 19, 10, 'G')
  },
  // compass in the floor
  'grand-central-42-st-lost-there-s-a-compass': (p) => {
    p.rect(0, 0, 32, 24, 'e').speckle('e', 'c', 0.25)
    p.disc(16, 12, 10, 'w').ring(16, 12, 10, 'a').ring(16, 12, 8, 'a')
    p.spr(13, 3, ['...R...', '..RRR..', '..RRR..', '.RRRRR.', '.RRRRR.', '..RRR..', '...k...'])
    p.spr(13, 13, ['...k...', '..bbb..', '.bbbbb.', '.bbbbb.', '..bbb..', '..bbb..', '...b...'])
  },
  // steam train in the tiles, 1914
  'grand-central-42-st-find-the-steam-train-in': (p) => {
    p.rect(0, 0, 32, 24, 'c').speckle('c', 'w', 0.2)
    p.spr(4, 2, ['.gg..', 'gggg.', '..ggg', '...gg'])
    p.spr(3, 6, [
      '.....kk.........',
      '.....kk...kkkkk.',
      'kkkkkkkkkkkkkkk.',
      'kRRRRRkkkkkllkk.',
      'kkkkkkkkkkkkkkkk',
      'kkkkkkkkkkkkkkkk',
      '.ss..ss..ss..ss.',
    ])
    p.rect(20, 10, 9, 4, 'n').rect(21, 11, 2, 1, 'l').rect(25, 11, 2, 1, 'l').set(21, 14, 's').set(27, 14, 's')
    p.hline(0, 15, 32, 'n')
    p.textCenter(17, '1914', 'b')
  },
  // biggest platform, 22,000 sq ft
  'grand-central-42-st-this-is-the-biggest-platform': (p) => {
    p.rect(0, 0, 32, 24, 'k')
    p.rect(0, 0, 32, 4, 's')
    // platform in perspective
    for (let y = 6; y < 24; y++) {
      const half = 4 + (y - 6) * 0.75
      p.hline(Math.round(16 - half), y, Math.round(half * 2), y % 3 ? 'i' : 'g')
    }
    p.hline(12, 6, 8, 'y')
    for (let y = 7; y < 24; y++) p.set(Math.round(16 - (4 + (y - 6) * 0.75)), y, 'y').set(Math.round(15 + (4 + (y - 6) * 0.75)), y, 'y')
    mini(p, 8, 15, 'R')
    mini(p, 20, 12, 'B')
    mini(p, 15, 8, 'G')
  },
  // Manhattan Bridge twisting
  'on-the-manhattan-bridge-this-bridge-used-to-twist': (p) => {
    p.rect(0, 0, 32, 24, 'l')
    p.rect(5, 2, 3, 16, 'l').frame(5, 2, 3, 16, 'B').rect(24, 2, 3, 16, 'B').rect(25, 3, 1, 15, 'l')
    p.line(0, 9, 6, 2, 'B').line(6, 2, 16, 10, 'B').line(16, 10, 25, 2, 'B').line(25, 2, 31, 9, 'B')
    p.line(0, 16, 31, 13, 'g').line(0, 17, 31, 14, 'g').line(0, 18, 31, 15, 's')
    train(p, 9, 7, 14, 'i', 'o')
    waves(p, 20, 'b', 'B')
  },
  // wave at the green bar, plays a sound
  '34-st-herald-sq-reach-up-and-wave-at': (p) => {
    p.rect(0, 0, 32, 24, 's')
    p.rect(2, 2, 28, 3, 'G').hline(2, 3, 28, 'm')
    p.spr(12, 8, ['.h.h.h.', '.h.h.h.', 'hhhhhhh', 'hhhhhhh', '.hhhhh.', '..hhh..', '..hhh..'])
    p.spr(4, 7, ['.k', 'kk', 'kk'])
    p.line(4, 12, 7, 15, 'y').line(27, 12, 24, 15, 'y').line(26, 9, 23, 11, 'y')
    p.rect(14, 15, 3, 9, 'B')
  },
  // 11,000 gold tiles
  '34-st-herald-sq-about-11-000-gold-tiles': (p) => {
    p.rect(0, 0, 32, 24, 'a').speckle('a', 'y', 0.35).speckle('a', 'o', 0.08)
    for (let y = 0; y < 24; y += 3) p.hline(0, y, 32, 't')
    p.rect(6, 8, 20, 9, 'k')
    p.textCenter(10, '11000', 'y')
  },
  // red paddles spinning in train wind
  '34-st-herald-sq-those-red-paddles-overhead-used': (p) => {
    p.rect(0, 0, 32, 24, 'k')
    p.rect(0, 0, 32, 2, 'g')
    for (const [x, tilt] of [[5, 0], [12, 1], [19, 0], [26, 1]]) {
      p.vline(x, 2, 4, 'g')
      if (tilt) p.rect(x - 3, 6, 7, 2, 'R').rect(x, 8, 1, 6, 'R')
      else p.rect(x - 1, 6, 3, 8, 'R')
    }
    p.line(2, 18, 10, 18, 'w').line(6, 20, 16, 20, 'w').line(12, 16, 20, 16, 'w')
    trainFront(p, 21, 12, 'o', null)
  },
  // shoppers' sealed tunnel 1920-1986
  '34-st-herald-sq-a-sealed-tunnel-runs-from': (p) => {
    p.rect(0, 0, 32, 24, 'k')
    p.rect(0, 4, 32, 16, 'c')
    p.rect(4, 6, 24, 12, 'e')
    p.rect(8, 8, 16, 8, 'n')
    p.rect(11, 10, 10, 4, 'd')
    p.rect(13, 11, 6, 2, 'k')
    mini(p, 6, 11, 'p')
    p.rect(5, 8, 2, 3, 'R').rect(9, 9, 2, 2, 'y')
    bricks(p, 26, 4, 6, 16, 'r', 'e')
  },
  // Sol LeWitt swirl, six colors
  '59-st-columbus-circle-this-swirl-is-by-sol': (p) => {
    const cols = ['R', 'y', 'B', 'k', 'G', 'w']
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 32; x++) {
        const a = Math.atan2(y - 12, x - 16)
        const r = Math.hypot(x - 16, y - 12)
        p.set(x, y, cols[(Math.floor((a / (2 * Math.PI)) * 6 + r / 3) % 6 + 6) % 6])
      }
  },
  // leftover middle platform, now a walkway
  '59-st-columbus-circle-the-middle-platform-is-a': (p) => {
    p.rect(0, 0, 32, 24, 'k')
    p.rect(0, 0, 32, 5, 'c')
    p.rect(0, 9, 7, 15, 'g').rect(25, 9, 7, 15, 'g')
    p.rect(11, 9, 10, 15, 'i').hline(11, 9, 10, 'y').vline(11, 9, 15, 'y').vline(20, 9, 15, 'y')
    p.line(7, 20, 11, 20, 's').line(21, 20, 25, 20, 's')
    mini(p, 13, 13, 'B')
    mini(p, 17, 16, 'R')
  },
  // ocean murals rescued from a dumpster
  'fulton-st-these-ocean-murals-came-from-a-hotel': (p) => {
    p.rect(0, 0, 32, 24, 's')
    p.rect(2, 3, 18, 12, 'a').rect(3, 4, 16, 10, 'l')
    waves(p, 0, 'B', 'l')
    p.rect(0, 0, 32, 3, 's')
    p.rect(0, 15, 32, 9, 's')
    p.rect(2, 3, 18, 1, 'a').rect(2, 14, 18, 1, 'a').vline(2, 3, 12, 'a').vline(19, 3, 12, 'a')
    p.rect(20, 0, 12, 3, 's')
    p.spr(8, 6, ['..yy.', 'yyyyk', '..yy.'])
    // dumpster
    p.rect(17, 13, 13, 9, 'G').hline(16, 12, 15, 'q').set(19, 22, 'k').set(28, 22, 'k')
    p.vline(20, 0, 3, 's')
  },
  // mirrors bounce sunlight 4 stories down
  'fulton-st-look-up-hundreds-of-mirrors-bounce-sunlight': (p) => {
    p.rect(0, 0, 32, 24, 'b')
    sun(p, 16, 2, 2)
    for (let y = 6; y < 22; y++) {
      const half = 3 + (y - 6) * 0.45
      for (let x = Math.round(16 - half); x < 16 + half; x++) p.set(x, y, (x + y) % 3 ? 'i' : 'w')
    }
    for (let y = 7; y < 22; y += 2) p.set(16, y, 'y')
    p.line(14, 6, 10, 23, 'y').line(18, 6, 22, 23, 'y')
    p.rect(0, 22, 32, 2, 's')
  },
  // 300 eyes watching
  'chambers-st-and-park-pl-more-than-300-eyes': (p) => {
    p.rect(0, 0, 32, 24, 'w')
    const irises = ['n', 'B', 'G', 'd', 'g', 'q', 'n', 'B']
    let k = 0
    for (let y = 1; y < 24; y += 6)
      for (let x = (y / 6) % 2 ? 4 : 1; x < 30; x += 8) {
        p.spr(x, y, ['.kkkk.', 'kwIIwk', 'kwIkwk', '.kkkk.'], { I: irises[k++ % irises.length] })
      }
  },
  // rescue team's note on a door, 9/13/2001
  'world-trade-center-this-door-still-carries-the-note': (p) => {
    p.rect(0, 0, 32, 24, 'g')
    p.rect(8, 1, 16, 23, 's').frame(8, 1, 16, 23, 'k')
    p.disc(21, 13, 1, 'i')
    // search mark: an X with notes in each corner
    p.line(10, 4, 20, 14, 'o').line(20, 4, 10, 14, 'o')
    p.set(15, 4, 'o').set(14, 4, 'o').set(11, 9, 'o').set(19, 9, 'o').set(15, 13, 'o')
    p.textCenter(17, '9/13', 'w')
  },
  // 1908 brick entrance house, now a skylight
  'atlantic-av-barclays-ctr-the-little-brick-house-upstairs': (p) => {
    p.rect(0, 0, 32, 24, 'l')
    p.spr(6, 2, ['..........ll..........', '........llllll........', '.....lllwwwwllll......', '..llllwwlllwwllll.....'].map((r) => r), { w: 'w' })
    bricks(p, 6, 6, 20, 14, 'r', 'c')
    p.rect(5, 6, 22, 1, 'c').rect(13, 12, 6, 8, 'k').rect(14, 13, 4, 7, 'G')
    p.rect(8, 9, 3, 4, 'l').rect(21, 9, 3, 4, 'l')
    p.rect(0, 20, 32, 4, 'g')
  },
}
