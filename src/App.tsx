import React, { useEffect, useState, FormEvent } from 'react';

const WORD_URL = 'PASTE_THE_URL_FROM_CTF_HERE';
const MAX_GUESSES = 5;
const WORD_LENGTH = 5;

type CellColor = 'green' | 'yellow' | 'red' | 'white';
type GameState = 'playing' | 'won' | 'lost';

function getCellColor(char: string, index: number, secret: string): CellColor {
  if (secret[index] === char) return 'green';
  if (secret.includes(char)) return 'yellow';
  return 'red';
}

interface CellProps {
  value: string;
  color: CellColor;
}

function Cell({ value, color }: CellProps) {
  return (
    <div
      style={{
        width: 40,
        height: 40,
        border: '1px solid black',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: color,
      }}
    >
      {value}
    </div>
  );
}

interface RowProps {
  word: string;
  secret: string;
}

function Row({ word, secret }: RowProps) {
  return (
    <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
      {Array.from({ length: WORD_LENGTH }).map((_, colIndex) => {
        const char = word[colIndex] || '';
        const color: CellColor = char ? getCellColor(char, colIndex, secret) : 'white';
        return <Cell key={colIndex} value={char} color={color} />;
      })}
    </div>
  );
}

interface GridProps {
  guesses: string[];
  secret: string;
}

function Grid({ guesses, secret }: GridProps) {
  return (
    <div>
      {Array.from({ length: MAX_GUESSES }).map((_, rowIndex) => {
        const word = guesses[rowIndex] || '';
        return <Row key={rowIndex} word={word} secret={secret} />;
      })}
    </div>
  );
}

interface GuessInputProps {
  guess: string;
  onGuessChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
}

function GuessInput({ guess, onGuessChange, onSubmit }: GuessInputProps) {
  return (
    <form onSubmit={onSubmit}>
      <input
        value={guess}
        maxLength={WORD_LENGTH}
        onChange={(e) => onGuessChange(e.target.value.toUpperCase())}
      />
      <button type="submit">Guess</button>
    </form>
  );
}

interface GameStatusProps {
  status: GameState;
}

function GameStatus({ status }: GameStatusProps) {
  if (status === 'won') return <div>You've won!</div>;
  if (status === 'lost') return <div>You've lost!</div>;
  return null;
}

function App() {
  const [secret, setSecret] = useState('');
  const [loading, setLoading] = useState(true);
  const [guess, setGuess] = useState('');
  const [guesses, setGuesses] = useState<string[]>([]);
  const [status, setStatus] = useState<GameState>('playing');

  useEffect(() => {
    async function fetchWord() {
      const res = await fetch(WORD_URL);
      const word = await res.text();
      setSecret(word.trim().toUpperCase());
      setLoading(false);
    }
    fetchWord();
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (loading || status !== 'playing') return;
    if (guess.length !== WORD_LENGTH) return;
    if (guesses.length >= MAX_GUESSES) return;

    const currentGuess = guess.toUpperCase();
    const nextGuesses = [...guesses, currentGuess];

    setGuesses(nextGuesses);
    setGuess('');

    if (currentGuess === secret) {
      setStatus('won');
      return;
    }

    if (nextGuesses.length === MAX_GUESSES) {
      setStatus('lost');
    }
  }

  if (loading) return <div>Loading</div>;

  return (
    <div>
      <Grid guesses={guesses} secret={secret} />

      {status === 'playing' && (
        <GuessInput
          guess={guess}
          onGuessChange={setGuess}
          onSubmit={handleSubmit}
        />
      )}

      <GameStatus status={status} />
    </div>
  );
}

export default App;
