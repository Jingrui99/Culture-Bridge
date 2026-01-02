
import { MusicalNote, MusicalChord } from './types';

// Simple MIDI File Creator
// This builds a basic Type 0 or Type 1 MIDI file structure
export class MidiBuilder {
  private ticksPerBeat = 128;

  private noteToMidi(noteName: string): number {
    const noteMap: { [key: string]: number } = {
      'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5,
      'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11
    };
    const match = noteName.match(/([A-G][#b]?)(\d)/);
    if (!match) return 60;
    const name = match[1];
    const octave = parseInt(match[2]);
    return (octave + 1) * 12 + noteMap[name];
  }

  private encodeVariableLength(value: number): number[] {
    const bytes = [];
    let buffer = value & 0x7F;
    while ((value >>= 7) > 0) {
      buffer <<= 8;
      buffer |= ((value & 0x7F) | 0x80);
    }
    while (true) {
      bytes.push(buffer & 0xFF);
      if (buffer & 0x80) buffer >>= 8;
      else break;
    }
    return bytes;
  }

  public createMidiBlob(melody: MusicalNote[], chords: MusicalChord[], tempo: number): Blob {
    // Header Chunk
    const header = [
      0x4D, 0x54, 0x68, 0x64, // MThd
      0x00, 0x00, 0x00, 0x06, // Length
      0x00, 0x01,             // Type 1
      0x00, 0x02,             // 2 tracks (Melody + Chords)
      0x00, 0x80              // 128 ticks per beat
    ];

    const createTrack = (events: any[]) => {
      const trackData: number[] = [];
      // Set Tempo (Meta Event)
      const microsecondsPerBeat = Math.round(60000000 / tempo);
      trackData.push(0x00, 0xFF, 0x51, 0x03);
      trackData.push((microsecondsPerBeat >> 16) & 0xFF);
      trackData.push((microsecondsPerBeat >> 8) & 0xFF);
      trackData.push(microsecondsPerBeat & 0xFF);

      // Sort events by time
      events.sort((a, b) => a.tick - b.tick);

      let lastTick = 0;
      events.forEach(e => {
        const delta = e.tick - lastTick;
        trackData.push(...this.encodeVariableLength(delta));
        trackData.push(e.status, e.data1, e.data2);
        lastTick = e.tick;
      });

      // End of Track
      trackData.push(0x00, 0xFF, 0x2F, 0x00);

      const trackHeader = [
        0x4D, 0x54, 0x72, 0x6B, // MTrk
        (trackData.length >> 24) & 0xFF,
        (trackData.length >> 16) & 0xFF,
        (trackData.length >> 8) & 0xFF,
        trackData.length & 0xFF
      ];
      return [...trackHeader, ...trackData];
    };

    const melodyEvents: any[] = [];
    melody.forEach(n => {
      const startTick = Math.round(n.time * this.ticksPerBeat);
      const endTick = Math.round((n.time + n.duration) * this.ticksPerBeat);
      const midiNote = this.noteToMidi(n.note);
      melodyEvents.push({ tick: startTick, status: 0x90, data1: midiNote, data2: Math.round(n.velocity * 127) });
      melodyEvents.push({ tick: endTick, status: 0x80, data1: midiNote, data2: 0 });
    });

    const chordEvents: any[] = [];
    chords.forEach(c => {
      const startTick = Math.round(c.time * this.ticksPerBeat);
      const endTick = Math.round((c.time + c.duration) * this.ticksPerBeat);
      c.notes.forEach(note => {
        const midiNote = this.noteToMidi(note);
        chordEvents.push({ tick: startTick, status: 0x91, data1: midiNote, data2: 60 });
        chordEvents.push({ tick: endTick, status: 0x81, data1: midiNote, data2: 0 });
      });
    });

    const track1 = createTrack(melodyEvents);
    const track2 = createTrack(chordEvents);

    const fullMidi = new Uint8Array([...header, ...track1, ...track2]);
    return new Blob([fullMidi], { type: 'audio/midi' });
  }
}
