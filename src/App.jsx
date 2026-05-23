import { useState, useRef, useCallback } from 'react';
import {
  Search,
  Volume2,
  VolumeX,
  BookOpen,
  AlertCircle,
  ImageOff,
} from 'lucide-react';

/* ─────────────────────────────────────────
   Constants
───────────────────────────────────────── */
const DICT_API = 'https://api.dictionaryapi.dev/api/v2/entries/en/';
const PEXELS_API = 'https://api.pexels.com/v1/search';
const PEXELS_KEY = import.meta.env.VITE_PEXELS_API_KEY;
const SUGGESTIONS = ['cat', 'tree', 'code', 'sun', 'ocean', 'dream', 'music'];

/* ─────────────────────────────────────────
   Shared card wrapper
───────────────────────────────────────── */
function Card({ children, className = '' }) {
  return (
    <div
      className={`bg-green-50 border border-green-300 rounded-xl shadow-md p-6 w-full ${className}`}
    >
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────
   Spinner
───────────────────────────────────────── */
function Spinner() {
  return (
    <div className="flex flex-col items-center gap-4 py-16">
      <div className="spinner" />
      <p className="text-green-700 font-semibold text-sm tracking-wide">
        Fetching definition…
      </p>
    </div>
  );
}

/* ─────────────────────────────────────────
   Error card
───────────────────────────────────────── */
function ErrorCard({ message }) {
  return (
    <Card className="flex items-start gap-4 border-red-300 bg-red-50">
      <AlertCircle className="text-red-500 mt-0.5 shrink-0" size={22} />
      <div>
        <p className="font-bold text-red-700 text-lg">Word not found</p>
        <p className="text-red-600 text-sm mt-1">{message}</p>
      </div>
    </Card>
  );
}

/* ─────────────────────────────────────────
   Word Header Card
───────────────────────────────────────── */
function WordHeaderCard({ word, phonetic, audioUrl }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const playAudio = () => {
    if (!audioUrl) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => setPlaying(false);
    }
    if (playing) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
    }
  };

  return (
    <Card>
      <h2
        className="text-4xl font-black text-green-900 capitalize"
        style={{ fontFamily: 'Nunito, sans-serif' }}
      >
        {word}
      </h2>
      {phonetic && (
        <div className="flex items-center gap-3 mt-3">
          {audioUrl ? (
            <button
              onClick={playAudio}
              aria-label="Play pronunciation"
              className="audio-btn flex items-center justify-center w-10 h-10 rounded-full bg-green-700 text-white hover:bg-green-800 transition-colors shadow"
            >
              {playing ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          ) : (
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-green-200 text-green-500">
              <Volume2 size={18} />
            </span>
          )}
          <span className="text-green-700 text-lg font-medium tracking-wide">
            {phonetic}
          </span>
        </div>
      )}
    </Card>
  );
}

/* ─────────────────────────────────────────
   Part-of-Speech Card
───────────────────────────────────────── */
function PosCard({ meaning }) {
  const { partOfSpeech, definitions } = meaning;

  // Collect unique synonyms / antonyms across all definitions
  const synonyms = [
    ...new Set(
      definitions.flatMap((d) => d.synonyms || []).filter(Boolean)
    ),
  ].slice(0, 10);
  const antonyms = [
    ...new Set(
      definitions.flatMap((d) => d.antonyms || []).filter(Boolean)
    ),
  ].slice(0, 10);

  return (
    <Card>
      {/* Part of speech title */}
      <h3
        className="text-xl font-extrabold text-green-800 capitalize"
        style={{ fontFamily: 'Nunito, sans-serif' }}
      >
        {partOfSpeech}
      </h3>
      <hr className="border-green-300 my-3" />

      {/* Definitions */}
      <ol className="space-y-4">
        {definitions.slice(0, 5).map((def, i) => (
          <li key={i} className="flex gap-3">
            <span className="text-green-600 font-bold text-sm mt-0.5 shrink-0">
              {i + 1}.
            </span>
            <div>
              <p className="text-green-900 text-sm leading-relaxed">
                <span className="font-semibold text-green-700">Def: </span>
                {def.definition}
              </p>
              {def.example && (
                <p className="text-green-600 text-sm italic mt-1">
                  <span className="not-italic font-semibold text-green-700">
                    E.g.:{' '}
                  </span>
                  "{def.example}"
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>

      {/* Synonyms */}
      {synonyms.length > 0 && (
        <div className="mt-4">
          <span className="text-green-700 font-semibold text-sm">
            Synonyms:{' '}
          </span>
          <div className="flex flex-wrap gap-2 mt-1">
            {synonyms.map((s) => (
              <span
                key={s}
                className="bg-green-200 text-green-800 text-xs font-medium px-3 py-1 rounded-full"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Antonyms */}
      {antonyms.length > 0 && (
        <div className="mt-3">
          <span className="text-green-700 font-semibold text-sm">
            Antonyms:{' '}
          </span>
          <div className="flex flex-wrap gap-2 mt-1">
            {antonyms.map((a) => (
              <span
                key={a}
                className="bg-red-100 text-red-700 text-xs font-medium px-3 py-1 rounded-full"
              >
                {a}
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

/* ─────────────────────────────────────────
   Image Gallery Card
───────────────────────────────────────── */
function ImageGalleryCard({ images, word }) {
  if (!PEXELS_KEY || PEXELS_KEY === 'your_pexels_api_key_here') {
    return (
      <Card className="flex items-start gap-4 border-yellow-300 bg-yellow-50">
        <ImageOff className="text-yellow-500 mt-0.5 shrink-0" size={22} />
        <div>
          <p className="font-bold text-yellow-700">Images unavailable</p>
          <p className="text-yellow-600 text-sm mt-1">
            Add your Pexels API key to the{' '}
            <code className="bg-yellow-100 px-1 rounded">.env</code> file as{' '}
            <code className="bg-yellow-100 px-1 rounded">
              VITE_PEXELS_API_KEY
            </code>{' '}
            and restart the dev server.
          </p>
        </div>
      </Card>
    );
  }

  if (!images || images.length === 0) {
    return (
      <Card className="flex items-center gap-3 text-green-600">
        <ImageOff size={20} />
        <p className="text-sm">No images found for "{word}".</p>
      </Card>
    );
  }

  return (
    <Card>
      <h3
        className="text-xl font-extrabold text-green-800 mb-4"
        style={{ fontFamily: 'Nunito, sans-serif' }}
      >
        Images for "{word}"
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {images.slice(0, 9).map((img) => (
          <div
            key={img.id}
            className="aspect-square overflow-hidden rounded-lg border border-green-200 shadow-sm"
          >
            <img
              src={img.src.medium}
              alt={img.alt || word}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>
        ))}
      </div>
      <p className="text-xs text-green-500 mt-3 text-right">
        Photos provided by{' '}
        <a
          href="https://www.pexels.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-green-700"
        >
          Pexels
        </a>
      </p>
    </Card>
  );
}

/* ─────────────────────────────────────────
   Main App
───────────────────────────────────────── */
export default function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dictData, setDictData] = useState(null);
  const [images, setImages] = useState([]);
  const [searchedWord, setSearchedWord] = useState('');

  const fetchData = useCallback(async (word) => {
    const trimmed = word.trim().toLowerCase();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setDictData(null);
    setImages([]);
    setSearchedWord(trimmed);

    try {
      // ── Dictionary ──
      const dictRes = await fetch(`${DICT_API}${encodeURIComponent(trimmed)}`);
      if (!dictRes.ok) {
        const errJson = await dictRes.json().catch(() => ({}));
        throw new Error(
          errJson.message ||
            'Sorry, we couldn\'t find definitions for that word. Try another!'
        );
      }
      const dictJson = await dictRes.json();
      setDictData(dictJson);

      // ── Images (only if key is set) ──
      if (PEXELS_KEY && PEXELS_KEY !== 'your_pexels_api_key_here') {
        const imgRes = await fetch(
          `${PEXELS_API}?query=${encodeURIComponent(trimmed)}&per_page=9`,
          { headers: { Authorization: PEXELS_KEY } }
        );
        if (imgRes.ok) {
          const imgJson = await imgRes.json();
          setImages(imgJson.photos || []);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchData(query);
  };

  const handleSuggestion = (word) => {
    setQuery(word);
    fetchData(word);
  };

  // Extract best phonetic + audio from API response
  const getPhoneticInfo = (entries) => {
    for (const entry of entries) {
      if (entry.phonetics) {
        for (const p of entry.phonetics) {
          if (p.text && p.audio) return { text: p.text, audio: p.audio };
        }
      }
    }
    // fallback: any phonetic text
    for (const entry of entries) {
      if (entry.phonetic) return { text: entry.phonetic, audio: null };
      if (entry.phonetics) {
        for (const p of entry.phonetics) {
          if (p.text) return { text: p.text, audio: p.audio || null };
        }
      }
    }
    return { text: null, audio: null };
  };

  // Merge all meanings across entries
  const getMeanings = (entries) => {
    const seen = new Set();
    const merged = [];
    for (const entry of entries) {
      for (const m of entry.meanings || []) {
        if (!seen.has(m.partOfSpeech)) {
          seen.add(m.partOfSpeech);
          merged.push(m);
        }
      }
    }
    return merged;
  };

  const phoneticInfo = dictData ? getPhoneticInfo(dictData) : null;
  const meanings = dictData ? getMeanings(dictData) : [];

  return (
    <div className="doodle-bg min-h-screen py-10 px-4">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">

        {/* ── Page Header ── */}
        <header className="text-center">
          <div className="flex items-center justify-center gap-3 mb-1">
            <BookOpen className="text-green-700" size={36} strokeWidth={2.5} />
            <h1
              className="text-5xl font-black text-green-800 tracking-tight"
              style={{ fontFamily: 'Nunito, sans-serif' }}
            >
              Dictionary
            </h1>
          </div>
          <p className="text-green-600 text-sm font-medium">
            Explore words, meanings, and more
          </p>
        </header>

        {/* ── Search Card ── */}
        <Card>
          <h2
            className="text-xl font-extrabold text-green-800 mb-4"
            style={{ fontFamily: 'Nunito, sans-serif' }}
          >
            What Word Piques Your Interest?
          </h2>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a word…"
              aria-label="Search word"
              className="flex-1 bg-white border border-green-300 rounded-full px-5 py-2.5 text-green-900 placeholder-green-400 focus:outline-none focus:ring-2 focus:ring-green-400 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-bold px-6 py-2.5 rounded-full transition-colors text-sm shadow"
            >
              <Search size={16} />
              Search
            </button>
          </form>
          <p className="text-green-500 text-xs italic mt-3">
            Suggested concepts:{' '}
            {SUGGESTIONS.map((s, i) => (
              <span key={s}>
                <button
                  onClick={() => handleSuggestion(s)}
                  className="underline hover:text-green-700 transition-colors"
                >
                  {s}
                </button>
                {i < SUGGESTIONS.length - 1 && ', '}
              </span>
            ))}
          </p>
        </Card>

        {/* ── Loading ── */}
        {loading && <Spinner />}

        {/* ── Error ── */}
        {!loading && error && <ErrorCard message={error} />}

        {/* ── Results ── */}
        {!loading && dictData && (
          <>
            {/* Word header */}
            <WordHeaderCard
              word={searchedWord}
              phonetic={phoneticInfo?.text}
              audioUrl={phoneticInfo?.audio}
            />

            {/* Part-of-speech cards */}
            {meanings.map((meaning) => (
              <PosCard key={meaning.partOfSpeech} meaning={meaning} />
            ))}

            {/* Image gallery */}
            <ImageGalleryCard images={images} word={searchedWord} />
          </>
        )}

        {/* ── Empty state ── */}
        {!loading && !error && !dictData && (
          <div className="flex flex-col items-center gap-3 py-16 text-green-400">
            <BookOpen size={56} strokeWidth={1.2} />
            <p className="text-base font-medium">
              Search for a word to get started
            </p>
          </div>
        )}

        <footer className="text-center text-green-400 text-xs pb-4">
          Powered by{' '}
          <a
            href="https://dictionaryapi.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-green-600"
          >
            Free Dictionary API
          </a>{' '}
          &amp;{' '}
          <a
            href="https://www.pexels.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-green-600"
          >
            Pexels
          </a>
        </footer>
      </div>
    </div>
  );
}
