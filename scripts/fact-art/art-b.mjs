import { person, mini, train, trainFront, eagle, clock, doorway, bricks, bird, sun, tree, waves } from './parts.mjs'

export default {
  // 40 mosaic portholes
  '8-st-nyu-there-are-40-mosaic-portholes-in': (p) => {
    p.rect(0, 0, 32, 24, 'B').speckle('B', 'b', 0.2)
    for (const [x, y] of [[6, 6], [16, 5], [26, 7], [10, 16], [21, 16]]) {
      p.disc(x, y, 4, 'a').disc(x, y, 3, 'l').speckle('l', 'w', 0.1)
      p.set(x - 1, y - 1, 'w')
    }
  },
  // 200 New Yorkers hauling stuff
  'prince-st-nearly-200-new-yorkers-are-hauling-their': (p) => {
    p.speckle('w', 'c', 0.2)
    p.rect(0, 19, 32, 5, 'g')
    const people = [[2, 'R', 'n'], [9, 'B', 'G'], [16, 'y', 'R'], [23, 'v', 'o']]
    people.forEach(([x, shirt, box]) => {
      person(p, x, 10, shirt, 's')
      p.rect(x + 4, 7, 4, 4, box).frame(x + 4, 7, 4, 4, 'd')
    })
    p.spr(27, 15, ['.kk', 'kkk', 'k.k'])
  },
  // interlocking teapots, 1794 voyage
  'canal-st-spot-the-interlocking-teapots-they-recall-a': (p) => {
    p.speckle('w', 'c', 0.1)
    const pot = ['...BB....', '..BBBB...', 'BBBBBBBB.', 'B.BBBBBBB', 'B.BBwBBB.B', '.BBBBBBBB', '..BBBBB..']
    p.spr(3, 3, pot)
    p.sprFlip(16, 6, pot, { B: 'R' })
    p.spr(6, 13, pot, { B: 'q' })
    p.sprFlip(18, 15, pot, { B: 'y' })
  },
  // painting turning into a cartoon
  'dekalb-av-look-right-a-painting-is-about-to': (p) => {
    p.rect(0, 0, 32, 24, 's')
    p.rect(2, 3, 13, 17, 'a').rect(3, 4, 11, 15, 'q').speckle('q', 'G', 0.3).speckle('q', 'l', 0.15)
    p.disc(8, 10, 3, 'h').rect(5, 15, 7, 4, 'n')
    p.rect(17, 3, 13, 17, 'k').rect(18, 4, 11, 15, 'w')
    p.disc(23, 10, 3, 'y').set(22, 9, 'k').set(24, 9, 'k').hline(22, 12, 3, 'k').ring(23, 10, 3, 'k')
    p.rect(20, 15, 7, 4, 'R')
    p.spr(15, 10, ['y', 'y'])
  },
  // pneumatic subway with a piano
  'city-hall-new-york-s-first-subway-ran-near': (p) => {
    p.rect(0, 0, 32, 24, 'n').speckle('n', 'd', 0.2)
    p.disc(16, 12, 10, 'k').disc(16, 12, 9, 'd')
    p.spr(8, 8, [
      '..aaaaaaaaaaaa..',
      '.arrrrrrrrrrrra.',
      'arrlllrrrllllrra',
      'arrlllrrrllllrra',
      'arrrrrrrrrrrrrra',
      '.aaaaaaaaaaaaaa.',
      '..kk........kk..',
    ])
    for (const x of [2, 4, 27, 29]) p.vline(x, 9, 3, 'l')
    p.hline(6, 19, 20, 'g')
  },
  // loop through closed station
  'brooklyn-bridge-city-hall-stay-on-past-the-last': (p) => {
    p.rect(0, 0, 32, 24, 'k')
    for (let x = 2; x < 32; x += 6) p.rect(x, 0, 4, 20, 'g').rect(x + 1, 0, 2, 20, 'c')
    for (let x = 0; x < 32; x += 6) p.set(x + 4, 1, 'y').set(x + 4, 2, 'a')
    p.rect(0, 0, 32, 3, 'B').speckle('B', 'a', 0.25)
    p.rect(0, 17, 32, 7, 'e')
    trainFront(p, 10, 8, 'G', '6')
  },
  // beavers
  'astor-pl-the-beavers-on-the-wall-are-there': (p) => {
    p.rect(0, 0, 32, 24, 'c').speckle('c', 'e', 0.2)
    p.frame(2, 2, 28, 20, 'G').frame(3, 3, 26, 18, 'G')
    p.spr(6, 7, [
      '....nnnnn.......',
      '...nnnnnnn......',
      '..nnknnnnnn.....',
      '.nnnnnnnnnnnn...',
      'nnwnnnnnnnnnnn..',
      '.nnnnnnnnnnnnnn.',
      '...nn.....nn.ddd',
      '............dddd',
      '.............dd.',
    ])
    p.hline(5, 17, 22, 'G')
  },
  // eagles holding the station number 33
  '33-st-these-eagles-hold-the-station-s-number': (p) => {
    p.rect(0, 0, 32, 24, 'c').speckle('c', 'w', 0.2)
    eagle(p, 8, 1, 'b', 'k')
    p.rect(7, 11, 18, 9, 'b').rect(8, 12, 16, 7, 'w')
    p.text(12, 13, '33', 'b')
    p.rect(0, 21, 32, 3, 'R')
  },
  // ghost station 18 St
  'between-14-st-and-23-st-you-re-passing': (p) => {
    p.rect(0, 0, 32, 24, 'k')
    p.rect(0, 4, 32, 11, 's').speckle('s', 'g', 0.15)
    p.rect(5, 6, 22, 7, 'c').frame(5, 6, 22, 7, 'r')
    p.textCenter(7, '18 ST', 'd')
    p.rect(0, 15, 32, 2, 'g').rect(0, 17, 32, 7, 'k')
    for (let x = 0; x < 32; x += 3) p.set(x, 20, 'n')
    p.hline(0, 21, 32, 'g')
  },
  // dark platform Worth St 1962
  'between-canal-st-and-brooklyn-bridge-that-dark-platform': (p) => {
    p.rect(0, 0, 32, 24, 'k')
    p.rect(0, 5, 32, 10, 'd').speckle('d', 's', 0.15)
    for (let x = 3; x < 32; x += 7) p.vline(x, 5, 12, 's')
    p.rect(5, 7, 22, 7, 'g')
    p.textCenter(8, 'WORTH', 'k')
    p.rect(0, 15, 32, 2, 's')
    p.line(0, 22, 31, 22, 'g')
    p.disc(28, 2, 1, 'y')
  },
  // fake townhouse
  'borough-hall-a-brooklyn-townhouse-nearby-is-fake-it': (p) => {
    p.rect(0, 0, 32, 24, 'l')
    bricks(p, 6, 3, 20, 19, 'r', 'n')
    p.rect(6, 2, 20, 2, 'd')
    for (const [x, y] of [[8, 6], [14, 6], [20, 6], [8, 12], [20, 12]]) p.rect(x, y, 4, 4, 'k').frame(x, y, 4, 4, 'c')
    p.rect(14, 14, 4, 8, 'k').frame(14, 14, 4, 8, 'c')
    // the vent behind the fake windows
    for (let y = 7; y < 9; y++) p.hline(9, y, 2, 'g').hline(15, y, 2, 'g').hline(21, y, 2, 'g')
    p.rect(0, 22, 32, 2, 'g')
  },
  // conductor points at striped board
  'any-station-watch-the-conductor-point-at-a-striped': (p) => {
    p.rect(0, 0, 32, 24, 'g')
    p.rect(19, 3, 9, 12, 'w')
    for (let y = 3; y < 15; y += 4) p.rect(19, y, 9, 2, 'k')
    p.vline(23, 15, 7, 's')
    // conductor in a train window, arm out
    p.rect(0, 2, 12, 20, 'i').rect(2, 5, 8, 7, 'l')
    p.spr(4, 6, ['.bbb.', '.hhh.', '.hhh.', 'bbbbb', 'bbbbb', 'bbbbb'])
    p.hline(9, 9, 8, 'h').set(17, 8, 'h').set(17, 9, 'h')
  },
  // green and red globes
  'any-station-green-globe-this-entrance-is-always-open': (p) => {
    p.rect(0, 0, 32, 24, 'b')
    for (const [x, c, g] of [[9, 'G', 'm'], [23, 'R', 'p']]) {
      p.disc(x, 6, 4, c).set(x - 2, 4, g).set(x - 1, 3, g)
      p.rect(x - 1, 11, 3, 11, 'k').rect(x - 2, 21, 5, 2, 'k')
      p.hline(x - 3, 11, 7, 'k')
    }
  },
  // trains hum "Somewhere"
  'on-some-2-4-and-5-trains-listen-as': (p) => {
    p.rect(0, 0, 32, 24, 'v')
    p.spr(2, 1, ['.wwwwwwwwwwwwwwwwwwwwwwwwwwwww', ''])
    for (let y = 2; y < 12; y += 2) p.hline(0, y, 32, 'p')
    p.spr(4, 2, ['....k', '....k', '..kkk', '.kkkk', '..kk.'])
    p.spr(12, 4, ['....k', '....k', '..kkk', '.kkkk', '..kk.'])
    p.spr(20, 0, ['....k', '....k', '....k', '..kkk', '.kkkk', '..kk.'])
    train(p, 3, 14, 26, 'i', 'R')
    p.rect(0, 23, 32, 1, 's')
  },
  // subway cars as reefs
  'any-station-about-2-500-old-subway-cars-are': (p) => {
    p.rect(0, 0, 32, 24, 'B').speckle('B', 'b', 0.3)
    p.rect(0, 20, 32, 4, 't').speckle('t', 'e', 0.3)
    p.spr(4, 11, [
      'gggggggggggggggggggggg',
      'gbbgbbgggbbgbbggggbbgg',
      'gbbgbbgggbbgbbggggbbgg',
      'gggggggggggggggggggggg',
      'gggggggggggggggggggggg',
      'gggggggggggggggggggggg',
      'gggggggggggggggggggggg',
      'gggggggggggggggggggggg',
      '..ss.............ss...',
    ])
    p.speckle('g', 'q', 0.12)
    p.spr(7, 5, ['.y.', 'yyyk', '.y.'])
    p.spr(20, 7, ['.o.', 'oook', '.o.'])
    for (const x of [4, 24]) p.vline(x, 14, 6, 'm')
  },
  // ride the Z while you can
  'on-the-j-or-z-ride-the-z-while': (p) => {
    p.rect(0, 0, 32, 24, 'c')
    p.disc(16, 11, 9, 'n')
    p.spr(12, 7, ['kkkkkkkkk'.slice(0, 9)])
    p.text(11, 7, 'Z', 'w')
    p.rect(11, 6, 11, 11, 'n')
    // big Z
    p.hline(12, 7, 9, 'w').hline(12, 8, 9, 'w')
    for (let i = 0; i < 7; i++) p.set(19 - i, 9 + i, 'w').set(20 - i, 9 + i, 'w')
    p.hline(12, 15, 9, 'w').hline(12, 16, 9, 'w')
    p.rect(0, 21, 32, 3, 'g')
    clock(p, 27, 4, 3, 'w', 'k')
  },
  // flowers from Madison Square Park
  '28-st-the-flowers-on-these-walls-are-the': (p) => {
    p.rect(0, 0, 32, 24, 'm').rect(0, 0, 32, 10, 'l')
    const flower = (x, y, c, h) => {
      p.vline(x, y + 2, h, 'G').set(x + 1, y + 4, 'G').set(x - 1, y + 6, 'G')
      p.set(x, y, 'y').set(x - 1, y, c).set(x + 1, y, c).set(x, y - 1, c).set(x, y + 1, c)
    }
    flower(5, 6, 'R', 15)
    flower(11, 9, 'v', 12)
    flower(16, 4, 'p', 17)
    flower(22, 8, 'o', 13)
    flower(27, 5, 'R', 16)
  },
  // crochet artist's giant mosaic
  '34-st-hudson-yards-look-up-the-artist-behind': (p) => {
    p.rect(0, 0, 32, 24, 'p')
    for (let y = 0; y < 24; y++) for (let x = 0; x < 32; x++) if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) p.set(x, y, 'v')
    p.disc(16, 11, 7, 'y').ring(16, 11, 7, 'o').ring(16, 11, 4, 'R').disc(16, 11, 2, 'q')
    p.line(22, 16, 28, 23, 'a').line(23, 16, 29, 23, 'a')
  },
  // diva moving across 22 mosaics
  '66-st-lincoln-center-keep-walking-the-diva-on': (p) => {
    p.rect(0, 0, 32, 24, 'k')
    for (let i = 0; i < 4; i++) {
      const x = 1 + i * 8
      p.rect(x, 2, 7, 20, i % 2 ? 'R' : 'v')
      p.spr(x + 1, 4 + (i % 2) * 2, ['.dd..', '.hh..', '..h..', 'aaaa.', '.aa..', '.aaa.', 'aaaaa', 'aaaaa'], { a: 'a' })
    }
  },
  // gray = extinct, color = alive
  '81-st-museum-of-natural-history-gray-animals-are': (p) => {
    p.rect(0, 0, 32, 24, 'c')
    p.spr(1, 6, [
      '..........gg..',
      '.........gggg.',
      '........gggkg.',
      'ggggggggggggg.',
      'gggggggggggg..',
      'ggggggggggg...',
      '.gg..gg..gg...',
      '.gg..gg..gg...',
      'ggg.ggg.ggg...',
    ])
    p.line(2, 5, 5, 2, 'g')
    p.spr(18, 8, [
      '.......GG..',
      '......GGkG.',
      'GGGGGGGGGGy',
      'GmmmmmGGG..',
      '.GGGGGGG...',
      '..G..G.....',
    ])
    bird(p, 22, 2, 'R', 'b', 'y')
    p.rect(0, 17, 32, 7, 'n')
  },
  // Jacob Lawrence: city seen from an elevated train
  'times-sq-42-st-jacob-lawrence-made-this-mural': (p) => {
    p.rect(0, 0, 32, 24, 'l')
    const bld = [[0, 9, 'R'], [5, 6, 'y'], [10, 11, 'q'], [16, 4, 'o'], [21, 8, 'v'], [27, 5, 'G']]
    for (const [x, top, c] of bld) {
      p.rect(x, top, 5, 16 - top, c)
      for (let y = top + 1; y < 15; y += 3) p.set(x + 1, y, 'k').set(x + 3, y, 'w')
    }
    p.rect(0, 16, 32, 8, 'k')
    for (let x = 1; x < 32; x += 8) p.rect(x, 17, 6, 4, 'y')
    p.hline(0, 22, 32, 'n')
  },
  // dreamed-up giant garden
  'bedford-park-blvd-lehman-college-the-artist-grew-up': (p) => {
    p.rect(0, 0, 32, 24, 'b').speckle('b', 'v', 0.2)
    p.spr(10, 1, ['....v..', '...vpv.', '..vpppv', '...vpv.', '....G..', '....G..', '....GG.', '....G..'])
    for (const [x, y, c] of [[4, 8, 'R'], [24, 6, 'y'], [18, 12, 'o'], [6, 15, 'p']]) {
      p.disc(x, y, 2, c).set(x, y, 'y').vline(x, y + 3, 24 - y, 'G')
    }
    p.rect(0, 20, 32, 4, 'G').speckle('G', 'm', 0.3)
  },
  // windows of old forests and ponds
  'broadway-astoria-these-windows-show-the-forests-and-ponds': (p) => {
    p.rect(0, 0, 32, 24, 's')
    for (const x of [2, 17]) {
      p.rect(x, 2, 13, 20, 'k')
      p.rect(x + 1, 3, 11, 9, 'l')
      tree(p, x + 4, 6, 2, 'G')
      tree(p, x + 9, 5, 2, 'q')
      p.rect(x + 1, 12, 11, 4, 'm')
      p.rect(x + 2, 15, 9, 3, 'B').speckle('B', 'l', 0.2)
      p.rect(x + 1, 18, 11, 3, 'G')
    }
  },
  // glass coral reef
  'bay-pkwy-that-glass-coral-reef-is-a-nod': (p) => {
    p.rect(0, 0, 32, 24, 'q').speckle('q', 'l', 0.2)
    p.rect(0, 20, 32, 4, 'e')
    for (const [x, c] of [[4, 'p'], [10, 'o'], [16, 'R'], [22, 'y'], [27, 'v']]) {
      p.vline(x, 11, 9, c).line(x, 15, x - 2, 12, c).line(x, 14, x + 2, 10, c).set(x - 2, 11, c).set(x + 2, 9, c)
    }
    p.spr(12, 4, ['..yy.', 'yyyyk', '..yy.'])
    p.spr(24, 3, ['.oo..', 'oooko', '.oo..'])
  },
  // contract said it must be beautiful
  'any-station-the-first-subway-s-building-contract-said': (p) => {
    p.rect(0, 0, 32, 24, 'n')
    p.rect(6, 2, 20, 21, 'c').speckle('c', 'e', 0.15)
    for (let y = 5; y < 15; y += 2) p.hline(8, y, 16 - (y % 4), 's')
    p.hline(8, 18, 10, 'b').line(8, 19, 17, 17, 'b')
    p.disc(21, 18, 2, 'R')
    p.spr(22, 1, ['.....a', '....a.', '...a..', '..a...', '.k....'])
  },
}
