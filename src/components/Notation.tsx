// 谱例：五线谱 + 简谱 + 播放按钮。播放时同步高亮当前音，并通知外部的钢琴键盘高亮。

import { useEffect, useRef, useState } from 'react'
import { Play, Square } from 'lucide-react'
import type { Instrument, MusicExample, Note, SoundEvent } from '../content/types'
import { exampleSound } from '../content/helpers'
import { Staff } from './Staff'
import { Jianpu } from './Jianpu'
import { audio, type PlaybackHandle } from '../lib/audio/engine'
import { buildSequence } from '../lib/audio/sequence'
import { cx } from './ui'

interface NotationProps {
  music: MusicExample
  title?: string
  /** 是否显示播放按钮（看谱答题时关掉） */
  playable?: boolean
  onHighlightPitches?: (pitches: Note[] | null) => void
  /** 外部触发播放：每次传入新的值就播放一次 */
  playToken?: number
  /** 额外的预备拍（节奏谱用） */
  countIn?: number
  className?: string
  /** 用哪种音色播放（陶笛小曲用陶笛音色） */
  instrument?: Instrument
}

export function Notation({
  music,
  title,
  playable = true,
  onHighlightPitches,
  playToken,
  countIn = 0,
  className,
  instrument,
}: NotationProps) {
  const [highlight, setHighlight] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const handleRef = useRef<PlaybackHandle | null>(null)
  const tokenRef = useRef(playToken)
  const pitchesRef = useRef(onHighlightPitches)
  useEffect(() => {
    pitchesRef.current = onHighlightPitches
  })

  const stop = () => {
    handleRef.current?.stop()
    handleRef.current = null
    setPlaying(false)
    setHighlight(null)
    pitchesRef.current?.(null)
  }

  const play = () => {
    stop()
    void audio.unlock().then(() => {
      const events = instrument
        ? exampleSound(music).map((e) =>
            e.type === 'note' || e.type === 'chord' || e.type === 'scale'
              ? { ...e, instrument }
              : e,
          )
        : exampleSound(music)
      const seq = buildSequence(events, { bpm: music.bpm ?? 96, countIn })
      if (!seq.length) return
      setPlaying(true)
      handleRef.current = audio.playSequence(seq, {
        onEvent: (i) => {
          setHighlight(i)
          pitchesRef.current?.(music.notes[i]?.pitches ?? null)
        },
        onEnd: () => {
          handleRef.current = null
          setPlaying(false)
          setHighlight(null)
          pitchesRef.current?.(null)
        },
      })
    })
  }

  useEffect(() => {
    if (playToken !== undefined && playToken !== tokenRef.current) {
      tokenRef.current = playToken
      play()
    }
  }, [playToken]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => handleRef.current?.stop(), [])

  const showJianpu = music.showJianpu !== false && !music.rhythmOnly

  return (
    <div className={cx('notation', className)}>
      {playable || title ? (
        <div className="notation__bar">
          <div className="notation__title">
            {title ?? (music.rhythmOnly ? '节奏谱（点播放听节奏）' : '谱例')}
          </div>
          {playable ? (
            <button
              type="button"
              className={cx('play-btn', playing && 'play-btn--accent')}
              onClick={playing ? stop : play}
              aria-label={playing ? '停止播放' : '播放谱例'}
            >
              {playing ? <Square size={18} /> : <Play size={20} />}
            </button>
          ) : null}
        </div>
      ) : null}
      <Staff music={music} highlightIndex={highlight} />
      {showJianpu ? <Jianpu music={music} highlightIndex={highlight} /> : null}
    </div>
  )
}

/** 播放一段声音的按钮（"听一听"用） */
export function PlaySoundButton({
  events,
  label,
  token,
  className,
  instrument,
}: {
  events: SoundEvent[]
  label?: string
  token?: number
  className?: string
  instrument?: Instrument
}) {
  const [playing, setPlaying] = useState(false)
  const handleRef = useRef<PlaybackHandle | null>(null)
  const tokenRef = useRef(token)
  const stop = () => {
    handleRef.current?.stop()
    handleRef.current = null
    setPlaying(false)
  }
  const play = () => {
    stop()
    void audio.unlock().then(() => {
      const seq = buildSequence(
        instrument
          ? events.map((e) =>
              e.type === 'note' || e.type === 'chord' || e.type === 'scale'
                ? { ...e, instrument }
                : e,
            )
          : events,
        { bpm: 96 },
      )
      if (!seq.length) return
      setPlaying(true)
      handleRef.current = audio.playSequence(seq, {
        onEnd: () => {
          handleRef.current = null
          setPlaying(false)
        },
      })
    })
  }
  useEffect(() => {
    if (token !== undefined && token !== tokenRef.current) {
      tokenRef.current = token
      play()
    }
  }, [token]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => handleRef.current?.stop(), [])
  return (
    <button
      type="button"
      className={cx('play-btn', playing && 'play-btn--accent', className)}
      onClick={playing ? stop : play}
      aria-label={playing ? '停止' : (label ?? '播放')}
      title={label}
    >
      {playing ? <Square size={18} /> : <Play size={20} />}
    </button>
  )
}
