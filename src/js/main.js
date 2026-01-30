import shuffle from './shuffle.js';  // assuming shuffle.js exports a default function

function rand(max) {
  return Math.floor(Math.random() * max);
}

function changeBrightness(factor, sprite) {
  const virtCanvas = document.createElement('canvas');
  virtCanvas.width = 500;
  virtCanvas.height = 500;
  const context = virtCanvas.getContext('2d');
  context.drawImage(sprite, 0, 0, 500, 500);

  const imgData = context.getImageData(0, 0, 500, 500);

  for (let i = 0; i < imgData.data.length; i += 4) {
    imgData.data[i] = imgData.data[i] * factor;
    imgData.data[i + 1] = imgData.data[i + 1] * factor;
    imgData.data[i + 2] = imgData.data[i + 2] * factor;
  }
  context.putImageData(imgData, 0, 0);

  const spriteOutput = new Image();
  spriteOutput.src = virtCanvas.toDataURL();
  virtCanvas.remove();
  return spriteOutput;
}

function displayVictoryMess(moves) {
  document.getElementById('moves').innerHTML = `You Moved ${moves} Steps.`;
  toggleVisablity('Message-Container');
}

function toggleVisablity(id) {
  const element = document.getElementById(id);
  if (element.style.visibility === 'visible') {
    element.style.visibility = 'hidden';
  } else {
    element.style.visibility = 'visible';
  }
}

function Maze(Width, Height) {
  let mazeMap;
  const width = Width;
  const height = Height;
  let startCoord;
  let endCoord;
  const dirs = ['n', 's', 'e', 'w'];
  const modDir = {
    n: { y: -1, x: 0, o: 's' },
    s: { y: 1, x: 0, o: 'n' },
    e: { y: 0, x: 1, o: 'w' },
    w: { y: 0, x: -1, o: 'e' },
  };

  this.map = function () {
    return mazeMap;
  };
  this.startCoord = function () {
    return startCoord;
  };
  this.endCoord = function () {
    return endCoord;
  };

  function genMap() {
    mazeMap = new Array(height);
    for (let y = 0; y < height; y++) {
      mazeMap[y] = new Array(width);
      for (let x = 0; x < width; ++x) {
        mazeMap[y][x] = {
          n: false,
          s: false,
          e: false,
          w: false,
          visited: false,
          priorPos: null,
        };
      }
    }
  }

  function defineMaze() {
    let isComp = false;
    let move = false;
    let cellsVisited = 1;
    let numLoops = 0;
    let maxLoops = 0;
    let pos = { x: 0, y: 0 };
    const numCells = width * height;

    while (!isComp) {
      move = false;
      mazeMap[pos.x][pos.y].visited = true;

      if (numLoops >= maxLoops) {
        shuffle(dirs);
        maxLoops = Math.round(rand(height / 8));
        numLoops = 0;
      }
      numLoops++;

      for (let index = 0; index < dirs.length; index++) {
        const direction = dirs[index];
        const nx = pos.x + modDir[direction].x;
        const ny = pos.y + modDir[direction].y;

        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          if (!mazeMap[nx][ny].visited) {
            mazeMap[pos.x][pos.y][direction] = true;
            mazeMap[nx][ny][modDir[direction].o] = true;

            mazeMap[nx][ny].priorPos = pos;
            pos = { x: nx, y: ny };
            cellsVisited++;
            move = true;
            break;
          }
        }
      }

      if (!move) {
        pos = mazeMap[pos.x][pos.y].priorPos;
      }

      if (numCells === cellsVisited) {
        isComp = true;
      }
    }
  }

  function defineStartEnd() {
    switch (rand(4)) {
      case 0:
        startCoord = { x: 0, y: 0 };
        endCoord = { x: height - 1, y: width - 1 };
        break;
      case 1:
        startCoord = { x: 0, y: width - 1 };
        endCoord = { x: height - 1, y: 0 };
        break;
      case 2:
        startCoord = { x: height - 1, y: 0 };
        endCoord = { x: 0, y: width - 1 };
        break;
      case 3:
        startCoord = { x: height - 1, y: width - 1 };
        endCoord = { x: 0, y: 0 };
        break;
    }
  }

  genMap();
  defineStartEnd();
  defineMaze();
}

function DrawMaze(Maze, ctx, cellsize, endSprite = null) {
  const map = Maze.map();
  let cellSize = cellsize;
  let drawEndMethod;
  ctx.lineWidth = cellSize / 40;

  this.redrawMaze = function (size) {
    cellSize = size;
    ctx.lineWidth = cellSize / 50;
    drawMap();
    drawEndMethod();
  };

  function drawCell(xCord, yCord, cell) {
    const x = xCord * cellSize;
    const y = yCord * cellSize;

    if (!cell.n) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + cellSize, y);
      ctx.stroke();
    }
    if (!cell.s) {
      ctx.beginPath();
      ctx.moveTo(x, y + cellSize);
      ctx.lineTo(x + cellSize, y + cellSize);
      ctx.stroke();
    }
    if (!cell.e) {
      ctx.beginPath();
      ctx.moveTo(x + cellSize, y);
      ctx.lineTo(x + cellSize, y + cellSize);
      ctx.stroke();
    }
    if (!cell.w) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + cellSize);
      ctx.stroke();
    }
  }

  function drawMap() {
    for (let x = 0; x < map.length; x++) {
      for (let y = 0; y < map[x].length; y++) {
        drawCell(x, y, map[x][y]);
      }
    }
  }

  function drawEndFlag() {
    const coord = Maze.endCoord();
    const gridSize = 4;
    const fraction = cellSize / gridSize - 2;
    let colorSwap = true;

    for (let y = 0; y < gridSize; y++) {
      if (gridSize % 2 === 0) colorSwap = !colorSwap;
      for (let x = 0; x < gridSize; x++) {
        ctx.beginPath();
        ctx.rect(
          coord.x * cellSize + x * fraction + 4.5,
          coord.y * cellSize + y * fraction + 4.5,
          fraction,
          fraction
        );
        ctx.fillStyle = colorSwap ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.8)';
        ctx.fill();
        colorSwap = !colorSwap;
      }
    }
  }

  function drawEndSprite() {
    const offsetLeft = cellSize / 50;
    const offsetRight = cellSize / 25;
    const coord = Maze.endCoord();
    ctx.drawImage(
      endSprite,
      2, 2, endSprite.width, endSprite.height,
      coord.x * cellSize + offsetLeft,
      coord.y * cellSize + offsetLeft,
      cellSize - offsetRight,
      cellSize - offsetRight
    );
  }

  function clear() {
    const canvasSize = cellSize * map.length;
    ctx.clearRect(0, 0, canvasSize, canvasSize);
  }

  if (endSprite != null) {
    drawEndMethod = drawEndSprite;
  } else {
    drawEndMethod = drawEndFlag;
  }

  clear();
  drawMap();
  drawEndMethod();
}

function Player(maze, c, _cellsize, onComplete, sprite = null) {
  const ctx = c.getContext('2d');
  let drawSprite = drawSpriteCircle;
  let moves = 0;

  if (sprite != null) {
    drawSprite = drawSpriteImg;
  }

  const player = this;
  const map = maze.map();
  let cellCoords = {
    x: maze.startCoord().x,
    y: maze.startCoord().y,
  };
  let cellSize = _cellsize;
  const halfCellSize = cellSize / 2;

  this.redrawPlayer = function (_cellsize) {
    cellSize = _cellsize;
    drawSprite(cellCoords);
  };

  function drawSpriteCircle(coord) {
    ctx.beginPath();
    ctx.fillStyle = 'yellow';
    ctx.arc(
      (coord.x + 1) * cellSize - halfCellSize,
      (coord.y + 1) * cellSize - halfCellSize,
      halfCellSize - 2,
      0,
      2 * Math.PI
    );
    ctx.fill();

    if (coord.x === maze.endCoord().x && coord.y === maze.endCoord().y) {
      onComplete(moves);
      player.unbindKeyDown();
    }
  }

  function drawSpriteImg(coord) {
    const offsetLeft = cellSize / 50;
    const offsetRight = cellSize / 25;
    ctx.drawImage(
      sprite,
      0, 0, sprite.width, sprite.height,
      coord.x * cellSize + offsetLeft,
      coord.y * cellSize + offsetLeft,
      cellSize - offsetRight,
      cellSize - offsetRight
    );

    if (coord.x === maze.endCoord().x && coord.y === maze.endCoord().y) {
      onComplete(moves);
      player.unbindKeyDown();
    }
  }

  function removeSprite(coord) {
    const offsetLeft = cellSize / 50;
    const offsetRight = cellSize / 25;
    ctx.clearRect(
      coord.x * cellSize + offsetLeft,
      coord.y * cellSize + offsetLeft,
      cellSize - offsetRight,
      cellSize - offsetRight
    );
  }

  function check(e) {
    const cell = map[cellCoords.x][cellCoords.y];
    moves++;

    switch (e.keyCode) {
      case 65: // A
      case 37: // left
        if (cell.w) {
          removeSprite(cellCoords);
          cellCoords.x -= 1;
          drawSprite(cellCoords);
        }
        break;
      case 87: // W
      case 38: // up
        if (cell.n) {
          removeSprite(cellCoords);
          cellCoords.y -= 1;
          drawSprite(cellCoords);
        }
        break;
      case 68: // D
      case 39: // right
        if (cell.e) {
          removeSprite(cellCoords);
          cellCoords.x += 1;
          drawSprite(cellCoords);
        }
        break;
      case 83: // S
      case 40: // down
        if (cell.s) {
          removeSprite(cellCoords);
          cellCoords.y += 1;
          drawSprite(cellCoords);
        }
        break;
    }
  }

  this.bindKeyDown = function () {
    window.addEventListener('keydown', check, false);

    $('#view').swipe({
      swipe: function (event, direction) {
        console.log(direction);
        switch (direction) {
          case 'up':
            check({ keyCode: 38 });
            break;
          case 'down':
            check({ keyCode: 40 });
            break;
          case 'left':
            check({ keyCode: 37 });
            break;
          case 'right':
            check({ keyCode: 39 });
            break;
        }
      },
      threshold: 0,
    });
  };

  this.unbindKeyDown = function () {
    window.removeEventListener('keydown', check, false);
    $('#view').swipe('destroy');
  };

  drawSprite(maze.startCoord());
  this.bindKeyDown();
}

const mazeCanvas = document.getElementById('mazeCanvas');
const ctx = mazeCanvas.getContext('2d');
let sprite;
let finishSprite;
let maze;
let draw;
let player;
let cellSize;
let difficulty;

window.onload = function () {
  const viewWidth = $('#view').width();
  const viewHeight = $('#view').height();

  if (viewHeight < viewWidth) {
    mazeCanvas.width = viewHeight - viewHeight / 100;
    mazeCanvas.height = viewHeight - viewHeight / 100;
  } else {
    mazeCanvas.width = viewWidth - viewWidth / 100;
    mazeCanvas.height = viewWidth - viewWidth / 100;
  }

  let completeOne = false;
  let completeTwo = false;

  const isComplete = () => {
    if (completeOne && completeTwo) {
      setTimeout(makeMaze, 500);
    }
  };

  sprite = new Image();
  sprite.src = 'https://image.ibb.co/dr1HZy/Pf_RWr3_X_Imgur.png?' + new Date().getTime();
  sprite.crossOrigin = 'anonymous';
  sprite.onload = function () {
    sprite = changeBrightness(1.2, sprite);
    completeOne = true;
    isComplete();
  };

  finishSprite = new Image();
  finishSprite.src = 'https://image.ibb.co/b9wqnJ/i_Q7m_U25_Imgur.png?' + new Date().getTime();
  finishSprite.crossOrigin = 'anonymous';
  finishSprite.onload = function () {
    finishSprite = changeBrightness(1.1, finishSprite);
    completeTwo = true;
    isComplete();
  };
};

window.onresize = function () {
  const viewWidth = $('#view').width();
  const viewHeight = $('#view').height();

  if (viewHeight < viewWidth) {
    mazeCanvas.width = viewHeight - viewHeight / 100;
    mazeCanvas.height = viewHeight - viewHeight / 100;
  } else {
    mazeCanvas.width = viewWidth - viewWidth / 100;
    mazeCanvas.height = viewWidth - viewWidth / 100;
  }

  if (difficulty && player) {
    cellSize = mazeCanvas.width / difficulty;
    draw.redrawMaze(cellSize);
    player.redrawPlayer(cellSize);
  }
};

function makeMaze() {
  if (player) {
    player.unbindKeyDown();
    player = null;
  }

  const select = document.getElementById('diffSelect');
  difficulty = Number(select.options[select.selectedIndex].value);
  cellSize = mazeCanvas.width / difficulty;

  maze = new Maze(difficulty, difficulty);
  draw = new DrawMaze(maze, ctx, cellSize, finishSprite);
  player = new Player(maze, mazeCanvas, cellSize, displayVictoryMess, sprite);

  document.getElementById('mazeContainer').style.opacity = '1';
}