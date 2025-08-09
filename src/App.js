import { useState, useRef, useEffect } from 'react';

import { nanoid } from 'nanoid';
import Confetti from 'react-confetti';

import Die from './components/Die';

export default function App() {

  //lazy initialization to generate dice only once on first render
  //passed as a callback to useState
  //this avoids generating new dice on every render
  const [dice, setDice] = useState(() => generateAllNewDice());
  const buttonRef = useRef(null);
  //game win condition
  const gameWon = dice.every(die => die.isHeld && die.value === dice[0].value);

  useEffect(() => {
    //focus the button when the game is won
    if (gameWon && buttonRef.current) {
      buttonRef.current.focus();
    }
  }, [gameWon]);

  function generateAllNewDice() {
    return new Array(10).fill(null).map(() => {
      return {
        value: Math.ceil(Math.random() * 6),
        isHeld: false,
        id: nanoid()
      }
    });
  }

  function handleRoll() {
    if (gameWon) {
      setDice(generateAllNewDice());
      return; // If the game is won, reset the dice and exit the function
    }
    // If not all dice are held, generate new values for the dice that are not held
    setDice(prevDice => {
      return prevDice.map(die => {
        return die.isHeld ? die : { ...die, value: Math.ceil(Math.random() * 6) };
      });
    });
  }

  function hold(id) {
    setDice(prevDice => {
      return prevDice.map(die => {
        return die.id === id ?
          { ...die, isHeld: !die.isHeld } :
          die;
      })
    });
  }

  const diceElements = dice.map((die, index) => {
    return <Die
      key={die.id}
      value={die.value}
      isHeld={die.isHeld}
      onClick={() => hold(die.id)}
    />;
  });

  return (
    <main>
      {gameWon && <Confetti />}
      <div aria-live="polite" className="sr-only">
        {gameWon && <p>Congratulations! You won! Press "New Game" to start again.</p>}
      </div>
      <h1 className="title">Tenzies</h1>
      <p className="instructions">Roll until all dice are the same. Click each die to freeze it at its current value between rolls.</p>
      <div className="dice-container">
        {diceElements}
      </div>
      <button
        className="roll-dice"
        onClick={handleRoll}
        ref={buttonRef}
      >
        {gameWon ? "New Game" : "Roll"}
      </button>
    </main>
  );
}