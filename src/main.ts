import * as Pixi from 'pixi.js';
import 'pixi.js/math-extras';





class Ball
{
  ballSprite: Pixi.Graphics;
  dragLineSprite: Pixi.Graphics;
  velocity: Pixi.Point;
  clicking: boolean;

  friction = 0.01;
  forceMultiplier = 2;
  maxForce = 200;


  public constructor()
  {
    this.ballSprite = new Pixi.Graphics().circle(0, 0, 10).fill('white');
    this.dragLineSprite = new Pixi.Graphics();
    this.velocity = new Pixi.Point(0, 0);
    this.clicking = false;

    this.initBallSprite();
  }

  public update()
  {
    this.ballSprite.position.x += this.velocity.x;
    this.ballSprite.position.y += this.velocity.y;
    
    this.velocity.x -= this.friction*this.velocity.x;
    this.velocity.y -= this.friction*this.velocity.y;
    if (Math.abs(this.velocity.magnitude())< 0.05) this.velocity.set(0, 0);
    
  }



  private initBallSprite()
  {
    gameContainer.addChild(this.ballSprite);

    this.ballSprite.x = app.screen.width/2;
    this.ballSprite.y = app.screen.height/2;

    this.ballSprite.eventMode = 'dynamic';
    this.ballSprite.on("pointerdown", (e) => this.onStartClicking(e));
    this.ballSprite.on("pointerupoutside", (e) => this.onStopClicking(e));
    this.ballSprite.on("pointerup", (e) => this.onStopClicking(e));
  }

  private onStartClicking(e: Pixi.FederatedPointerEvent)
  {
    if (this.velocity.x != 0 || this.velocity.y != 0) return;
    this.clicking = true;
    this.ballSprite.on("globalpointermove", (e) => this.onPointerMove(e));
    gameContainer.addChild(this.dragLineSprite);
  }

  private onPointerMove(e: Pixi.FederatedPointerEvent)
  {
    if (!this.clicking) return;
    this.dragLineSprite.clear();
    const dir = new Pixi.Point(e.x - this.ballSprite.x, e.y - this.ballSprite.y);
    var magnitude = dir.magnitude();
    magnitude = Math.min(magnitude, this.maxForce);
    const dirNorm = dir.normalize();
    this.dragLineSprite.moveTo(this.ballSprite.x, this.ballSprite.y).lineTo(this.ballSprite.x+dirNorm.x*magnitude, this.ballSprite.y+dirNorm.y*magnitude).stroke({width: 5, color: 0xff0000})
  }

  private onStopClicking(e: Pixi.FederatedPointerEvent)
  {
    if (!this.clicking) return;
    else this.clicking = false;
    this.ballSprite.off("globalpointermove");
    this.dragLineSprite.clear();
    gameContainer.removeChild(this.dragLineSprite);

    const dir = new Pixi.Point(e.x - this.ballSprite.x, e.y - this.ballSprite.y);
    var magnitude = dir.magnitude();
    magnitude = Math.min(magnitude, this.maxForce);
    const dirNorm = dir.normalize();

    this.velocity.x = -dirNorm.x/100.0*this.forceMultiplier*magnitude;
    this.velocity.y = -dirNorm.y/100.0*this.forceMultiplier*magnitude;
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
    this.ball.update();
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

