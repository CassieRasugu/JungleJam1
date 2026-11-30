import { AnimalArt } from "./AnimalArt";

/**
 * One wooden memory card.
 * - Face down: yellow star
 * - Face up / matched: animal picture
 */
function MemoryCard({
  card,
  isFlipped,
  isMatched,
  isSelected,
  disabled,
  onSelect,
}) {
  const showFront = isFlipped || isMatched;

  return (
    <button
      type="button"
      className={[
        "memory-card",
        showFront ? "memory-card--flipped" : "",
        isMatched ? "memory-card--matched" : "",
        isSelected ? "memory-card--selected" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-animal={card.animalId}
      data-card-id={card.cardId}
      onClick={() => onSelect(card)}
      disabled={disabled || isMatched || isFlipped}
      aria-label={
        showFront
          ? `Card showing ${card.name}`
          : "Hidden card. Tap to flip."
      }
      aria-pressed={showFront}
    >
      <span className="memory-card__inner">
        {/* Back of card (star) */}
        <span className="memory-card__face memory-card__face--back" aria-hidden="true">
          <span className="memory-card__star">★</span>
        </span>

        {/* Front of card (animal) */}
        <span className="memory-card__face memory-card__face--front" aria-hidden="true">
          <span className="memory-card__art">
            <AnimalArt animalId={card.animalId} />
          </span>
        </span>
      </span>
    </button>
  );
}

export default MemoryCard;
