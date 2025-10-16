const GRID_SIZE = 3;
const TOTAL_PIECES = GRID_SIZE * GRID_SIZE;

const board = document.getElementById("puzzle-board");
const shuffleButton = document.getElementById("shuffle");
const movesLabel = document.getElementById("moves");
const successMessage = document.getElementById("success");

let moves = 0;
let draggedPiece = null;
let selectedPiece = null;
let pointerDropTarget = null;
let activePointerId = null;
let pointerMoved = false;
let pointerStartPoint = null;

document.documentElement.style.setProperty("--piece-count", GRID_SIZE);

function createBoard() {
  clearPointerDragState();
  board.innerHTML = "";
  selectedPiece = null;
  const order = createShuffledOrder();

  order.forEach((correctIndex, position) => {
    const piece = document.createElement("div");
    piece.className = "puzzle-piece";
    piece.setAttribute("role", "button");
    piece.setAttribute("tabindex", "0");
    piece.dataset.correct = correctIndex;
    piece.dataset.position = position;
    piece.setAttribute(
      "aria-label",
      `Pieza ${correctIndex + 1} de ${TOTAL_PIECES}`
    );

    applyBackground(piece, correctIndex);
    applyPosition(piece, position);
    registerPieceEvents(piece);

    board.appendChild(piece);
  });
}

function createShuffledOrder() {
  const indices = Array.from({ length: TOTAL_PIECES }, (_, i) => i);
  let shuffled = [...indices];

  do {
    shuffled = [...indices];
    shuffleArray(shuffled);
  } while (isSolved(shuffled));

  return shuffled;
}

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function isSolved(order) {
  return order.every((value, index) => value === index);
}

function applyBackground(piece, correctIndex) {
  const row = Math.floor(correctIndex / GRID_SIZE);
  const col = correctIndex % GRID_SIZE;
  const maxIndex = GRID_SIZE - 1 || 1;
  const x = (col / maxIndex) * 100;
  const y = (row / maxIndex) * 100;
  piece.style.backgroundPosition = `${x}% ${y}%`;
}

function applyPosition(piece, position) {
  piece.dataset.position = position;
  const row = Math.floor(position / GRID_SIZE) + 1;
  const col = (position % GRID_SIZE) + 1;
  piece.style.gridRowStart = row;
  piece.style.gridColumnStart = col;
}

function registerPieceEvents(piece) {
  piece.addEventListener("pointerdown", handlePointerDown);
  piece.addEventListener("click", () => handlePieceActivation(piece));
  piece.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handlePieceActivation(piece);
    }
  });
}

function handlePieceActivation(piece) {
  hideSuccess();
  if (!selectedPiece) {
    selectedPiece = piece;
    piece.classList.add("is-selected");
    return;
  }

  if (selectedPiece === piece) {
    piece.classList.remove("is-selected");
    selectedPiece = null;
    return;
  }

  swapPieces(selectedPiece, piece);
  selectedPiece.classList.remove("is-selected");
  selectedPiece = null;
}

function swapPieces(pieceA, pieceB) {
  const positionA = Number(pieceA.dataset.position);
  const positionB = Number(pieceB.dataset.position);

  applyPosition(pieceA, positionB);
  applyPosition(pieceB, positionA);

  moves += 1;
  updateMoves();
  checkCompletion();
}

function handlePointerDown(event) {
  if (event.button !== undefined && event.button !== 0) {
    return;
  }

  if (draggedPiece) {
    return;
  }

  draggedPiece = event.currentTarget;
  activePointerId = event.pointerId;
  pointerDropTarget = null;
  pointerMoved = false;
  pointerStartPoint = {
    x: event.clientX,
    y: event.clientY,
  };

  if (selectedPiece) {
    selectedPiece.classList.remove("is-selected");
    selectedPiece = null;
  }

  if (typeof draggedPiece.setPointerCapture === "function") {
    try {
      draggedPiece.setPointerCapture(activePointerId);
    } catch (error) {
      // Ignore if pointer capture is not supported
    }
  }

  draggedPiece.classList.add("is-dragging");
  hideSuccess();

  if (event.pointerType !== "mouse") {
    event.preventDefault();
  }
}

function handlePointerMove(event) {
  if (!draggedPiece || event.pointerId !== activePointerId) {
    return;
  }

  if (pointerStartPoint) {
    const deltaX = event.clientX - pointerStartPoint.x;
    const deltaY = event.clientY - pointerStartPoint.y;
    if (!pointerMoved && Math.hypot(deltaX, deltaY) > 6) {
      pointerMoved = true;
    }
  }

  if (typeof document.elementFromPoint !== "function") {
    updatePointerDropTarget(null);
    return;
  }

  const element = document.elementFromPoint(event.clientX, event.clientY);
  const potentialTarget = element?.closest?.(".puzzle-piece") || null;

  updatePointerDropTarget(potentialTarget);
}

function handlePointerUp(event) {
  if (!draggedPiece || event.pointerId !== activePointerId) {
    return;
  }

  const piece = draggedPiece;
  releasePointerCaptureSafe(event);

  if (pointerDropTarget) {
    swapPieces(draggedPiece, pointerDropTarget);
  }

  const shouldActivatePiece =
    event.pointerType !== "mouse" && !pointerMoved && !pointerDropTarget;

  clearPointerDragState();

  if (shouldActivatePiece) {
    handlePieceActivation(piece);
  }
}

function handlePointerCancel(event) {
  if (!draggedPiece || event.pointerId !== activePointerId) {
    return;
  }

  releasePointerCaptureSafe(event);
  clearPointerDragState();
}

function releasePointerCaptureSafe(event) {
  if (draggedPiece && typeof draggedPiece.releasePointerCapture === "function") {
    try {
      draggedPiece.releasePointerCapture(event.pointerId);
    } catch (error) {
      // Some browsers may throw if capture was not set.
    }
  }
}

function updatePointerDropTarget(targetPiece) {
  if (targetPiece === draggedPiece) {
    targetPiece = null;
  }

  if (pointerDropTarget === targetPiece) {
    return;
  }

  if (pointerDropTarget) {
    pointerDropTarget.classList.remove("is-drop-target");
  }

  pointerDropTarget = targetPiece;

  if (pointerDropTarget) {
    pointerDropTarget.classList.add("is-drop-target");
  }
}

function clearPointerDragState() {
  if (draggedPiece) {
    draggedPiece.classList.remove("is-dragging");
  }

  if (pointerDropTarget) {
    pointerDropTarget.classList.remove("is-drop-target");
  }

  draggedPiece = null;
  pointerDropTarget = null;
  activePointerId = null;
  pointerMoved = false;
  pointerStartPoint = null;
}

function updateMoves() {
  movesLabel.textContent = `Movimientos: ${moves}`;
}

function checkCompletion() {
  const solved = Array.from(board.children).every((piece) => {
    return Number(piece.dataset.position) === Number(piece.dataset.correct);
  });

  if (solved) {
    successMessage.classList.add("is-visible");
  }
}

function hideSuccess() {
  successMessage.classList.remove("is-visible");
}

function resetGame() {
  moves = 0;
  updateMoves();
  hideSuccess();
  selectedPiece = null;
  clearPointerDragState();
  createBoard();
}

shuffleButton.addEventListener("click", resetGame);

window.addEventListener("pointermove", handlePointerMove);
window.addEventListener("pointerup", handlePointerUp);
window.addEventListener("pointercancel", handlePointerCancel);

board.addEventListener("focusout", (event) => {
  if (selectedPiece && !board.contains(event.relatedTarget)) {
    selectedPiece.classList.remove("is-selected");
    selectedPiece = null;
  }
});

createBoard();
updateMoves();

