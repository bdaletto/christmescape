// Build design/sound/*.mp3 (game-engine-12) from their free recordings; the credits are in README.md.
// Usage: node tools/make-sounds.mjs  (needs curl and ffmpeg; only to make the sounds again, the game does not need it)
// The sources are downloaded once into temp/sound-sources/ (ignored by git). Output: MP3 mono 64 kbit/s, loudness
// normalised (ambiences -26 LUFS, effects -20); a loop is its L first seconds, whose first 2 s are cross-faded with the
// 2 s after L, so that it loops without a seam.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const sources = join(root, 'temp', 'sound-sources'), out = join(root, 'design', 'sound')
mkdirSync(sources, { recursive: true })
mkdirSync(out, { recursive: true })

// BigSoundBank (CC0): https://bigsoundbank.com/UPLOAD/<format>/<id>.<format>
const bsb = (id, format = 'mp3') => `https://bigsoundbank.com/UPLOAD/${format}/${id}.${format}`
const SOURCES = {
  windChimney: bsb('0155'),
  santaBells: bsb('0585'),
  windInside: bsb('1714'),
  floorSqueaks: bsb('0518'),
  alarmClock: bsb('2656'),
  smallBroth: bsb('0492'),
  drops: bsb('1384'),
  boiler: bsb('2751', 'ogg'),
  fireplace2: bsb('0031'),
  fireplace5: bsb('2857'),
  grandfatherClock: bsb('1567'),
  jingleBellsCalm: 'https://upload.wikimedia.org/wikipedia/commons/4/4f/Jingle_Bells_%28Calm%29_%28Kevin_MacLeod%29_%28ISRC_USUAN1100188%29.oga',
  smallBell: bsb('0292'),
  ballPaper: bsb('1220'),
  littleMeow: bsb('0494'),
  greatPage: bsb('0362'),
}

function source(name) {
  const url = SOURCES[name], file = join(sources, `${name}${url.slice(url.lastIndexOf('.'))}`)
  if (!existsSync(file)) execFileSync('curl', ['-sSLf', '-A', 'Mozilla/5.0', '-o', file, url])
  return file
}

const D = 2
// a seamless loop of L seconds from `start`; `under` is a second recording mixed below it (looped, gain in dB)
function loop(name, main, { start = 0, L, under, underDb = -10 }) {
  const inputs = ['-ss', String(start), '-i', source(main)]
  let pre = '[0:a]aformat=channel_layouts=mono[m]'
  if (under) {
    inputs.push('-stream_loop', '-1', '-i', source(under))
    pre = `[0:a]aformat=channel_layouts=mono[m0];[1:a]aformat=channel_layouts=mono,volume=${underDb}dB[u];[m0][u]amix=inputs=2:duration=first:normalize=0[m]`
  }
  const filter = `${pre};[m]asplit[a][b];` +
    `[a]atrim=0:${L},asetpts=PTS-STARTPTS,afade=t=in:d=${D}:curve=qsin[head];` +
    `[b]atrim=${L}:${L + D},asetpts=PTS-STARTPTS,afade=t=out:d=${D}:curve=qsin,apad=whole_dur=${L}[tail];` +
    '[head][tail]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-26:TP=-3[o]'
  encode(name, [...inputs, '-filter_complex', filter, '-map', '[o]'])
}
// a short effect: `len` seconds from `start`, with a short fade out
function effect(name, input, { start = 0, len, gainDb = 0 }) {
  encode(name, ['-ss', String(start), '-t', String(len), '-i', source(input),
    '-af', `aformat=channel_layouts=mono,afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,loudnorm=I=-20:TP=-2,volume=${gainDb}dB`])
}
function encode(name, args) {
  const file = join(out, `${name}.mp3`)
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...args, '-ar', '44100', '-b:a', '64k', '-map_metadata', '-1', file])
  console.log(`${name}.mp3: ${Math.round(statSync(file).size / 1024)} KB`)
}

loop('outside', 'windChimney', { L: 30, under: 'santaBells', underDb: -16 })
loop('attic', 'windInside', { start: 5, L: 35, under: 'floorSqueaks', underDb: -8 })
loop('kitchen', 'alarmClock', { L: 18, under: 'smallBroth', underDb: -2 })
loop('pantry', 'drops', { L: 18 })
loop('cellar', 'boiler', { start: 10, L: 30 })
loop('living', 'fireplace2', { L: 30 })
loop('duel', 'grandfatherClock', { L: 17, under: 'fireplace5', underDb: -14 })
loop('final', 'jingleBellsCalm', { L: 138 })
effect('right', 'smallBell', { len: 2.2 })
effect('wrong', 'ballPaper', { len: 1.4, gainDb: -4 })
effect('hint', 'littleMeow', { len: 0.53 })
effect('note', 'greatPage', { len: 1.8 })
