import { Point } from 'motion';
import { g } from 'motion/react-client';
import * as Pixi from 'pixi.js';






class Ball
{
  ballSprite: Pixi.Graphics;
  dragLineSprite: Pixi.Graphics;

  public constructor()
  {
    this.ballSprite = new Pixi.Graphics().circle(0, 0, 10).fill('white');
    gameContainer.addChild(this.ballSprite);

    this.ballSprite.x = app.screen.width/2;
    this.ballSprite.y = app.screen.height/2;

    this.ballSprite.eventMode = 'dynamic';
    this.ballSprite.on("pointerdown", (e) => this.onStartClicking(e));
    this.ballSprite.on("pointerupoutside", (e) => this.onStopClicking(e));
    this.ballSprite.on("pointerup", (e) => this.onStopClicking(e));

    this.dragLineSprite = new Pixi.Graphics();
  }

  private onStartClicking(e: Pixi.FederatedPointerEvent)
  {
    console.log("start cliking");
    this.ballSprite.on("globalpointermove", (e) => this.onPointerMove(e));

    gameContainer.addChild(this.dragLineSprite);
  }

  private onPointerMove(e: Pixi.FederatedPointerEvent)
  {
    this.dragLineSprite.clear();
    this.dragLineSprite.moveTo(this.ballSprite.x, this.ballSprite.y).lineTo(e.x, e.y).stroke({width: 5, color: 0xff0000})
  }

  private onStopClicking(e: Pixi.FederatedPointerEvent)
  {
    console.log("stop cliking");
    this.ballSprite.off("globalpointermove");
    this.dragLineSprite.clear();
    gameContainer.removeChild(this.dragLineSprite);
  }
}



class Game
{
  ball: Ball;

  public constructor()
  {
    this.ball = new Ball()
  }

  public update(delta: number)
  {
  }
};




const app = new Pixi.Application();
globalThis.__PIXI_APP__ = app;
await app.init({ background: '#1099bb', resizeTo: window });
document.body.appendChild(app.canvas);




const gameContainer = new Pixi.Container();
app.stage.addChild(gameContainer);

const game = new Game();

app.ticker.add((ticker) =>
{
  game.update(ticker.deltaTime)
});


// // Load the bunny texture
// const texture = await Assets.load('https://pixijs.com/assets/bunny.png');

// // Create a 5x5 grid of bunnies in the container
// for (let i = 0; i < 25; i++) {
//   const bunny = new Sprite(texture);

//   bunny.x = (i % 5) * 40;
//   bunny.y = Math.floor(i / 5) * 40;
//   container.addChild(bunny);
// }

// container.x = app.screen.width / 2;
// container.y = app.screen.height / 2;

// container.pivot.x = container.width / 2;
// container.pivot.y = container.height / 2;

// app.ticker.add((ticker) =>
// {
//   container.rotation -= 0.01 * ticker.deltaTime;
// });

